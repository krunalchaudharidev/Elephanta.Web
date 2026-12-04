import { customerApiPost } from './api'

const COURIER_SERVICEABILITY_ENDPOINT = '/api/Order/courier-serviceability'

export async function getCourierServiceability(payload) {
  return customerApiPost(COURIER_SERVICEABILITY_ENDPOINT, payload)
}
