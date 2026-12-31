import { useEffect, useState } from 'react'
import { ChevronLeft, CreditCard, MapPin, PackageOpen } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatPrice } from '../../lib/utils'
import { getMyOrder } from '../../services/orderapi'
import { getOrderStatusClass, mapOrders } from '../../utils/orders'

function formatDateTime(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

export default function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOrder() {
      setLoading(true)
      setError('')
      setOrder(null)
      try {
        const response = await getMyOrder(orderId)
        const result = response?.order ?? response?.Order ?? response
        if (!result || typeof result !== 'object') {
          throw new Error('Order not found.')
        }
        const orderWithReturnRequests = {
          ...result,
          returnRequests:
            result.returnRequests ??
            result.ReturnRequests ??
            response?.returnRequests ??
            response?.ReturnRequests,
        }
        if (active) setOrder(mapOrders([orderWithReturnRequests])[0])
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.body?.message ??
              requestError?.body?.Message ??
              requestError?.message ??
              'Unable to load order details.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrder()
    return () => { active = false }
  }, [orderId])

  if (loading) {
    return <p role="status" className="py-10 text-center text-sm text-[#7A857E]">Loading order details...</p>
  }

  if (error || !order) {
    return (
      <div className="py-8 text-center">
        <PackageOpen size={32} strokeWidth={1.5} className="mx-auto text-[#A77B4C]" />
        <h2 className="mt-4 font-serif text-2xl">{error ? 'Unable to load order' : 'Order not found'}</h2>
        <p role={error ? 'alert' : undefined} className="mt-2 text-sm text-[#7A857E]">
          {error || 'This order is not available in your account.'}
        </p>
        <Link to="/manage-profile/orders" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[#99683B] underline underline-offset-4"><ChevronLeft size={15} />Back to Order History</Link>
      </div>
    )
  }

  const items = Array.isArray(order.items) ? order.items : []
  const addresses = Array.isArray(order.addresses) ? order.addresses : []
  const payments = Array.isArray(order.payments) ? order.payments : []
  const statusHistory = Array.isArray(order.statusHistory) ? order.statusHistory : []
  const offerUsages = Array.isArray(order.offerUsages) ? order.offerUsages : []
  const returnRequests = Array.isArray(order.returnRequests) ? order.returnRequests : []
  const status = String(order.status || 'Processing')
  const canReturnOrder = status.trim().toLowerCase() === 'delivered'
  return (
    <div>
      <Link to="/manage-profile/orders" className="inline-flex items-center gap-1 text-xs font-medium text-[#956336] hover:text-[#183129]"><ChevronLeft size={15} />Back to Order History</Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE8DF] pb-5">
        <div>
          <h2 className="font-serif text-2xl">Order #{order.orderNumber || order.id || order.orderId}</h2>
          <p className="mt-1 text-sm text-[#7A857E]">Placed {formatDateTime(order.createdAt || order.orderDate)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset ${getOrderStatusClass(status)}`}>{status}</span>
          {canReturnOrder && (
            <button
              type="button"
              onClick={() => navigate(`/store/return-order/${encodeURIComponent(order.orderNumber || order.id || orderId)}`, {
                state: {
                  orderId: order.id ?? order.orderId ?? orderId,
                  orderNumber: order.orderNumber || order.id || orderId,
                  items,
                  paymentMethods: payments.map((payment) => payment.paymentMethod).filter(Boolean),
                  returnTo: `/manage-profile/orders/${orderId}`,
                },
              })}
              className="inline-flex items-center justify-center rounded-md border border-[#A77B4C] px-4 py-2 text-xs font-medium text-[#956336] transition hover:bg-[#F5EEE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B4C] focus-visible:ring-offset-2"
            >
              Return Order
            </button>
          )}
        </div>
      </div>

      <section className="mt-6">
        <h3 className="font-serif text-xl">Order Items</h3>
        {items.length ? (
          <div className="mt-3 divide-y divide-[#EEE8DF] border-y border-[#EEE8DF]">
            {items.map((item, index) => (
              <div key={`${item.productId || item.productSku || 'order-item'}-${index}`} className="flex flex-wrap items-center gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{item.name || item.productName || 'Product'}</p>
                  {item.productSku && <p className="mt-1 text-xs text-[#7A857E]">SKU: {item.productSku}</p>}
                  <p className="mt-1 text-xs text-[#7A857E]">Quantity: {item.quantity || 1}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#7A857E]">Unit price: {formatPrice(item.price ?? item.unitPrice)}</p>
                  <p className="mt-1 text-sm font-medium">Line total: {formatPrice(item.lineTotal ?? item.price)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md bg-[#FCFAF7] p-4 text-sm text-[#7A857E]">No item details available.</p>
        )}
        <div className="mt-4 space-y-2 border-t border-[#EEE8DF] pt-4 text-sm">
          <div className="flex justify-between gap-3"><span className="text-[#7A857E]">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          {Number(order.discountAmount) > 0 && (
            <div className="flex justify-between gap-3"><span className="text-[#7A857E]">Discount</span><span>-{formatPrice(order.discountAmount)}</span></div>
          )}
          <div className="flex justify-between gap-3"><span className="text-[#7A857E]">Tax</span><span>{formatPrice(order.taxAmount)}</span></div>
          <div className="flex justify-between gap-3"><span className="text-[#7A857E]">Shipping</span><span>{formatPrice(order.shippingAmount)}</span></div>
          <div className="flex justify-between gap-3 border-t border-[#EEE8DF] pt-3 font-semibold"><span>Order total</span><span>{formatPrice(order.totalAmount ?? order.total)}</span></div>
        </div>
      </section>

      {returnRequests.length > 0 && (
        <section className="mt-8">
          <h3 className="font-serif text-xl">Return Requests</h3>
          <div className="mt-3 space-y-4">
            {returnRequests.map((request, requestIndex) => {
              const requestItems = Array.isArray(request.items) ? request.items : []
              const requestStatus = String(request.status || 'Request Generated')
              return (
                <article key={request.id || request.returnNumber || requestIndex} className="rounded-md border border-[#E9E1D7] p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE8DF] pb-4">
                    <div>
                      <h4 className="text-sm font-semibold">
                        Return Request {request.returnNumber ? `#${request.returnNumber}` : ''}
                      </h4>
                      {request.createdAt && (
                        <p className="mt-1 text-xs text-[#7A857E]">Submitted {formatDateTime(request.createdAt)}</p>
                      )}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset ${getOrderStatusClass(requestStatus)}`}>
                      {requestStatus}
                    </span>
                  </div>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    {request.refundMethod && (
                      <div>
                        <dt className="text-xs text-[#7A857E]">Refund method</dt>
                        <dd className="mt-1 font-medium">{request.refundMethod}</dd>
                      </div>
                    )}
                    {request.totalRefundAmount != null && (
                      <div>
                        <dt className="text-xs text-[#7A857E]">Refund amount</dt>
                        <dd className="mt-1 font-medium">{formatPrice(request.totalRefundAmount)}</dd>
                      </div>
                    )}
                    {request.customerUpiId && (
                      <div>
                        <dt className="text-xs text-[#7A857E]">Refund UPI ID</dt>
                        <dd className="mt-1 break-all font-medium">{request.customerUpiId}</dd>
                      </div>
                    )}
                    {request.shiprocketReverseAwb && (
                      <div>
                        <dt className="text-xs text-[#7A857E]">Return shipment AWB</dt>
                        <dd className="mt-1 font-medium">{request.shiprocketReverseAwb}</dd>
                      </div>
                    )}
                  </dl>

                  {requestItems.length > 0 && (
                    <div className="mt-5">
                      <h5 className="text-xs font-semibold uppercase tracking-wide text-[#526058]">Items in this request</h5>
                      <div className="mt-2 space-y-3">
                        {requestItems.map((item, itemIndex) => (
                          <div key={item.id || item.orderItemId || itemIndex} className="rounded-md bg-[#FCFAF7] p-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium">{item.productName || 'Product'}</p>
                                {item.productSku && <p className="mt-1 text-xs text-[#7A857E]">SKU: {item.productSku}</p>}
                                <p className="mt-1 text-xs text-[#7A857E]">Quantity: {item.quantity ?? 1}</p>
                              </div>
                              {item.itemStatus && (
                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ring-1 ring-inset ${getOrderStatusClass(item.itemStatus)}`}>
                                  {item.itemStatus}
                                </span>
                              )}
                            </div>
                            {item.reason && <p className="mt-3 text-xs"><span className="font-medium">Reason:</span> {item.reason}</p>}
                            {item.customerComments && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#526058]">{item.customerComments}</p>}
                            {item.proofMediaIds.length > 0 && (
                              <p className="mt-2 text-xs text-[#7A857E]">Proof media files: {item.proofMediaIds.length}</p>
                            )}
                            {item.refundAmount != null && (
                              <p className="mt-2 text-xs"><span className="font-medium">Item refund:</span> {formatPrice(item.refundAmount)}</p>
                            )}
                            {item.rejectionOrQcReason && (
                              <p className="mt-2 text-xs leading-5 text-red-700">
                                <span className="font-medium">Review note:</span> {item.rejectionOrQcReason}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h3 className="flex items-center gap-2 font-serif text-xl"><MapPin size={18} className="text-[#A77B4C]" />Order Address</h3>
        {addresses.length ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {addresses.map((address, index) => (
              <article key={`${address.addressType || 'address'}-${index}`} className="rounded-md border border-[#E9E1D7] p-4">
                <h4 className="text-xs font-semibold">{address.addressType || 'Address'}</h4>
                <p className="mt-2 text-sm font-medium">{address.recipientName || 'Recipient unavailable'}</p>
                {address.phoneNumber && <p className="mt-1 text-xs text-[#7A857E]">{address.phoneNumber}</p>}
                <p className="mt-2 text-xs leading-5 text-[#526058]">
                  {[address.addressLine1, address.addressLine2, address.city, address.state, address.postalCode, address.country]
                    .filter(Boolean)
                    .join(', ') || 'Address details unavailable.'}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md bg-[#FCFAF7] p-4 text-sm text-[#7A857E]">No address details available.</p>
        )}
      </section>

      <section className="mt-8">
        <h3 className="flex items-center gap-2 font-serif text-xl"><CreditCard size={18} className="text-[#A77B4C]" />Payment</h3>
        {payments.length ? (
          <div className="mt-3 space-y-3">
            {payments.map((payment, index) => (
              <article key={`${payment.paymentMethod || 'payment'}-${index}`} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E9E1D7] p-4">
                <div>
                  <p className="text-sm font-medium">{payment.paymentMethod || 'Payment method unavailable'}</p>
                  <p className="mt-1 text-xs text-[#7A857E]">
                    {payment.status || 'Status unavailable'}
                    {payment.paidAt ? ` · ${formatDateTime(payment.paidAt)}` : ''}
                  </p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(payment.amount)}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md bg-[#FCFAF7] p-4 text-sm text-[#7A857E]">No payment details available.</p>
        )}
      </section>

      <section className="mt-8">
        <h3 className="font-serif text-xl">Offer Usage</h3>
        {offerUsages.length ? (
          <div className="mt-3 space-y-3">
            {offerUsages.map((usage, index) => (
              <article key={usage.id || usage.offerId || index} className="rounded-md border border-[#E9E1D7] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{usage.offerName || 'Offer'}</p>
                    <p className="mt-1 text-xs text-[#7A857E]">{usage.offerCode || 'Code unavailable'}</p>
                  </div>
                  <p className="text-sm font-semibold">-{formatPrice(usage.discountAmount)}</p>
                </div>
                <p className="mt-2 text-xs text-[#7A857E]">Used {formatDateTime(usage.usedAt)}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md bg-[#FCFAF7] p-4 text-sm text-[#7A857E]">No offer usage recorded for this order.</p>
        )}
      </section>

      <section className="mt-8">
        <h3 className="font-serif text-xl">Status History</h3>
        {statusHistory.length ? (
          <ol className="mt-3 space-y-3 border-l border-[#E5D9C8] pl-4">
            {statusHistory.map((entry, index) => (
              <li key={`${entry.createdAt || 'status'}-${index}`} className="relative rounded-md bg-[#FCFAF7] p-4">
                <span className="absolute -left-[21px] top-5 h-2.5 w-2.5 rounded-full bg-[#A77B4C]" />
                <p className="text-sm font-medium">
                  {entry.previousStatus ? `${entry.previousStatus} -> ` : ''}{entry.newStatus || 'Status updated'}
                </p>
                {entry.note && <p className="mt-1 text-xs leading-5 text-[#526058]">{entry.note}</p>}
                <p className="mt-2 text-[11px] text-[#7A857E]">{formatDateTime(entry.createdAt)}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 rounded-md bg-[#FCFAF7] p-4 text-sm text-[#7A857E]">No status history available.</p>
        )}
      </section>
    </div>
  )
}
