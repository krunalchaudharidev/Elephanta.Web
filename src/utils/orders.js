export function getOrderStatusClass(status) {
  switch (String(status).trim().toLowerCase()) {
    case 'pending':
      return 'bg-amber-100 text-amber-800 ring-amber-600/20'
    case 'confirmed':
      return 'bg-sky-100 text-sky-800 ring-sky-600/20'
    case 'processing':
      return 'bg-indigo-100 text-indigo-800 ring-indigo-600/20'
    case 'shipped':
      return 'bg-violet-100 text-violet-800 ring-violet-600/20'
    case 'delivered':
      return 'bg-green-100 text-green-800 ring-green-600/20'
    case 'cancelled':
    case 'canceled':
    case 'failed':
      return 'bg-red-100 text-red-800 ring-red-600/20'
    case 'refunded':
      return 'bg-gray-100 text-gray-700 ring-gray-500/20'
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-500/20'
  }
}

function mapOrder(order) {
  const items = order?.items ?? order?.Items
  const addresses = order?.addresses ?? order?.Addresses
  const payments = order?.payments ?? order?.Payments
  const statusHistory = order?.statusHistory ?? order?.StatusHistory
  const offerUsages = order?.offerUsages ?? order?.OfferUsages
  const returnRequestStatus = order?.returnRequestStatus ?? order?.ReturnRequestStatus
  const returnRequests = order?.returnRequests ?? order?.ReturnRequests
  return {
    id: order?.id ?? order?.Id,
    orderNumber: order?.orderNumber ?? order?.OrderNumber,
    status: order?.status ?? order?.Status ?? 'Processing',
    hasReturnRequest: order?.hasReturnRequest ?? order?.HasReturnRequest ?? Boolean(returnRequestStatus),
    returnRequestStatus,
    subtotal: order?.subtotal ?? order?.Subtotal,
    discountAmount: order?.discountAmount ?? order?.DiscountAmount,
    taxAmount: order?.taxAmount ?? order?.TaxAmount,
    shippingAmount: order?.shippingAmount ?? order?.ShippingAmount,
    totalAmount: order?.totalAmount ?? order?.TotalAmount,
    currency: order?.currency ?? order?.Currency,
    createdAt: order?.createdAt ?? order?.CreatedAt,
    items: Array.isArray(items)
      ? items.map((item) => ({
          id: item?.id ?? item?.Id ?? item?.orderItemId ?? item?.OrderItemId,
          productId: item?.productId ?? item?.ProductId,
          name: item?.productName ?? item?.ProductName ?? 'Product',
          productSku: item?.productSku ?? item?.ProductSku,
          quantity: item?.quantity ?? item?.Quantity,
          price: item?.unitPrice ?? item?.UnitPrice,
          discountAmount: item?.discountAmount ?? item?.DiscountAmount,
          lineTotal: item?.lineTotal ?? item?.LineTotal,
        }))
      : [],
    addresses: Array.isArray(addresses)
      ? addresses.map((address) => ({
          addressType: address?.addressType ?? address?.AddressType,
          recipientName: address?.recipientName ?? address?.RecipientName,
          phoneNumber: address?.phoneNumber ?? address?.PhoneNumber,
          addressLine1: address?.addressLine1 ?? address?.AddressLine1,
          addressLine2: address?.addressLine2 ?? address?.AddressLine2,
          city: address?.city ?? address?.City,
          state: address?.state ?? address?.State,
          postalCode: address?.postalCode ?? address?.PostalCode,
          country: address?.country ?? address?.Country,
        }))
      : [],
    payments: Array.isArray(payments)
      ? payments.map((payment) => ({
          paymentMethod: payment?.paymentMethod ?? payment?.PaymentMethod,
          status: payment?.status ?? payment?.Status,
          amount: payment?.amount ?? payment?.Amount,
          currency: payment?.currency ?? payment?.Currency,
          paidAt: payment?.paidAt ?? payment?.PaidAt,
        }))
      : [],
    statusHistory: Array.isArray(statusHistory)
      ? statusHistory.map((history) => ({
          previousStatus: history?.previousStatus ?? history?.PreviousStatus,
          newStatus: history?.newStatus ?? history?.NewStatus,
          note: history?.note ?? history?.Note,
          createdAt: history?.createdAt ?? history?.CreatedAt,
        }))
      : [],
    returnRequests: Array.isArray(returnRequests)
      ? returnRequests.map((request) => {
          const returnItems = request?.items ?? request?.Items
          return {
            id: request?.id ?? request?.Id,
            returnNumber: request?.returnNumber ?? request?.ReturnNumber,
            status: request?.status ?? request?.Status,
            totalRefundAmount: request?.totalRefundAmount ?? request?.TotalRefundAmount,
            refundMethod: request?.refundMethod ?? request?.RefundMethod,
            customerUpiId: request?.customerUpiId ?? request?.CustomerUpiId,
            shiprocketReverseAwb: request?.shiprocketReverseAwb ?? request?.ShiprocketReverseAwb,
            createdAt: request?.createdAt ?? request?.CreatedAt,
            items: Array.isArray(returnItems)
              ? returnItems.map((item) => {
                  const mediaIds = item?.proofMediaIds ?? item?.ProofMediaIds
                  return {
                    id: item?.id ?? item?.Id,
                    orderItemId: item?.orderItemId ?? item?.OrderItemId,
                    productName: item?.productName ?? item?.ProductName ?? 'Product',
                    productSku: item?.productSku ?? item?.ProductSku,
                    quantity: item?.quantity ?? item?.Quantity,
                    reason: item?.reason ?? item?.Reason,
                    customerComments: item?.customerComments ?? item?.CustomerComments,
                    proofMediaIds: Array.isArray(mediaIds) ? mediaIds : [],
                    itemStatus: item?.itemStatus ?? item?.ItemStatus,
                    refundAmount: item?.refundAmount ?? item?.RefundAmount,
                    rejectionOrQcReason: item?.rejectionOrQcReason ?? item?.RejectionOrQcReason,
                  }
                })
              : [],
          }
        })
      : [],
    offerUsages: Array.isArray(offerUsages)
      ? offerUsages.map((usage) => ({
          id: usage?.id ?? usage?.Id,
          offerId: usage?.offerId ?? usage?.OfferId,
          offerName: usage?.offerName ?? usage?.OfferName,
          offerCode: usage?.offerCode ?? usage?.OfferCode,
          userId: usage?.userId ?? usage?.UserId,
          guestEmail: usage?.guestEmail ?? usage?.GuestEmail,
          guestPhoneNumber: usage?.guestPhoneNumber ?? usage?.GuestPhoneNumber,
          discountAmount: usage?.discountAmount ?? usage?.DiscountAmount,
          usedAt: usage?.usedAt ?? usage?.UsedAt,
        }))
      : [],
  }
}

export function mapOrders(response) {
  const records = Array.isArray(response)
    ? response
    : response?.orders ?? response?.Orders
  if (!Array.isArray(records)) {
    throw new Error('Unexpected orders response.')
  }
  return records.map(mapOrder)
}
