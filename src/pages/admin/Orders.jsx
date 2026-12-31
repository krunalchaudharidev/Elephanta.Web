import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/admin/shared/PageHeader'
import OrderTabs from '../../components/admin/shared/OrderTabs'
import { formatToIST } from '../../utils/date'
import { getOrderStatusClass } from '../../utils/orders'
import { getAdminOrders } from '../../services/orderapi'

const orderFilters = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const pageSizes = [10, 20, 30, 50, 100]

function formatCurrency(value, currency = 'INR') {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '-'
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency || 'INR'}`
  }
}

function read(order, field) {
  const pascalField = field.charAt(0).toUpperCase() + field.slice(1)
  return order?.[field] ?? order?.[pascalField]
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('Processing')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOrders() {
      setLoading(true)
      setError('')
      try {
        const response = await getAdminOrders(filter, pageNumber, pageSize)
        const items =
          response?.items ??
          response?.Items ??
          response?.orders ??
          response?.Orders
        if (!Array.isArray(items)) {
          throw new Error('Unexpected orders response.')
        }
        if (active) {
          setOrders(items)
          setTotalCount(Number(response?.totalCount ?? response?.TotalCount ?? items.length))
        }
      } catch (requestError) {
        if (active) {
          setOrders([])
          setTotalCount(0)
          setError(
            requestError?.body?.message ??
              requestError?.body?.Message ??
              requestError?.message ??
              'Unable to load orders.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrders()
    return () => { active = false }
  }, [filter, pageNumber, pageSize])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const firstPage = Math.max(1, Math.min(pageNumber - 2, totalPages - 4))
  const visiblePages = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstPage + index
  )

  return (
    <div className="w-full">
      <PageHeader
        title="Orders"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Orders' },
        ]}
      />
      <OrderTabs />
      <p className="mb-6 text-sm text-gray-500">Review customer orders and their fulfillment status.</p>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="admin-orders-filter" className="text-sm text-gray-600">Status</label>
          <select
            id="admin-orders-filter"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value)
              setPageNumber(1)
            }}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {orderFilters.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="admin-orders-page-size" className="text-sm text-gray-600">Per page</label>
          <select
            id="admin-orders-page-size"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setPageNumber(1)
            }}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Order</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Customer</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Total</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-500">Loading orders...</td></tr>
            ) : orders.length ? orders.map((order) => {
              const id = read(order, 'id')
              const orderNumber = read(order, 'orderNumber')
              const status = read(order, 'status') || 'Unknown'
              const currency = read(order, 'currency') || 'INR'
              const customer = read(order, 'userName') ||
                read(order, 'guestName') ||
                read(order, 'guestEmail') ||
                read(order, 'guestPhoneNumber') ||
                'Guest'
              return (
                <tr key={id}>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                    {orderNumber || id || '-'}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    <div>{customer}</div>
                    <div className="mt-1 text-xs text-gray-500">
                      {read(order, 'userId') ? 'Customer account' : 'Guest'}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getOrderStatusClass(status)}`}>
                      {status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">
                    {formatCurrency(read(order, 'totalAmount'), currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                    {formatToIST(read(order, 'createdAt'))}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    <Link
                      to={`/admin/orders/${encodeURIComponent(id)}`}
                      aria-label={`View order ${orderNumber || id}`}
                      title="View order details"
                      className="inline-flex rounded p-2 text-indigo-600 hover:bg-indigo-50"
                    >
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              )
            }) : (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-500">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          Showing page {pageNumber} of {totalPages} — {totalCount} orders
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPageNumber((page) => Math.max(1, page - 1))}
            disabled={pageNumber <= 1 || loading}
            className="rounded border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Prev
          </button>
          {visiblePages.map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setPageNumber(page)}
              disabled={loading}
              aria-current={page === pageNumber ? 'page' : undefined}
              className={`rounded px-3 py-1.5 text-sm disabled:opacity-50 ${page === pageNumber ? 'bg-indigo-600 text-white' : 'border bg-white text-gray-700'}`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPageNumber((page) => Math.min(totalPages, page + 1))}
            disabled={pageNumber >= totalPages || loading}
            className="rounded border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
