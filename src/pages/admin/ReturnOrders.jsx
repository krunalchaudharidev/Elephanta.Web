import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/admin/shared/PageHeader'
import OrderTabs from '../../components/admin/shared/OrderTabs'
import { getAdminReturnRequests } from '../../services/orderapi'
import { formatToIST } from '../../utils/date'
import { getOrderStatusClass } from '../../utils/orders'

const pageSizes = [10, 20, 30, 50, 100]

function read(request, field) {
  const pascalField = field.charAt(0).toUpperCase() + field.slice(1)
  return request?.[field] ?? request?.[pascalField]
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

export default function AdminReturnOrders() {
  const [returnRequests, setReturnRequests] = useState([])
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadReturnRequests() {
      setLoading(true)
      setError('')
      try {
        const response = await getAdminReturnRequests(pageNumber, pageSize)
        const items = Array.isArray(response)
          ? response
          : response?.items ??
            response?.Items ??
            response?.returnRequests ??
            response?.ReturnRequests
        if (!Array.isArray(items)) {
          throw new Error('Unexpected return requests response.')
        }
        if (active) {
          setReturnRequests(items)
          const count = Number(response?.totalCount ?? response?.TotalCount ?? items.length)
          setTotalCount(Number.isFinite(count) ? count : items.length)
        }
      } catch (requestError) {
        if (active) {
          setReturnRequests([])
          setTotalCount(0)
          setError(
            requestError?.body?.message ??
              requestError?.body?.Message ??
              requestError?.message ??
              'Unable to load return requests.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadReturnRequests()
    return () => { active = false }
  }, [pageNumber, pageSize])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  return (
    <div className="w-full">
      <PageHeader
        title="Return Orders"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Return Orders' },
        ]}
      />
      <OrderTabs />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-500">Review customer return requests.</p>
        <div className="flex items-center gap-2">
          <label htmlFor="admin-return-orders-page-size" className="text-sm text-gray-600">Per page</label>
          <select
            id="admin-return-orders-page-size"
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
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Return Request</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Order</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Customer</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Items</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Refund Amount</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">Loading return requests...</td></tr>
            ) : returnRequests.length ? returnRequests.map((request, index) => {
              const id = read(request, 'id')
              const returnNumber = read(request, 'returnNumber')
              const orderNumber = read(request, 'orderNumber')
              const status = read(request, 'status') || 'Unknown'
              const customer = read(request, 'customerEmail') ||
                read(request, 'customerPhoneNumber') ||
                'Guest'
              const items = read(request, 'items')
              const itemCount = Array.isArray(items) ? items.length : 0
              return (
                <tr key={id || returnNumber || index}>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">{returnNumber || id || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">{orderNumber || read(request, 'orderId') || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{customer}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getOrderStatusClass(status)}`}>
                      {status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">{itemCount}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-700">{formatCurrency(read(request, 'totalRefundAmount'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">{formatToIST(read(request, 'createdAt'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    <Link
                      to={`/admin/return-orders/${encodeURIComponent(id)}`}
                      state={{ returnRequest: request }}
                      aria-label={`View return request ${returnNumber || id}`}
                      title="View return request details"
                      className="inline-flex rounded p-2 text-indigo-600 hover:bg-indigo-50"
                    >
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              )
            }) : (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">No return requests found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          Showing page {pageNumber} of {totalPages} — {totalCount} return requests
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
