import { ChevronLeft, PackageOpen } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { createOrderReturnRequest } from '../../services/orderapi'
import { uploadMedia } from '../../services/mediaapi'

const returnReasons = [
  'Received damaged or broken item',
  'Received wrong item or design',
  'Missing item or box/certificate',
  'Size or fit issue',
  'Product does not match website description',
  'Quality not as expected',
  'Ordered by mistake / Changed my mind',
  'Other',
]

function normalizeItems(items) {
  if (!Array.isArray(items)) return []

  return items.map((item, index) => {
    const rawQuantity = Number(item?.quantity ?? item?.Quantity)
    return {
      id: String(index),
      orderItemId: item?.orderItemId ?? item?.OrderItemId ?? item?.id ?? item?.Id,
      productId: item?.productId ?? item?.ProductId,
      name: item?.name ?? item?.productName ?? item?.ProductName ?? 'Product',
      sku: item?.productSku ?? item?.ProductSku,
      purchasedQuantity: Number.isInteger(rawQuantity) && rawQuantity > 0 ? rawQuantity : 1,
    }
  })
}

function isCashOnDelivery(method) {
  const normalized = String(method || '').toLowerCase().replace(/[^a-z]/g, '')
  return normalized === 'cod' || normalized === 'cash' || normalized.includes('cashondelivery')
}

