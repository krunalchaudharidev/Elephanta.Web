function mapOrder(order) {
  const items = order?.items ?? order?.Items
  const addresses = order?.addresses ?? order?.Addresses
  const payments = order?.payments ?? order?.Payments
  const statusHistory = order?.statusHistory ?? order?.StatusHistory
  return {
    id: order?.id ?? order?.Id,
    orderNumber: order?.orderNumber ?? order?.OrderNumber,
    status: order?.status ?? order?.Status ?? 'Processing',
    subtotal: order?.subtotal ?? order?.Subtotal,
    discountAmount: order?.discountAmount ?? order?.DiscountAmount,
    taxAmount: order?.taxAmount ?? order?.TaxAmount,
    shippingAmount: order?.shippingAmount ?? order?.ShippingAmount,
    totalAmount: order?.totalAmount ?? order?.TotalAmount,
    currency: order?.currency ?? order?.Currency,
    createdAt: order?.createdAt ?? order?.CreatedAt,
    items: Array.isArray(items)
      ? items.map((item) => ({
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
