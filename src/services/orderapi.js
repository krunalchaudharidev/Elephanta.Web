import { adminApiGet, customerApiGet, customerApiPost, publicApiGet } from './api'

const ADMIN_ORDERS_ENDPOINT = '/api/Order/admin/orders'
const COURIER_SERVICEABILITY_ENDPOINT = '/api/Order/courier-serviceability'
const MY_ORDERS_ENDPOINT = '/api/Order/my-orders'
const SHIPMENT_TRACKING_ENDPOINT = '/api/Order/tracking/shipment'
const PLACE_ORDER_ENDPOINT = '/api/Order/place-order'

export async function getAdminOrders(filter = 'All', pageNumber = 1, pageSize = 10) {
  const query = new URLSearchParams({
    filter,
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  })
  return adminApiGet(`${ADMIN_ORDERS_ENDPOINT}?${query.toString()}`)
}

export async function getAdminOrder(orderId) {
  return adminApiGet(`${ADMIN_ORDERS_ENDPOINT}/${encodeURIComponent(orderId)}`)
}

export async function getMyOrders(filter = 'All') {
  const query = new URLSearchParams({ filter })
  return customerApiGet(`${MY_ORDERS_ENDPOINT}?${query.toString()}`)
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
