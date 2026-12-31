import { useEffect, useState } from 'react'
import { ChevronRight, PackageOpen } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { getMyOrders } from '../../services/orderapi'
import { getOrderStatusClass, mapOrders } from '../../utils/orders'

const orderFilters = [
  { id: 'All', label: 'All Orders' },
  { id: 'Processing', label: 'Processing' },
  { id: 'Shipped', label: 'Shipped' },
  { id: 'Delivered', label: 'Delivered' },
]

export default function OrderHistory() {
  const { orders, ordersLoading, ordersError, onRetryOrders } = useOutletContext()
  const [filter, setFilter] = useState('All')
  const [filteredOrders, setFilteredOrders] = useState(orders)
  const [filterLoading, setFilterLoading] = useState(false)
  const [filterError, setFilterError] = useState('')
  const [reloadFilter, setReloadFilter] = useState(0)

  useEffect(() => {
    let active = true

    if (filter === 'All') {
      setFilteredOrders(orders)
      setFilterLoading(false)
      setFilterError('')
      return () => { active = false }
    }

    async function loadFilteredOrders() {
      setFilterLoading(true)
      setFilterError('')
      try {
        const response = await getMyOrders(filter)
        if (active) setFilteredOrders(mapOrders(response))
      } catch (error) {
        if (active) {
          setFilterError(
            error?.body?.message ??
              error?.body?.Message ??
              error?.message ??
              'Unable to filter your orders.'
          )
        }
      } finally {
        if (active) setFilterLoading(false)
      }
    }

    loadFilteredOrders()
    return () => { active = false }
  }, [filter, orders, reloadFilter])

  function orderDate(value) {
    if (!value) return 'Date unavailable'
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? String(value)
      : `Placed on ${new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)}`
  }

  return (
    <div>
      <div>
        <h2 className="font-serif text-2xl">Order History</h2>
        <p className="mt-1 text-sm text-[#7A857E]">View and track your past orders.</p>
      </div>

      <div className="mt-5 overflow-x-auto border-b border-[#DEDCD6]">
        <div className="flex min-w-max">
          {orderFilters.map((item) => {
            const active = filter === item.id
            return <button key={item.id} type="button" onClick={() => setFilter(item.id)} aria-pressed={active} className={`border-b-2 px-4 py-3 text-xs transition ${active ? 'border-[#A77B4C] font-medium text-[#956336]' : 'border-transparent text-[#718078] hover:text-[#183129]'}`}>{item.label}</button>
          })}
        </div>
      </div>

      {ordersLoading || filterLoading ? (
        <p role="status" className="mt-5 py-10 text-center text-sm text-[#7A857E]">
          Loading your orders...
        </p>
      ) : ordersError || filterError ? (
        <div role="alert" className="mt-5 rounded-md border border-red-200 bg-red-50 px-5 py-8 text-center">
          <p className="text-sm text-red-700">{ordersError || filterError}</p>
          <button
            type="button"
            onClick={() => {
              if (ordersError) onRetryOrders()
              else setReloadFilter((current) => current + 1)
            }}
            className="mt-4 text-xs font-medium text-red-700 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="mt-5 rounded-md border border-dashed border-[#DCCDBB] px-5 py-12 text-center">
          <PackageOpen size={32} strokeWidth={1.5} className="mx-auto text-[#A77B4C]" />
          <h3 className="mt-4 font-serif text-xl">{orders.length ? 'No orders in this status' : 'No orders yet'}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#7A857E]">{orders.length ? 'Try another status to find your order.' : 'Your purchases will appear here after you place an order.'}</p>
          {!orders.length && <Link to="/store/products" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#99683B] underline underline-offset-4">Explore jewellery<ChevronRight size={15} /></Link>}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {filteredOrders.map((order) => {
            const orderId = order.id ?? order.orderId
            const status = String(order.status || 'Processing')
            const isDelivered = status.trim().toLowerCase() === 'delivered'
            const hasReturnRequest = order.hasReturnRequest || order.returnRequestStatus
            const returnStatus = order.returnRequestStatus || 'Request Generated'
            return (
              <article key={orderId} className="rounded-md border border-[#E9E1D7] px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE8DF] pb-3">
                  <div>
                    <h3 className="text-sm font-semibold">Order #{order.orderNumber || orderId || '—'}</h3>
                    <p className="mt-1 text-[11px] text-[#879087]">{orderDate(order.createdAt || order.orderDate)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-[10px] font-medium capitalize ring-1 ring-inset ${getOrderStatusClass(status)}`}>{status}</span>
                    {hasReturnRequest && (
                      <span className="rounded-full bg-[#F5EEE4] px-3 py-1 text-[10px] font-medium text-[#956336] ring-1 ring-inset ring-[#A77B4C]/20">
                        Return Status: {returnStatus}
                      </span>
                    )}
                    {isDelivered && (
                      <Link
                        to={`/store/return-order/${encodeURIComponent(order.orderNumber || orderId)}`}
                        state={{
                          orderId,
                          orderNumber: order.orderNumber || orderId,
                          items: order.items || [],
                          paymentMethods: (order.payments || []).map((payment) => payment.paymentMethod).filter(Boolean),
                          returnTo: `/manage-profile/orders/${orderId}`,
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#956336] hover:text-[#183129]"
                      >
                        Return Order
                      </Link>
                    )}
                    <Link to={`/manage-profile/orders/${orderId}`} className="inline-flex items-center gap-1 text-[11px] font-medium text-[#956336] hover:text-[#183129]">View Details<ChevronRight size={14} /></Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}