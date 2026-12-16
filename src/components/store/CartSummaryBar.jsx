import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  CART_UPDATED_EVENT,
  getAllCartItems,
  getCartSessionId,
  getCartSummary,
  normalizeCartSummary,
} from '../../services/cartapi'

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value) || 0)

export default function CartSummaryBar() {
  const [cart, setCart] = useState({ quantity: 0, subtotal: 0, total: 0 })
  const requestId = useRef(0)

  useEffect(() => {
    let active = true

    async function refreshCartSummary() {
      const currentRequestId = ++requestId.current
      try {
        const sessionId = getCartSessionId()
        const items = await getAllCartItems(sessionId)
        if (!active || currentRequestId !== requestId.current) return

        const quantity = items.reduce(
          (sum, item) => sum + (Number(item?.quantity ?? item?.Quantity) || 1),
          0
        )
        const subtotal = items.reduce((sum, item) => {
          const unitPrice = Number(item?.unitPrice ?? item?.UnitPrice ?? 0)
          const itemQuantity = Number(item?.quantity ?? item?.Quantity) || 1
          return sum + (Number.isFinite(unitPrice) ? unitPrice * itemQuantity : 0)
        }, 0)

        setCart({ quantity, subtotal, total: subtotal })
        if (!items.length) return

        try {
          const response = normalizeCartSummary(await getCartSummary(sessionId))
          if (!active || currentRequestId !== requestId.current) return
          setCart({
            quantity,
            subtotal: response.subtotal,
            total: response.finalPayableAmount,
          })
        } catch (error) {
          console.error('Failed to load cart totals for the sticky cart bar.', error)
        }
      } catch (error) {
        if (!active || currentRequestId !== requestId.current) return
        console.error('Failed to load cart items for the sticky cart bar.', error)
        setCart({ quantity: 0, subtotal: 0, total: 0 })
      }
    }

    refreshCartSummary()
    window.addEventListener(CART_UPDATED_EVENT, refreshCartSummary)
    return () => {
      active = false
      requestId.current += 1
      window.removeEventListener(CART_UPDATED_EVENT, refreshCartSummary)
    }
  }, [])

  if (cart.quantity <= 0) return null

  return (
    <Link
      to="/store/cart"
      aria-label={`View cart, ${cart.quantity} items, total ${formatPrice(cart.total)}`}
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-lg bg-[#102923] px-4 py-3 text-white shadow-xl transition hover:bg-[#24483B] sm:inset-x-6 sm:px-6"
    >
      <span className="flex min-w-0 items-center gap-3">
        <ShoppingBag size={21} className="shrink-0 text-[#D4AE62]" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-xs font-semibold sm:text-sm">
            {cart.quantity} {cart.quantity === 1 ? 'item' : 'items'} in your cart
          </span>
          <span className="mt-1 block text-[10px] text-white/75 sm:text-xs">
            Subtotal {formatPrice(cart.subtotal)}
          </span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-right">
          <span className="block text-[9px] uppercase tracking-wide text-white/70">Total</span>
          <span className="block text-sm font-semibold sm:text-base">{formatPrice(cart.total)}</span>
        </span>
        <ArrowRight size={17} aria-hidden="true" />
      </span>
    </Link>
  )
}
