import { adminApiPost, customerApiPost } from './api'

const VERIFY_PAYMENT_SIGNATURE_ENDPOINT = '/api/Payment/verify-signature'
const PAYMENT_REFUND_ENDPOINT = '/api/Payment'

export async function verifyPaymentSignature(payload) {
  return customerApiPost(VERIFY_PAYMENT_SIGNATURE_ENDPOINT, payload)
}

export async function refundPayment(paymentId) {
  return adminApiPost(
    `${PAYMENT_REFUND_ENDPOINT}/${encodeURIComponent(paymentId)}/refund`,
    undefined
  )
}
