import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import OrderTabs from '../../components/admin/shared/OrderTabs'
import PageHeader from '../../components/admin/shared/PageHeader'
import {
  acceptAdminReturnRequest,
  getAdminOrder,
  markReturnOrderReadyToShip,
  rejectAdminReturnRequest,
} from '../../services/orderapi'
import { refundPayment } from '../../services/paymentapi'
import { formatToIST } from '../../utils/date'
import { getOrderStatusClass } from '../../utils/orders'

function read(record, ...fields) {
  for (const field of fields) {
    const pascalField = field.charAt(0).toUpperCase() + field.slice(1)
    const value = record?.[field] ?? record?.[pascalField]
    if (value != null) return value
  }
  return undefined
}

function formatCurrency(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '-'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

function DetailSection({ title, children }) {
  return (
    <section className="rounded-lg bg-white p-5 shadow sm:p-6">
      <h2 className="mb-4 text-base font-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap justify-between gap-3 border-b border-gray-100 py-2 last:border-0">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="break-all text-right text-sm font-medium text-gray-800">{value ?? '-'}</dd>
    </div>
  )
}

function formatAddress(address) {
  if (!address) return ''
  if (typeof address === 'string') return address
  return [
    read(address, 'recipientName', 'name'),
    read(address, 'phoneNumber', 'customerPhoneNumber'),
    read(address, 'addressLine1', 'line1'),
    read(address, 'addressLine2', 'line2'),
    read(address, 'city'),
    read(address, 'state'),
    read(address, 'postalCode', 'zipCode'),
    read(address, 'country'),
  ].filter(Boolean).join(', ')
}

export default function AdminReturnOrderDetails() {
  const { returnRequestId } = useParams()
  const { state } = useLocation()
  const request = state?.returnRequest
  const [busyAction, setBusyAction] = useState('')
  const [actionFeedback, setActionFeedback] = useState(null)

  const items = read(request, 'items')
  const returnItems = Array.isArray(items) ? items : []
  const pickupAddress = read(request, 'returnPickupAddress', 'pickupAddress', 'returnAddress')
  const shipment = read(request, 'returnShipment', 'shipment', 'shipmentDetails') || request
  const histories = read(request, 'returnStatusHistories', 'statusHistories', 'statusHistory')
  const statusHistories = Array.isArray(histories) ? histories : []
  const status = read(request, 'status') || 'Unknown'

  async function runAction(action, operation, successMessage) {
    if (busyAction) return
    setBusyAction(action)
    setActionFeedback(null)
    try {
      const response = await operation()
      if (response?.isSuccess === false || response?.IsSuccess === false) {
        throw new Error(response?.message || response?.Message || `${action} failed.`)
      }
      setActionFeedback({
        type: 'success',
        message: response?.message || response?.Message || successMessage,
      })
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message:
          error?.body?.message ??
          error?.body?.Message ??
          error?.message ??
          `${action} failed. Please try again.`,
      })
    } finally {
      setBusyAction('')
    }
  }

  function handleRejectRequest() {
    const reason = window.prompt('Enter a reason for rejecting this return request:')
    if (reason == null) return
    if (!reason.trim()) {
      setActionFeedback({ type: 'error', message: 'A rejection reason is required.' })
      return
    }
    runAction(
      'Reject Request',
      () => rejectAdminReturnRequest(returnRequestId, reason.trim()),
      'Return request rejected.'
    )
  }

  async function handleRefundPayment() {
    const orderId = read(request, 'orderId')
    if (orderId == null || String(orderId).trim() === '') {
      setActionFeedback({ type: 'error', message: 'Unable to identify the order for this return request.' })
      return
    }

    await runAction('Refund Payment', async () => {
      const orderResponse = await getAdminOrder(orderId)
      const order = orderResponse?.order ?? orderResponse?.Order ?? orderResponse
      const payments = read(order, 'payments')
      const paymentIds = Array.isArray(payments)
        ? [...new Set(payments.map((payment) => read(payment, 'paymentId', 'id')).filter(Boolean))]
        : []

      if (paymentIds.length !== 1) {
        throw new Error(
          paymentIds.length
            ? 'Multiple payments were found for this order. Unable to choose a payment to refund.'
            : 'No payment ID was found for this order.'
        )
      }

      return refundPayment(paymentIds[0])
    }, 'Payment refund initiated.')
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Return Order Details"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Return Orders', to: '/admin/return-orders' },
          { label: 'Details' },
        ]}
      />
      <OrderTabs />

      <Link to="/admin/return-orders" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800">
        <ChevronLeft size={16} /> Back to Return Orders
      </Link>
      {actionFeedback && (
        <p
          role={actionFeedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-md p-3 text-sm ${
            actionFeedback.type === 'error'
              ? 'bg-red-50 text-red-700'
              : 'bg-green-50 text-green-700'
          }`}
        >
          {actionFeedback.message}
        </p>
      )}

      {!request ? (
        <p role="alert" className="rounded-md bg-amber-50 p-4 text-sm text-amber-800">
          Return request details are unavailable. Open this page from the Return Orders list.
        </p>
      ) : (
        <>
          <DetailSection title="Return Request">
            <dl>
              <DetailRow label="Return number" value={read(request, 'returnNumber') || returnRequestId} />
              <DetailRow label="Status" value={status} />
              <DetailRow label="Order number" value={read(request, 'orderNumber')} />
              <DetailRow label="Customer email" value={read(request, 'customerEmail', 'guestEmail')} />
              <DetailRow label="Customer phone" value={read(request, 'customerPhoneNumber', 'guestPhoneNumber')} />
              <DetailRow label="Refund method" value={read(request, 'refundMethod')} />
              <DetailRow label="Customer UPI ID" value={read(request, 'customerUpiId')} />
              <DetailRow
                label="Total refund amount"
                value={read(request, 'totalRefundAmount') != null ? formatCurrency(read(request, 'totalRefundAmount')) : '-'}
              />
              <DetailRow label="Created" value={formatToIST(read(request, 'createdAt'))} />
            </dl>
          </DetailSection>

          <DetailSection title="Return Pickup Address">
            {pickupAddress ? (
              <p className="text-sm leading-6 text-gray-700">{formatAddress(pickupAddress)}</p>
            ) : (
              <p className="text-sm text-gray-500">No return pickup address provided.</p>
            )}
          </DetailSection>

          <DetailSection title="Shipment Details">
            <dl>
              <DetailRow label="Return shipment order ID" value={read(shipment, 'shiprocketReturnOrderId')} />
              <DetailRow label="Reverse AWB" value={read(shipment, 'shiprocketReverseAwb')} />
              <DetailRow label="Carrier" value={read(shipment, 'carrier', 'courierName')} />
              <DetailRow label="Shipment status" value={read(shipment, 'shipmentStatus', 'status')} />
              <DetailRow label="Tracking URL" value={read(shipment, 'trackingUrl', 'shipmentTrackingUrl')} />
            </dl>
          </DetailSection>

          <DetailSection title="Return Items">
            {returnItems.length ? (
              <div className="space-y-4">
                {returnItems.map((item, index) => {
                  const proofMediaIds = read(item, 'proofMediaIds')
                  const mediaIds = Array.isArray(proofMediaIds) ? proofMediaIds : []
                  return (
                    <article key={read(item, 'id') || read(item, 'orderItemId') || index} className="rounded-md border border-gray-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">{read(item, 'productName') || 'Product'}</h3>
                          <p className="mt-1 text-xs text-gray-500">
                            {read(item, 'productSku') ? `SKU: ${read(item, 'productSku')} · ` : ''}
                            Quantity: {read(item, 'quantity') ?? '-'}
                          </p>
                        </div>
                        {read(item, 'itemStatus') && (
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getOrderStatusClass(read(item, 'itemStatus'))}`}>
                            {read(item, 'itemStatus')}
                          </span>
                        )}
                      </div>
                      <dl className="mt-3">
                        <DetailRow label="Reason" value={read(item, 'reason')} />
                        <DetailRow label="Customer comments" value={read(item, 'customerComments')} />
                        <DetailRow
                          label="Refund amount"
                          value={read(item, 'refundAmount') != null ? formatCurrency(read(item, 'refundAmount')) : '-'}
                        />
                        <DetailRow label="Review / QC note" value={read(item, 'rejectionOrQcReason')} />
                      </dl>
                      {mediaIds.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-gray-600">Proof media IDs</p>
                          <ul className="mt-1 space-y-1 text-xs text-gray-500">
                            {mediaIds.map((mediaId, mediaIndex) => <li key={`${mediaId}-${mediaIndex}`}>{mediaId}</li>)}
                          </ul>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No items are listed for this return request.</p>
            )}
          </DetailSection>

          <DetailSection title="Return Status History">
            {statusHistories.length ? (
              <ol className="space-y-3">
                {statusHistories.map((entry, index) => (
                  <li key={read(entry, 'id') || index} className="rounded-md bg-gray-50 p-4">
                    <div className="flex flex-wrap justify-between gap-3">
                      <p className="text-sm font-medium text-gray-800">
                        {read(entry, 'status', 'newStatus', 'returnStatus') || 'Status updated'}
                      </p>
                      <p className="text-xs text-gray-500">{formatToIST(read(entry, 'createdAt'))}</p>
                    </div>
                    {read(entry, 'note', 'comments') && (
                      <p className="mt-2 text-sm text-gray-600">{read(entry, 'note', 'comments')}</p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-gray-500">No return status history available.</p>
            )}
          </DetailSection>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRejectRequest}
              disabled={Boolean(busyAction)}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busyAction === 'Reject Request' ? 'Rejecting...' : 'Reject Request'}
            </button>
            <button
              type="button"
              onClick={() => runAction(
                'Accept Request',
                () => acceptAdminReturnRequest(returnRequestId),
                'Return request accepted.'
              )}
              disabled={Boolean(busyAction)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busyAction === 'Accept Request' ? 'Accepting...' : 'Accept Request'}
            </button>
            <button
              type="button"
              onClick={() => runAction(
                'Ready to Ship',
                () => markReturnOrderReadyToShip(returnRequestId),
                'Return shipment is ready for pickup.'
              )}
              disabled={Boolean(busyAction)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busyAction === 'Ready to Ship' ? 'Preparing...' : 'Ready to Ship'}
            </button>
            <button
              type="button"
              onClick={handleRefundPayment}
              disabled={Boolean(busyAction)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busyAction === 'Refund Payment' ? 'Refunding...' : 'Refund Payment'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
