import { ArrowRight, CalendarDays, Check, CircleX, MapPin, PackageCheck, Search, ShieldCheck, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getShipmentTracking } from '../../services/orderapi'

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('')
  const [contact, setContact] = useState('')
  const [trackingData, setTrackingData] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const isCancelled = trackingData?.shipmentStatus?.toLowerCase() === 'cancelled'
  const orderStatus =
    trackingData?.orderStatus ??
    trackingData?.OrderStatus ??
    trackingData?.shipmentStatus ??
    trackingData?.ShipmentStatus
  const canReturnOrder = String(orderStatus || '').trim().toLowerCase() === 'delivered'
  const returnRequestStatus =
    trackingData?.returnRequestStatus ??
    trackingData?.ReturnRequestStatus ??
    trackingData?.order?.returnRequestStatus ??
    trackingData?.Order?.ReturnRequestStatus

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedOrderNumber = orderNumber.trim()
    const trimmedContact = contact.trim()
    const contactParameter = trimmedContact.includes('@')
      ? { email: trimmedContact }
      : { phoneNumber: trimmedContact }

    setTrackingData(null)
    setError('')
    setIsLoading(true)
    try {
      const response = await getShipmentTracking(trimmedOrderNumber, contactParameter)
      if (!response || typeof response !== 'object') {
        throw new Error('No tracking details were returned for this order.')
      }
      setTrackingData(response)
    } catch (requestError) {
      setError(requestError?.body?.message || requestError?.message || 'Unable to load tracking details. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FCFAF7] text-[#183129]">
      <section className="border-b border-[#E9E1D7] bg-[#F5EEE4]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#A77B4C]">Customer Care</p>
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">Track your order</h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#68736C] sm:text-base">
              Enter your order number and the phone number or email associated with it.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#E5D9C8] bg-white p-5 shadow-[0_16px_50px_rgba(48,37,22,0.06)] sm:p-8"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5EEE4] text-[#A77B4C]">
                <PackageCheck size={23} strokeWidth={1.5} />
              </span>
              <div>
                <h2 className="font-serif text-2xl">Find your order</h2>
                <p className="mt-1 text-sm leading-6 text-[#7A857E]">
                  Use the contact details provided with your order.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="track-order-number" className="mb-2 block text-xs font-medium text-[#34423B]">
                  Order number
                </label>
                <input
                  id="track-order-number"
                  name="orderNumber"
                  type="text"
                  disabled={isLoading}
                  value={orderNumber}
                  onChange={(event) => {
                    setOrderNumber(event.target.value)
                    setTrackingData(null)
                    setError('')
                  }}
                  placeholder="Enter your order number"
                  autoComplete="off"
                  maxLength={100}
                  required
                  className="h-14 w-full min-w-0 rounded-md border border-[#DEDCD6] bg-white px-4 text-base leading-6 outline-none transition placeholder:text-[#9CA39E] focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="track-order-contact" className="mb-2 block text-xs font-medium text-[#34423B]">
                  Phone number or email
                </label>
                <input
                  id="track-order-contact"
                  name="contact"
                  type="text"
                  disabled={isLoading}
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value)
                    setTrackingData(null)
                    setError('')
                  }}
                  placeholder="Enter phone number or email"
                  autoComplete="off"
                  maxLength={254}
                  required
                  className="h-14 w-full min-w-0 rounded-md border border-[#DEDCD6] bg-white px-4 text-base leading-6 outline-none transition placeholder:text-[#9CA39E] focus:border-[#A77B4C] focus:ring-2 focus:ring-[#A77B4C]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-md bg-[#102923] px-6 text-sm font-medium text-white transition hover:bg-[#24483B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B4C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 sm:h-12"
              >
                <Search size={16} />
                {isLoading ? 'Searching...' : 'Track Order'}
              </button>
            </div>
            <p className="mt-3 text-xs text-[#7A857E]">No account or password is required.</p>
          </form>

          {error && (
            <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </p>
          )}

          {trackingData && (
            <section aria-live="polite" className="mt-6 rounded-xl border border-[#E5D9C8] bg-white p-5 shadow-[0_16px_50px_rgba(48,37,22,0.06)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E9E1D7] pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EEE4] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#956336]">
                    <PackageCheck size={13} />
                    Shipment tracking
                  </span>
                  <h2 className="mt-3 font-serif text-2xl">Order #{trackingData.orderNumber || orderNumber.trim()}</h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                    isCancelled ? 'bg-red-50 text-red-700' : 'bg-[#E4F0F8] text-[#346A91]'
                  }`}>
                    {isCancelled ? <CircleX size={15} /> : <Truck size={15} />}
                    {trackingData.shipmentStatus || 'Status unavailable'}
                  </span>
                  {returnRequestStatus && (
                    <span className="inline-flex items-center rounded-full bg-[#F5EEE4] px-3 py-1.5 text-xs font-medium text-[#956336]">
                      Return Status: {returnRequestStatus}
                    </span>
                  )}
                  {canReturnOrder && (
                    <Link
                      to={`/store/return-order/${encodeURIComponent(trackingData.orderNumber || orderNumber.trim())}`}
                      state={{
                        orderId: trackingData.orderId ?? trackingData.OrderId ?? trackingData.id ?? trackingData.Id ?? trackingData.order?.orderId ?? trackingData.order?.id ?? trackingData.Order?.OrderId ?? trackingData.Order?.Id,
                        orderNumber: trackingData.orderNumber || orderNumber.trim(),
                        customerEmail: trackingData.customerEmail ?? trackingData.CustomerEmail ??
                          (contact.trim().includes('@') ? contact.trim() : ''),
                        customerPhoneNumber: trackingData.customerPhoneNumber ?? trackingData.CustomerPhoneNumber ??
                          (!contact.trim().includes('@') ? contact.trim() : ''),
                        items: trackingData.items ?? trackingData.Items ?? trackingData.orderItems ?? trackingData.OrderItems ?? trackingData.order?.items ?? trackingData.Order?.Items ?? [],
                        paymentMethods: [
                          trackingData.paymentMethod ?? trackingData.PaymentMethod,
                          trackingData.paymentMode ?? trackingData.PaymentMode,
                          trackingData.paymentType ?? trackingData.PaymentType,
                          trackingData.payment?.paymentMethod ?? trackingData.Payment?.PaymentMethod,
                          trackingData.order?.paymentMethod ?? trackingData.Order?.PaymentMethod,
                          ...(Array.isArray(trackingData.payments ?? trackingData.Payments)
                            ? (trackingData.payments ?? trackingData.Payments).map((payment) => payment.paymentMethod ?? payment.PaymentMethod)
                            : []),
                        ].filter(Boolean),
                        isCod: trackingData.isCod ?? trackingData.IsCod ?? trackingData.isCashOnDelivery ?? trackingData.IsCashOnDelivery,
                        returnTo: '/store/track-order',
                      }}
                      className="inline-flex items-center justify-center rounded-md border border-[#A77B4C] px-4 py-2 text-xs font-medium text-[#956336] transition hover:bg-[#F5EEE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B4C] focus-visible:ring-offset-2"
                    >
                      Return Order
                    </Link>
                  )}
                </div>
              </div>

              {!isCancelled && trackingData.shipmentStatus !== 'Delivered' && (
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-[#FCFAF7] p-4">
                    <div className="flex items-center gap-2 text-[#A77B4C]">
                      <CalendarDays size={16} />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">Estimated delivery</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{trackingData.estimatedDelivery || 'Updating soon'}</p>
                  </div>
                  <div className="rounded-lg bg-[#FCFAF7] p-4">
                    <div className="flex items-center gap-2 text-[#A77B4C]">
                      <Truck size={16} />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">Carrier</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{trackingData.carrier || 'Not available'}</p>
                  </div>
                  <div className="rounded-lg bg-[#FCFAF7] p-4">
                    <div className="flex items-center gap-2 text-[#A77B4C]">
                      <MapPin size={16} />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">Last update</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{trackingData.lastUpdateLocation || trackingData.orderStatus || 'Not available'}</p>
                  </div>
                </div>
              )}

              <div className="mt-7">
                <h3 className="text-sm font-semibold">Tracking history</h3>
                <ol className="mt-5">
                  {(trackingData.trackingHistory || []).map((step, index, history) => (
                    <li key={`${step.title}-${index}`} className="flex gap-4">
                      <div className="flex w-6 shrink-0 flex-col items-center">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          step.completed
                            ? 'bg-[#A77B4C] text-white'
                            : 'border border-[#D8CBBB] bg-white text-[#A99B89]'
                        }`}>
                          {step.completed ? <Check size={13} strokeWidth={2.5} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                        </span>
                        {index < history.length - 1 && (
                          <span className={`my-1 w-px flex-1 ${step.completed && history[index + 1].completed ? 'bg-[#A77B4C]' : 'bg-[#E9E1D7]'}`} />
                        )}
                      </div>
                      <div className={`min-w-0 flex-1 pb-6 ${index === history.length - 1 ? 'pb-0' : ''}`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className={`text-sm font-medium ${step.completed ? 'text-[#183129]' : 'text-[#8D948E]'}`}>{step.title}</p>
                          <span className="text-[10px] text-[#8D948E]">{step.timestamp}</span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[#7A857E]">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                {(!trackingData.trackingHistory || trackingData.trackingHistory.length === 0) && (
                  <p className="mt-3 text-xs text-[#7A857E]">No tracking history is available yet.</p>
                )}
              </div>
            </section>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border border-[#E9E1D7] bg-white p-5">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#A77B4C]" />
              <div>
                <h3 className="text-sm font-medium">Private and simple</h3>
                <p className="mt-1 text-xs leading-5 text-[#7A857E]">Use your order number to look up an order without creating an account.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-[#E9E1D7] bg-white p-5">
              <Truck size={20} className="mt-0.5 shrink-0 text-[#A77B4C]" />
              <div>
                <h3 className="text-sm font-medium">Need a hand?</h3>
                <p className="mt-1 text-xs leading-5 text-[#7A857E]">
                  Our team can help with delivery questions.
                  {' '}
                  <Link to="/contact" className="font-medium text-[#956336] underline underline-offset-2 hover:text-[#183129]">Contact us</Link>
                  .
                </p>
              </div>
            </div>
          </div>

          <Link to="/store/products" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#956336] transition hover:text-[#183129]">
            Continue shopping <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}
