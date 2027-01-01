import {
  adminApiGet,
  adminApiPost,
  customerApiGet,
  customerApiPost,
  fetchWithAdminAuth,
  publicApiGet,
} from './api'

const ADMIN_ORDERS_ENDPOINT = '/api/Order/admin/orders'
const ADMIN_RETURN_REQUESTS_ENDPOINT = '/api/Order/admin/return-requests'
const ADMIN_CANCEL_ORDER_ENDPOINT = '/api/Order/cancel-order'
const ADMIN_CREATE_SHIPROCKET_ORDER_ENDPOINT = '/api/Order/create-shiprocket-order'
const ADMIN_DOWNLOAD_LABEL_ENDPOINT = '/api/Order/download-label'
const ADMIN_DOWNLOAD_MANIFEST_ENDPOINT = '/api/Order/download-manifest'
const ADMIN_DOWNLOAD_INVOICE_ENDPOINT = '/api/Order/download-invoice'
const ADMIN_READY_TO_SHIP_ENDPOINT = '/api/Order/ready-to-ship'
const ADMIN_RETURN_READY_TO_SHIP_ENDPOINT = '/api/Order/ready-to-ship/return'
const COURIER_SERVICEABILITY_ENDPOINT = '/api/Order/courier-serviceability'
const MY_ORDERS_ENDPOINT = '/api/Order/my-orders'
const SHIPMENT_TRACKING_ENDPOINT = '/api/Order/tracking/shipment'
const PLACE_ORDER_ENDPOINT = '/api/Order/place-order'

async function downloadAdminOrderPdf(endpoint, orderId) {
  if (orderId === undefined || orderId === null || orderId === '') {
    throw new Error('orderId is required.')
  }

  const response = await fetchWithAdminAuth(
    `${endpoint}/${encodeURIComponent(orderId)}`,
    { method: 'POST' }
  )

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || ''
    const body = contentType.includes('application/json')
      ? await response.json()
      : await response.text()
    const message =
      body?.message ||
      body?.Message ||
      (typeof body === 'string' && body.trim()) ||
      `Order document download failed (${response.status}).`
    const error = new Error(message)
    error.status = response.status
    error.body = body
    throw error
  }

  return response.blob()
}

export async function getAdminOrders(filter = 'All', pageNumber = 1, pageSize = 10) {
  const query = new URLSearchParams({
    filter,
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  })
  return adminApiGet(`${ADMIN_ORDERS_ENDPOINT}?${query.toString()}`)
}

export async function getAdminReturnRequests(pageNumber = 1, pageSize = 10, status = null) {
  const query = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  })
  if (status != null) query.set('status', status)

  return adminApiGet(`${ADMIN_RETURN_REQUESTS_ENDPOINT}?${query.toString()}`)
}

export async function acceptAdminReturnRequest(returnRequestId) {
  return adminApiPost(
    `${ADMIN_RETURN_REQUESTS_ENDPOINT}/${encodeURIComponent(returnRequestId)}/accept`,
    undefined
  )
}

export async function rejectAdminReturnRequest(returnRequestId, reason) {
  return adminApiPost(
    `${ADMIN_RETURN_REQUESTS_ENDPOINT}/${encodeURIComponent(returnRequestId)}/reject`,
    { reason }
  )
}

export async function getAdminOrder(orderId) {
  return adminApiGet(`${ADMIN_ORDERS_ENDPOINT}/${encodeURIComponent(orderId)}`)
}

export async function cancelAdminOrder(orderId) {
  return adminApiPost(
    `${ADMIN_CANCEL_ORDER_ENDPOINT}/${encodeURIComponent(orderId)}`,
    undefined
  )
}

export async function createShiprocketOrder(orderId) {
  return adminApiPost(
    `${ADMIN_CREATE_SHIPROCKET_ORDER_ENDPOINT}/${encodeURIComponent(orderId)}`,
    undefined
  )
}

export async function markOrderReadyToShip(orderId) {
  return adminApiPost(
    `${ADMIN_READY_TO_SHIP_ENDPOINT}/${encodeURIComponent(orderId)}`,
    undefined
  )
}

export async function markReturnOrderReadyToShip(returnRequestId) {
  return adminApiPost(
    `${ADMIN_RETURN_READY_TO_SHIP_ENDPOINT}/${encodeURIComponent(returnRequestId)}`,
    undefined
  )
}

export async function downloadOrderLabel(orderId) {
  return downloadAdminOrderPdf(ADMIN_DOWNLOAD_LABEL_ENDPOINT, orderId)
}

export async function downloadOrderManifest(orderId) {
  return downloadAdminOrderPdf(ADMIN_DOWNLOAD_MANIFEST_ENDPOINT, orderId)
}

export async function downloadOrderInvoice(orderId) {
  return downloadAdminOrderPdf(ADMIN_DOWNLOAD_INVOICE_ENDPOINT, orderId)
}

export async function getMyOrders(filter = 'All') {
  const query = new URLSearchParams({ filter })
  return customerApiGet(`${MY_ORDERS_ENDPOINT}?${query.toString()}`)
}

export async function getMyOrder(orderId) {
  return customerApiGet(`${MY_ORDERS_ENDPOINT}/${encodeURIComponent(orderId)}`)
}

export async function createOrderReturnRequest(orderId, payload) {
  return customerApiPost(
    `/api/Order/${encodeURIComponent(orderId)}/return-requests`,
    payload
  )
}

export async function getCourierServiceability(payload) {
  return customerApiPost(COURIER_SERVICEABILITY_ENDPOINT, payload)
}

export async function placeOrder(payload, sessionId) {
  const query = new URLSearchParams()
  if (sessionId != null) query.set('sessionId', sessionId)

  const queryString = query.toString()
  const endpoint = queryString
    ? `${PLACE_ORDER_ENDPOINT}?${queryString}`
    : PLACE_ORDER_ENDPOINT

  return customerApiPost(endpoint, payload)
}

export async function getShipmentTracking(orderNumber, { phoneNumber, email } = {}) {
  const query = new URLSearchParams()
  if (phoneNumber != null) query.set('phoneNumber', phoneNumber)
  if (email != null) query.set('email', email)

  const queryString = query.toString()
  const endpoint = `${SHIPMENT_TRACKING_ENDPOINT}/${encodeURIComponent(orderNumber)}`
  return publicApiGet(queryString ? `${endpoint}?${queryString}` : endpoint)
}
