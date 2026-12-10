import { customerApiPost } from './api'

const VERIFY_PAYMENT_SIGNATURE_ENDPOINT = '/api/Payment/verify-signature'

export async function verifyPaymentSignature(payload) {
  return customerApiPost(VERIFY_PAYMENT_SIGNATURE_ENDPOINT, payload)
}