export default function ReturnOrder() {
  const { orderNumber: routeOrderNumber } = useParams()
  const { state } = useLocation()
  const items = normalizeItems(state?.items)
  const [selectedQuantities, setSelectedQuantities] = useState({})
  const [returnDetails, setReturnDetails] = useState({})
  const [upiId, setUpiId] = useState('')
  const [validationErrors, setValidationErrors] = useState({})
  const [submitMessage, setSubmitMessage] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const orderNumber = state?.orderNumber || routeOrderNumber
  const paymentMethods = Array.isArray(state?.paymentMethods) ? state.paymentMethods : [state?.paymentMethod]
  const isCod = state?.isCod === true || paymentMethods.some(isCashOnDelivery)
  const selectedItemIds = Object.keys(selectedQuantities)
  const allSelected = items.length > 0 && selectedItemIds.length === items.length

  function toggleItem(item) {
    const isSelected = selectedQuantities[item.id] !== undefined
    setSelectedQuantities((current) => {
      if (isSelected) {
        const next = { ...current }
        delete next[item.id]
        return next
      }
      return { ...current, [item.id]: 1 }
    })
    if (isSelected) {
      setReturnDetails((details) => {
        const next = { ...details }
        delete next[item.id]
        return next
      })
      setValidationErrors((errors) => {
        const next = { ...errors }
        delete next[item.id]
        return next
      })
    } else {
      setValidationErrors((errors) => ({ ...errors, items: '' }))
    }
    setSubmitMessage('')
    setSubmitError('')
  }

  function toggleAll() {
    if (allSelected) {
      setReturnDetails({})
      setValidationErrors((errors) => errors.upiId ? { upiId: errors.upiId } : {})
    } else {
      setValidationErrors((errors) => ({ ...errors, items: '' }))
    }
    setSelectedQuantities((current) => {
      if (allSelected) {
        return {}
      }
      return Object.fromEntries(items.map((item) => [item.id, current[item.id] ?? 1]))
    })
    setSubmitMessage('')
    setSubmitError('')
  }

  function updateQuantity(item, value) {
    const quantity = Math.min(item.purchasedQuantity, Math.max(1, Number(value) || 1))
    setSelectedQuantities((current) => ({ ...current, [item.id]: quantity }))
    clearFieldError(item.id, 'quantity')
  }

  function updateReturnDetail(itemId, field, value) {
    setReturnDetails((current) => ({
      ...current,
      [itemId]: { ...current[itemId], [field]: value },
    }))
    clearFieldError(itemId, field)
    if (field === 'reason' && value !== 'Other') clearFieldError(itemId, 'reasonNotes')
  }

  function clearFieldError(itemId, field) {
    setValidationErrors((current) => {
      const itemErrors = current[itemId]
      if (!itemErrors?.[field]) return current
      const nextItemErrors = { ...itemErrors }
      delete nextItemErrors[field]
      const next = { ...current }
      if (Object.keys(nextItemErrors).length) next[itemId] = nextItemErrors
      else delete next[itemId]
      return next
    })
    setSubmitMessage('')
    setSubmitError('')
  }

  function updateProofMedia(itemId, files) {
    setReturnDetails((current) => ({
      ...current,
      [itemId]: { ...current[itemId], proofMedia: files, proofMediaIds: [] },
    }))
    clearFieldError(itemId, 'proofMedia')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || hasSubmitted) return
    setSubmitError('')
    const nextErrors = {}

    if (selectedItemIds.length === 0) {
      nextErrors.items = 'Select at least one item to return.'
    }
    if (isCod && !upiId.trim()) {
      nextErrors.upiId = 'Enter the UPI ID for your refund.'
    }

    items.forEach((item) => {
      if (selectedQuantities[item.id] === undefined) return

      const details = returnDetails[item.id] || {}
      const itemErrors = {}
      const quantity = selectedQuantities[item.id]
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.purchasedQuantity) {
        itemErrors.quantity = 'Enter a valid return quantity.'
      }
      if (!details.reason) itemErrors.reason = 'Select a return reason.'
      if (!details.comments?.trim()) itemErrors.comments = 'Enter comments for this item.'
      if (!details.proofMedia?.length) itemErrors.proofMedia = 'Add at least one proof photo or video.'
      if (details.reason === 'Other' && !details.reasonNotes?.trim()) {
        itemErrors.reasonNotes = 'Add notes for the selected reason.'
      }
      if (Object.keys(itemErrors).length) nextErrors[item.id] = itemErrors
    })

    setValidationErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setSubmitMessage('')
      return
    }

    const orderId = state?.orderId ?? state?.id
    if (orderId == null || String(orderId).trim() === '') {
      setSubmitMessage('')
      setSubmitError('Unable to identify this order. Return to the order details and try again.')
      return
    }
    if (items.some((item) =>
      selectedQuantities[item.id] !== undefined &&
      item.orderItemId == null &&
      item.productId == null
    )) {
      setSubmitMessage('')
      setSubmitError('Unable to identify a selected order item. Return to the order details and try again.')
      return
    }

    setIsSubmitting(true)
    try {
      const requestItems = []
      for (const item of items) {
        if (selectedQuantities[item.id] === undefined) continue

        const details = returnDetails[item.id]
        const proofMediaIds = [...(details.proofMediaIds || [])]
        for (let index = 0; index < details.proofMedia.length; index += 1) {
          if (proofMediaIds[index]) continue
          const response = await uploadMedia({
            file: details.proofMedia[index],
            moduleType: 'order-return',
            isCompress: true,
            scope: 'customer',
          })
          const mediaId = typeof response === 'string'
            ? response
            : response?.id ?? response?.Id ?? response?.mediaId ?? response?.MediaId
          if (!mediaId) {
            throw new Error('Proof media upload completed without returning a media ID.')
          }
          proofMediaIds[index] = mediaId
          updateReturnDetail(item.id, 'proofMediaIds', proofMediaIds)
        }

        requestItems.push({
          orderItemId: item.orderItemId,
          productId: item.productId,
          quantity: selectedQuantities[item.id],
          reason: details.reason,
          reasonNotes: details.reason === 'Other' ? details.reasonNotes.trim() : null,
          customerComments: details.comments.trim(),
          proofMediaIds,
        })
      }

      const response = await createOrderReturnRequest(orderId, {
        items: requestItems,
        upiId: isCod ? upiId.trim() : null,
        ...(state?.customerEmail || state?.CustomerEmail
          ? { GuestEmail: state.customerEmail ?? state.CustomerEmail }
          : {}),
        ...(state?.customerPhoneNumber || state?.CustomerPhoneNumber
          ? { GuestPhoneNumber: state.customerPhoneNumber ?? state.CustomerPhoneNumber }
          : {}),
      })
      setHasSubmitted(true)
      setSubmitMessage(
        response?.message ??
          response?.Message ??
          'Your return request has been submitted successfully.'
      )
    } catch (error) {
      setSubmitError(
        error?.body?.message ??
          error?.body?.Message ??
          error?.message ??
          'Unable to submit your return request. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FCFAF7] text-[#183129]">
      <section className="border-b border-[#E9E1D7] bg-[#F5EEE4]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#A77B4C]">Customer Care</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Return Order</h1>
            <p className="mt-4 text-sm leading-7 text-[#68736C]">Choose the items and quantities you would like to return.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <Link
            to={state?.returnTo || '/store/track-order'}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#956336] hover:text-[#183129]"
          >
            <ChevronLeft size={15} /> Back to order
          </Link>

          <form
            onSubmit={handleSubmit}
            className="mt-5 rounded-xl border border-[#E5D9C8] bg-white p-5 shadow-[0_16px_50px_rgba(48,37,22,0.06)] sm:p-8"
          >
            <h2 className="font-serif text-2xl">Order #{orderNumber}</h2>
            {isCod && (
              <div className="mt-6">
                <label htmlFor="return-upi-id" className="mb-2 block text-xs font-medium text-[#34423B]">
                  UPI ID (For receiving your refund)
                </label>
                <input
                  id="return-upi-id"
                  name="upiId"
                  type="text"
                    disabled={isSubmitting || hasSubmitted}
                  value={upiId}
                  onChange={(event) => {
                    setUpiId(event.target.value)
                    setValidationErrors((current) => {
                      const next = { ...current }
                      delete next.upiId
                      return next
                    })
                    setSubmitMessage('')
                    setSubmitError('')
                  }}
                  placeholder="Enter your UPI ID"
                  autoComplete="off"
                  aria-invalid={Boolean(validationErrors.upiId)}
                  aria-describedby={validationErrors.upiId ? 'return-upi-id-error' : undefined}
                  className="h-11 w-full rounded-md border border-[#DEDCD6] bg-white px-3 text-sm outline-none placeholder:text-[#9CA39E] focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10"
                />
                {validationErrors.upiId && <p id="return-upi-id-error" role="alert" className="mt-1 text-xs text-red-600">{validationErrors.upiId}</p>}
              </div>
            )}
            <p role="note" className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700">
              Refunds will be issued only for returned items. Discounts and shipping charges are non-refundable.
            </p>
            <fieldset className="mt-6" disabled={isSubmitting}>
              <legend className="mb-2 text-xs font-medium text-[#34423B]">Items</legend>
              {items.length ? (
                <>
                  <details className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-md border border-[#DEDCD6] px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B4C]">
                      <span>
                        {selectedItemIds.length
                          ? `${selectedItemIds.length} item${selectedItemIds.length === 1 ? '' : 's'} selected`
                          : 'Select items to return'}
                      </span>
                      <span aria-hidden="true" className="text-[#7A857E] transition group-open:rotate-180">⌄</span>
                    </summary>
                    <div className="mt-2 space-y-1 rounded-md border border-[#E9E1D7] bg-white p-2 shadow-sm">
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded px-3 text-sm hover:bg-[#FCFAF7]">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleAll}
                          className="h-4 w-4 accent-[#A77B4C]"
                        />
                        All
                      </label>
                      {items.map((item) => (
                        <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded px-3 text-sm hover:bg-[#FCFAF7]">
                          <input
                            type="checkbox"
                            checked={selectedQuantities[item.id] !== undefined}
                            onChange={() => toggleItem(item)}
                            className="h-4 w-4 accent-[#A77B4C]"
                          />
                          <span className="min-w-0 flex-1">{item.name}{item.sku ? ` · ${item.sku}` : ''}</span>
                          <span className="shrink-0 text-xs text-[#7A857E]">Qty {item.purchasedQuantity}</span>
                        </label>
                      ))}
                    </div>
                  </details>

                  {selectedItemIds.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {items.filter((item) => selectedQuantities[item.id] !== undefined).map((item) => (
                        <div key={item.id} className="rounded-md bg-[#FCFAF7] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{item.name}</p>
                              <p className="mt-1 text-xs text-[#7A857E]">Purchased quantity: {item.purchasedQuantity}</p>
                            </div>
                            <div>
                              <label htmlFor={`return-quantity-${item.id}`} className="mb-1 block text-[11px] font-medium text-[#526058]">
                                Return quantity
                              </label>
                              <input
                                id={`return-quantity-${item.id}`}
                                type="number"
                                min="1"
                                max={item.purchasedQuantity}
                                step="1"
                                value={selectedQuantities[item.id]}
                                onChange={(event) => updateQuantity(item, event.target.value)}
                                aria-invalid={Boolean(validationErrors[item.id]?.quantity)}
                                aria-describedby={validationErrors[item.id]?.quantity ? `return-quantity-error-${item.id}` : undefined}
                                className="h-10 w-24 rounded-md border border-[#DEDCD6] bg-white px-3 text-sm outline-none focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10"
                              />
                              {validationErrors[item.id]?.quantity && (
                                <p id={`return-quantity-error-${item.id}`} role="alert" className="mt-1 text-xs text-red-600">
                                  {validationErrors[item.id].quantity}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <label htmlFor={`return-reason-${item.id}`} className="mb-2 block text-xs font-medium text-[#34423B]">
                                Reason
                              </label>
                              <select
                                id={`return-reason-${item.id}`}
                                value={returnDetails[item.id]?.reason || ''}
                                onChange={(event) => updateReturnDetail(item.id, 'reason', event.target.value)}
                                aria-invalid={Boolean(validationErrors[item.id]?.reason)}
                                aria-describedby={validationErrors[item.id]?.reason ? `return-reason-error-${item.id}` : undefined}
                                className="h-11 w-full rounded-md border border-[#DEDCD6] bg-white px-3 text-sm outline-none focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10"
                              >
                                <option value="" disabled>Select a reason</option>
                                {returnReasons.map((reason) => (
                                  <option key={reason} value={reason}>{reason}</option>
                                ))}
                              </select>
                              {validationErrors[item.id]?.reason && (
                                <p id={`return-reason-error-${item.id}`} role="alert" className="mt-1 text-xs text-red-600">
                                  {validationErrors[item.id].reason}
                                </p>
                              )}
                            </div>

                            {returnDetails[item.id]?.reason === 'Other' && (
                              <div>
                                <label htmlFor={`return-reason-notes-${item.id}`} className="mb-2 block text-xs font-medium text-[#34423B]">
                                  Other reason notes
                                </label>
                                <input
                                  id={`return-reason-notes-${item.id}`}
                                  type="text"
                                  value={returnDetails[item.id]?.reasonNotes || ''}
                                  onChange={(event) => updateReturnDetail(item.id, 'reasonNotes', event.target.value)}
                                  placeholder="Please describe the reason"
                                  aria-invalid={Boolean(validationErrors[item.id]?.reasonNotes)}
                                  aria-describedby={validationErrors[item.id]?.reasonNotes ? `return-reason-notes-error-${item.id}` : undefined}
                                  className="h-11 w-full rounded-md border border-[#DEDCD6] bg-white px-3 text-sm outline-none placeholder:text-[#9CA39E] focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10"
                                />
                                {validationErrors[item.id]?.reasonNotes && (
                                  <p id={`return-reason-notes-error-${item.id}`} role="alert" className="mt-1 text-xs text-red-600">
                                    {validationErrors[item.id].reasonNotes}
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="sm:col-span-2">
                              <label htmlFor={`return-comments-${item.id}`} className="mb-2 block text-xs font-medium text-[#34423B]">
                                Customer Comments
                              </label>
                              <textarea
                                id={`return-comments-${item.id}`}
                                rows="3"
                                value={returnDetails[item.id]?.comments || ''}
                                onChange={(event) => updateReturnDetail(item.id, 'comments', event.target.value)}
                                placeholder="Add any details about this item"
                                aria-invalid={Boolean(validationErrors[item.id]?.comments)}
                                aria-describedby={validationErrors[item.id]?.comments ? `return-comments-error-${item.id}` : undefined}
                                className="w-full rounded-md border border-[#DEDCD6] bg-white px-3 py-2 text-sm outline-none placeholder:text-[#9CA39E] focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10"
                              />
                              {validationErrors[item.id]?.comments && (
                                <p id={`return-comments-error-${item.id}`} role="alert" className="mt-1 text-xs text-red-600">
                                  {validationErrors[item.id].comments}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <label htmlFor={`return-proof-${item.id}`} className="mb-2 block text-xs font-medium text-[#34423B]">
                                Proof Media
                              </label>
                              <input
                                id={`return-proof-${item.id}`}
                                type="file"
                                accept="image/*,video/*"
                                multiple
                                onChange={(event) => updateProofMedia(item.id, Array.from(event.target.files || []))}
                                aria-invalid={Boolean(validationErrors[item.id]?.proofMedia)}
                                aria-describedby={validationErrors[item.id]?.proofMedia ? `return-proof-error-${item.id}` : undefined}
                                className="block w-full text-sm text-[#526058] file:mr-3 file:rounded-md file:border-0 file:bg-[#F5EEE4] file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#956336] hover:file:bg-[#EEE2D2]"
                              />
                              <p className="mt-1 text-[11px] text-[#7A857E]">Add photos or videos related to this item.</p>
                              {validationErrors[item.id]?.proofMedia && (
                                <p id={`return-proof-error-${item.id}`} role="alert" className="mt-1 text-xs text-red-600">
                                  {validationErrors[item.id].proofMedia}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div role="status" className="rounded-md border border-[#E9E1D7] bg-[#FCFAF7] p-4">
                  <div className="flex items-start gap-3">
                    <PackageOpen size={20} className="mt-0.5 shrink-0 text-[#A77B4C]" />
                    <p className="text-sm leading-6 text-[#7A857E]">
                      Item details are unavailable for this order. Return to the order and try again.
                    </p>
                  </div>
                </div>
              )}
            </fieldset>
            {validationErrors.items && (
              <p role="alert" className="mt-3 text-sm text-red-600">{validationErrors.items}</p>
            )}
            {submitMessage && (
              <p role="status" className="mt-4 rounded-md border border-[#E5D9C8] bg-[#F5EEE4] px-4 py-3 text-sm text-[#725332]">
                {submitMessage}
              </p>
            )}
            {submitError && (
              <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting || hasSubmitted}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#102923] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#24483B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B4C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? 'Submitting...' : hasSubmitted ? 'Request Submitted' : 'Submit Request'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}
