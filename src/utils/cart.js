import { getProduct } from '../services/productapi'

export async function mapCartItem(item) {
  const productId = item?.productId ?? item?.ProductId
  let product = null
  if (productId) {
    try {
      product = await getProduct(productId)
    } catch (error) {
      console.error(`Failed to load product details for cart item ${item?.id ?? item?.Id}.`, error)
    }
  }

  const imageIds = product?.imageIds ?? product?.ImageIds ?? []
  const primaryImageId =
    item?.primaryImageId ??
    item?.PrimaryImageId ??
    product?.primaryImageId ??
    product?.PrimaryImageId ??
    imageIds[0] ??
    null
  const price = Number(item?.unitPrice ?? item?.UnitPrice ?? 0)
  const quantity = Number(item?.quantity ?? item?.Quantity ?? 1)
  const rawStockQuantity =
    item?.stockQuantity ??
    item?.StockQuantity ??
    product?.stockQuantity ??
    product?.StockQuantity ??
    0
  const stockQuantity = Number(rawStockQuantity)
  const image =
    item?.image ??
    item?.Image ??
    (primaryImageId
      ? `/api/Media/${encodeURIComponent(primaryImageId)}`
      : '')

  return {
    id: item?.id ?? item?.Id,
    productId,
    name: item?.productName ?? item?.ProductName ?? product?.name ?? product?.Name ?? 'Product',
    category: item?.category ?? item?.Category ?? product?.categoryName ?? product?.CategoryName ?? '',
    variant: item?.variant ?? item?.Variant ?? product?.variant ?? product?.Variant ?? '',
    price: Number.isFinite(price) ? price : 0,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
    stockQuantity: Number.isFinite(stockQuantity) && stockQuantity >= 0 ? stockQuantity : 0,
    image,
    primaryImageId,
  }
}
