import { Check } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'

export default function OrderConfirmation() {
  const { state } = useLocation()
  const orderNumber = state?.orderNumber

  if (!orderNumber) return <Navigate to="/store" replace />

  return (
    <main className="min-h-screen bg-[#FCFAF7] px-5 py-16 text-[#183129] sm:py-24">
      <section className="mx-auto max-w-xl rounded-xl border border-[#008000] bg-[#008000] px-6 py-12 text-center text-white shadow-[0_16px_50px_rgba(48,37,22,0.12)] sm:px-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white">
          <Check size={28} aria-hidden="true" />
        </span>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F1D2A8]">
          Order Confirmation
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
          Your order {orderNumber} has been successfully confirmed.
        </h1>
        <p className="mt-4 text-sm leading-6 text-white/85">
          Thank you for your purchase. We’ll keep you updated as your order is processed.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-xs font-medium text-[#008000] transition hover:bg-[#F5EEE4]"
        >
          Continue shopping
        </Link>
      </section>
    </main>
  )
}
