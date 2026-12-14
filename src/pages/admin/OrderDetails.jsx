import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import PageHeader from '../../components/admin/shared/PageHeader'
import { getAdminOrder } from '../../services/orderapi'
import { formatToIST } from '../../utils/date'

function read(record, field) {
  const pascalField = field.charAt(0).toUpperCase() + field.slice(1)
  return record?.[field] ?? record?.[pascalField]
}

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
      <dd className="break-all text-right text-sm font-medium text-gray-800">{value || '-'}</dd>
    </div>
  )
}

export default function AdminOrderDetails() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOrder() {
      setLoading(true)
      setError('')
      try {
        const response = await getAdminOrder(orderId)
        const result = response?.order ?? response?.Order ?? response
        if (!result || typeof result !== 'object') {
          throw new Error('Order not found.')
        }
        if (active) setOrder(result)
      } catch (requestError) {
        if (active) {
          setOrder(null)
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

  const currency = read(order, 'currency') || 'INR'
  const items = read(order, 'items') || []
  const addresses = read(order, 'addresses') || []
  const payments = read(order, 'payments') || []
  const statusHistory = read(order, 'statusHistory') || []
  const shipments = read(order, 'shipments') || []

  return (
    <div className="w-full">
      <PageHeader
        title="Order Details"
        breadcrumbs={[
          { label: 'Dashboard', to: '/admin/dashboard' },
          { label: 'Orders', to: '/admin/orders' },
          { label: read(order, 'orderNumber') || 'Order Details' },
        ]}
      />

      <Link to="/admin/orders" className="mb-5 inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline">
        <ChevronLeft size={16} /> Back to orders
      </Link>

      {loading ? (
        <p role="status" className="rounded-lg bg-white py-12 text-center text-sm text-gray-500 shadow">
          Loading order details...
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-red-50 p-5 text-sm text-red-700">{error}</p>
      ) : order && (
        <>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4 rounded-lg bg-white p-5 shadow sm:p-6">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Order {read(order, 'orderNumber') || read(order, 'id')}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Created {formatToIST(read(order, 'createdAt'))}
              </p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700">
              {read(order, 'status') || 'Unknown'}
            </span>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
            <div className="space-y-5">
              <DetailSection title="Order Items">
                {Array.isArray(items) && items.length ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Product</th>
                          <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">SKU</th>
                          <th className="px-3 py-2 text-right text-xs font-medium uppercase text-gray-500">Qty</th>
                          <th className="px-3 py-2 text-right text-xs font-medium uppercase text-gray-500">Unit Price</th>
                          <th className="px-3 py-2 text-right text-xs font-medium uppercase text-gray-500">Line Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {items.map((item, index) => (
                          <tr key={`${read(item, 'productId') || index}`}>
                            <td className="px-3 py-3 text-sm font-medium text-gray-900">{read(item, 'productName') || 'Product'}</td>
                            <td className="px-3 py-3 text-sm text-gray-600">{read(item, 'productSku') || '-'}</td>
                            <td className="px-3 py-3 text-right text-sm text-gray-700">{read(item, 'quantity') ?? '-'}</td>
                            <td className="whitespace-nowrap px-3 py-3 text-right text-sm text-gray-700">{formatCurrency(read(item, 'unitPrice'), currency)}</td>
                            <td className="whitespace-nowrap px-3 py-3 text-right text-sm font-medium text-gray-900">{formatCurrency(read(item, 'lineTotal'), currency)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No items found for this order.</p>
                )}
              </DetailSection>

              <DetailSection title="Order Addresses">
                {Array.isArray(addresses) && addresses.length ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {addresses.map((address, index) => (
                      <article key={`${read(address, 'addressType') || 'address'}-${index}`} className="rounded-md border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-900">{read(address, 'addressType') || 'Address'}</h3>
                        <p className="mt-2 text-sm font-medium text-gray-800">{read(address, 'recipientName') || '-'}</p>
                        <p className="mt-1 text-sm text-gray-600">{read(address, 'phoneNumber') || '-'}</p>
                        <p className="mt-2 text-sm leading-5 text-gray-600">
                          {[read(address, 'addressLine1'), read(address, 'addressLine2'), read(address, 'city'), read(address, 'state'), read(address, 'postalCode'), read(address, 'country')]
                            .filter(Boolean)
                            .join(', ') || '-'}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No address details found.</p>
                )}
              </DetailSection>

              <DetailSection title="Payments">
                {Array.isArray(payments) && payments.length ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Method</th>
                          <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                          <th className="px-3 py-2 text-right text-xs font-medium uppercase text-gray-500">Amount</th>
                          <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Paid At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {payments.map((payment, index) => (
                          <tr key={`${read(payment, 'paymentMethod') || 'payment'}-${index}`}>
                            <td className="px-3 py-3 text-sm text-gray-800">{read(payment, 'paymentMethod') || '-'}</td>
                            <td className="px-3 py-3 text-sm text-gray-700">{read(payment, 'status') || '-'}</td>
                            <td className="whitespace-nowrap px-3 py-3 text-right text-sm text-gray-800">{formatCurrency(read(payment, 'amount'), read(payment, 'currency') || currency)}</td>
                            <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">{formatToIST(read(payment, 'paidAt'))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No payments found for this order.</p>
                )}
              </DetailSection>

              <DetailSection title="Status History">
                {Array.isArray(statusHistory) && statusHistory.length ? (
                  <ol className="space-y-4">
                    {statusHistory.map((entry, index) => (
                      <li key={`${read(entry, 'createdAt') || 'history'}-${index}`} className="border-l-2 border-indigo-200 pl-4">
                        <p className="text-sm font-medium text-gray-900">
                          {read(entry, 'previousStatus')
                            ? `${read(entry, 'previousStatus')} -> ${read(entry, 'newStatus') || 'Updated'}`
                            : read(entry, 'newStatus') || 'Order created'}
                        </p>
                        {read(entry, 'note') && <p className="mt-1 text-sm text-gray-600">{read(entry, 'note')}</p>}
                        <p className="mt-1 text-xs text-gray-500">{formatToIST(read(entry, 'createdAt'))}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-gray-500">No status history found.</p>
                )}
              </DetailSection>

              <DetailSection title="Shipments">
                {Array.isArray(shipments) && shipments.length ? (
                  <div className="space-y-4">
                    {shipments.map((shipment, index) => (
                      <article key={`${read(shipment, 'shipmentId') || index}`} className="rounded-md border border-gray-200 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-gray-900">{read(shipment, 'courierName') || 'Courier'}</h3>
                            <p className="mt-1 text-sm text-gray-600">Shipment status: {read(shipment, 'shipmentStatus') || '-'}</p>
                          </div>
                          {read(shipment, 'trackingUrl') && (
                            <a href={read(shipment, 'trackingUrl')} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-600 hover:underline">
                              Track shipment
                            </a>
                          )}
                        </div>
                        <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
                          <DetailRow label="AWB Code" value={read(shipment, 'awbCode')} />
                          <DetailRow label="Shipment ID" value={read(shipment, 'shipmentId')} />
                          <DetailRow label="Shiprocket Order ID" value={read(shipment, 'shiprocketOrderId')} />
                          <DetailRow label="Pickup Location" value={read(shipment, 'pickupLocation')} />
                          <DetailRow label="Pickup Scheduled" value={read(shipment, 'isPickupScheduled') ? 'Yes' : 'No'} />
                          <DetailRow label="Pickup Date" value={formatToIST(read(shipment, 'pickupScheduledDate'))} />
                          <DetailRow label="Estimated Delivery" value={formatToIST(read(shipment, 'estimatedDeliveryDate'))} />
                          <DetailRow label="Delivered At" value={formatToIST(read(shipment, 'deliveredAt'))} />
                          <DetailRow label="Weight (kg)" value={read(shipment, 'weightKg')} />
                          <DetailRow label="Dimensions (cm)" value={[read(shipment, 'lengthCm'), read(shipment, 'breadthCm'), read(shipment, 'heightCm')].filter((value) => value != null).join(' x ')} />
                          <DetailRow label="Courier Company ID" value={read(shipment, 'courierCompanyId')} />
                          <DetailRow label="Note" value={read(shipment, 'note')} />
                        </dl>
                        <div className="mt-3 flex flex-wrap gap-4 text-sm">
                          {['labelUrl', 'invoiceUrl', 'manifestUrl'].map((field) => read(shipment, field) && (
                            <a key={field} href={read(shipment, field)} target="_blank" rel="noreferrer" className="font-medium text-indigo-600 hover:underline">
                              {field === 'labelUrl' ? 'Label' : field === 'invoiceUrl' ? 'Invoice' : 'Manifest'}
                            </a>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No shipments found for this order.</p>
                )}
              </DetailSection>
            </div>

            <aside className="h-fit rounded-lg bg-white p-5 shadow sm:p-6">
              <h2 className="text-base font-semibold text-gray-900">Order Summary</h2>
              <dl className="mt-3">
                <DetailRow label="Customer" value={read(order, 'userName') || 'Guest'} />
                <DetailRow label="User ID" value={read(order, 'userId')} />
                <DetailRow label="Guest Email" value={read(order, 'guestEmail')} />
                <DetailRow label="Guest Phone" value={read(order, 'guestPhoneNumber')} />
                <DetailRow label="Subtotal" value={formatCurrency(read(order, 'subtotal'), currency)} />
                <DetailRow label="Discount" value={formatCurrency(read(order, 'discountAmount'), currency)} />
                <DetailRow label="Tax" value={formatCurrency(read(order, 'taxAmount'), currency)} />
                <DetailRow label="Shipping Amount" value={formatCurrency(read(order, 'shippingAmount'), currency)} />
                <DetailRow label="Shipping Cost" value={formatCurrency(read(order, 'shippingCost'), currency)} />
                <DetailRow label="Total" value={formatCurrency(read(order, 'totalAmount'), currency)} />
              </dl>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
