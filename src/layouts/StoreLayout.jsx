import React, { useEffect, useRef, useState } from 'react'
import { Outlet, Link, NavLink, useLocation } from 'react-router-dom'
import { loadCustomerAuth } from '../services/authapi'
import { getWebsiteSetting } from '../services/websitesettingsapi'
import { searchProducts } from '../services/productapi'
import { CART_UPDATED_EVENT, getAllCartItems, getCartSessionId } from '../services/cartapi'

function getExternalUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : ''
  } catch {
    return ''
  }
}

export default function StoreLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileShopOpen, setMobileShopOpen] = useState(false)
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const shopMenuRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const mobileMenuButtonRef = useRef(null)
  const profileMenuRef = useRef(null)
  const profileMenuMobileRef = useRef(null)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [socialLinks, setSocialLinks] = useState({ instagramURL: '', facebookURL: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const cartLoadVersionRef = useRef(0)
  const [searchOpen, setSearchOpen] = useState(false)
  const isCustomerAuthenticated = Boolean(loadCustomerAuth()?.accessToken)
  const accountPath = isCustomerAuthenticated ? '/manage-profile' : '/login'
  const isShopSection = location.pathname.startsWith('/store/products')
    || location.pathname === '/store/collections'
    || location.pathname === '/store/offers'

  useEffect(() => {
    function closeShopMenuOnOutsideClick(event) {
      if (!shopMenuRef.current?.contains(event.target)) {
        setShopMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeShopMenuOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeShopMenuOnOutsideClick)
  }, [])

  useEffect(() => {
    function closeProfileMenuOnOutsideClick(event) {
      if (
        !profileMenuRef.current?.contains(event.target)
        && !profileMenuMobileRef.current?.contains(event.target)
      ) {
        setProfileMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeProfileMenuOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeProfileMenuOnOutsideClick)
  }, [])

  useEffect(() => {
    function closeMobileMenuOnOutsideClick(event) {
      if (
        mobileOpen
        && !mobileMenuRef.current?.contains(event.target)
        && !mobileMenuButtonRef.current?.contains(event.target)
      ) {
        setMobileOpen(false)
        setMobileShopOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeMobileMenuOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeMobileMenuOnOutsideClick)
  }, [mobileOpen])

  useEffect(() => {
    let cancelled = false

    async function loadCartCount() {
      const requestVersion = ++cartLoadVersionRef.current
      try {
        const items = await getAllCartItems(getCartSessionId())
        if (cancelled || requestVersion !== cartLoadVersionRef.current) return
        const count = items.reduce((total, item) => {
          const quantity = Number(item?.quantity ?? item?.Quantity ?? 1)
          return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0)
        }, 0)
        setCartCount(count)
      } catch (error) {
        if (!cancelled && requestVersion === cartLoadVersionRef.current) {
          console.error('Failed to load cart count.', error)
        }
      }
    }

    loadCartCount()
    window.addEventListener(CART_UPDATED_EVENT, loadCartCount)
    return () => {
      cancelled = true
      window.removeEventListener(CART_UPDATED_EVENT, loadCartCount)
    }
  }, [location.pathname])

  useEffect(() => {
    const name = searchTerm.trim()
    if (!name) {
      setSearchResults([])
      setSearchLoading(false)
      setSearchError('')
      return undefined
    }

    let cancelled = false
    const timeoutId = window.setTimeout(async () => {
      setSearchLoading(true)
      setSearchError('')
      try {
        const response = await searchProducts({
          name,
          isActive: true,
          pageNumber: 1,
          pageSize: 6,
        })
        const items = response?.items ?? response?.Items ?? []
        if (!cancelled) {
          setSearchResults(
            items
              .map((product) => ({
                id: product.id ?? product.Id,
                name: product.name ?? product.Name ?? '',
              }))
              .filter((product) => product.id && product.name)
          )
        }
      } catch (error) {
        if (!cancelled) {
          setSearchResults([])
          setSearchError(error?.message || 'Unable to search products.')
        }
      } finally {
        if (!cancelled) setSearchLoading(false)
      }
    }, 250)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [searchTerm])

  useEffect(() => {
    let cancelled = false

    async function loadSocialLinks() {
      try {
        const settings = await getWebsiteSetting()
        if (cancelled) return
        setSocialLinks({
          instagramURL: getExternalUrl(settings?.instagramURL ?? settings?.InstagramURL ?? ''),
          facebookURL: getExternalUrl(settings?.facebookURL ?? settings?.FacebookURL ?? ''),
        })
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load website social links.', error)
        }
      }
    }

    loadSocialLinks()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#2C2A29] font-sans antialiased">
      

      {/* Header */}
      <header className="sticky top-0 bg-[#FDFCFB]/90 backdrop-blur-md border-b border-[#EAE6E2] z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex flex-col items-center">
            <Link to="/" className="text-2xl font-semibold tracking-[0.25em] uppercase text-[#1A1919]">Elephanta</Link>
            <span className="text-[9px] tracking-[0.4em] uppercase text-[#8C847E] -mt-1">Timeless Jewellery</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-widest uppercase text-[#544F4B]">
            <NavLink to="/" end className={({ isActive }) => `border-b-2 pb-1 transition-colors ${isActive ? 'border-[#A37E58] text-[#A37E58]' : 'border-transparent hover:text-[#A37E58]'}`}>Home</NavLink>
            <div
              ref={shopMenuRef}
              className="relative"
              onMouseEnter={() => setShopMenuOpen(true)}
              onMouseLeave={() => setShopMenuOpen(false)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setShopMenuOpen(false)
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setShopMenuOpen(false)
              }}
            >
              <button
                type="button"
                aria-expanded={shopMenuOpen}
                aria-controls="store-shop-mega-menu"
                onClick={() => setShopMenuOpen(true)}
                className={`inline-flex items-center gap-1 border-b-2 pb-1 transition-colors ${isShopSection ? 'border-[#A37E58] text-[#A37E58]' : 'border-transparent hover:text-[#A37E58]'}`}
              >
                SHOP
                <svg className={`h-3 w-3 transition-transform ${shopMenuOpen ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
              {shopMenuOpen && (
                <div
                  id="store-shop-mega-menu"
                  className="absolute left-1/2 top-full z-[60] w-[min(90vw,640px)] -translate-x-1/2 pt-3"
                >
                  <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#EAE6E2] bg-white p-4 text-left normal-case tracking-normal shadow-xl">
                    <NavLink
                      to="/store/products"
                      onClick={() => setShopMenuOpen(false)}
                      className="rounded-md p-4 transition-colors hover:bg-[#F8F5F1] hover:text-[#A37E58]"
                    >
                      <span className="block font-medium">All Jewellery</span>
                      <span className="mt-1 block text-xs font-normal text-[#827B72]">Explore our entire jewellery collection</span>
                    </NavLink>
                    <NavLink
                      to="/store/collections"
                      onClick={() => setShopMenuOpen(false)}
                      className="rounded-md p-4 transition-colors hover:bg-[#F8F5F1] hover:text-[#A37E58]"
                    >
                      <span className="block font-medium">Collections</span>
                      <span className="mt-1 block text-xs font-normal text-[#827B72]">Discover jewellery for every occasion</span>
                    </NavLink>
                    <NavLink
                      to="/store/offers"
                      onClick={() => setShopMenuOpen(false)}
                      className="rounded-md p-4 transition-colors hover:bg-[#F8F5F1] hover:text-[#A37E58]"
                    >
                      <span className="block font-medium">Special Offers</span>
                      <span className="mt-1 block text-xs font-normal text-[#827B72]">Explore exclusive deals and savings</span>
                    </NavLink>
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/about" className={({ isActive }) => `border-b-2 pb-1 transition-colors ${isActive ? 'border-[#A37E58] text-[#A37E58]' : 'border-transparent hover:text-[#A37E58]'}`}>About</NavLink>
            <NavLink to="/contact" className={({ isActive }) => `border-b-2 pb-1 transition-colors ${isActive ? 'border-[#A37E58] text-[#A37E58]' : 'border-transparent hover:text-[#A37E58]'}`}>Contact</NavLink>
          </nav>

          <div className="flex items-center gap-5 text-[#333130]">
            <div
              className="relative hidden w-64 items-center rounded-full border border-[#E2DDD9] bg-[#F4F1EE] px-4 py-1.5 lg:flex"
              onFocus={() => setSearchOpen(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setSearchOpen(false)
                }
              }}
            >
              <svg className="w-4 h-4 text-[#8C847E]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0x"/></svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search for jewellery..."
                aria-label="Search products"
                aria-expanded={searchOpen && Boolean(searchTerm.trim())}
                aria-controls="store-product-search-results"
                autoComplete="off"
                className="ml-2 w-full border-none bg-transparent text-xs focus:outline-none placeholder-[#AA9F96]"
              />
              {searchOpen && searchTerm.trim() && (
                <div
                  id="store-product-search-results"
                  role="listbox"
                  className="absolute left-0 right-0 top-full z-[70] mt-2 max-h-80 overflow-y-auto rounded-lg border border-[#E2DDD9] bg-white py-2 text-left shadow-lg"
                >
                  {searchLoading && (
                    <p role="status" className="px-4 py-3 text-xs text-[#77766f]">
                      Searching products...
                    </p>
                  )}
                  {searchError && (
                    <p role="alert" className="px-4 py-3 text-xs text-red-700">
                      {searchError}
                    </p>
                  )}
                  {!searchLoading && !searchError && searchResults.length === 0 && (
                    <p className="px-4 py-3 text-xs text-[#77766f]">
                      No products found.
                    </p>
                  )}
                  {!searchLoading && !searchError && searchResults.map((product) => (
                    <Link
                      key={product.id}
                      role="option"
                      aria-selected="false"
                      to={`/store/products/${encodeURIComponent(product.id)}`}
                      onClick={() => {
                        setSearchTerm('')
                        setSearchOpen(false)
                      }}
                      className="block px-4 py-2.5 text-xs text-[#333130] hover:bg-[#F4F1EE] hover:text-[#A37E58]"
                    >
                      {product.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div
              ref={profileMenuRef}
              className="relative flex h-6 w-6 shrink-0 items-center justify-center"
              onKeyDown={(event) => {
                if (event.key === 'Escape') setProfileMenuOpen(false)
              }}
            >
              {isCustomerAuthenticated ? (
                <Link to={accountPath} aria-label="Profile" className="inline-flex h-6 w-6 items-center justify-center leading-none">
                  <svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    aria-label="Profile"
                    aria-expanded={profileMenuOpen}
                    aria-controls="store-profile-menu store-profile-menu-mobile"
                    className="inline-flex h-6 w-6 items-center justify-center p-0 leading-none"
                    onClick={() => setProfileMenuOpen((open) => !open)}
                  >
                    <svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  </button>
                  {profileMenuOpen && (
                    <div
                      id="store-profile-menu"
                      role="menu"
                      className="absolute right-0 top-full z-[60] mt-3 hidden w-48 rounded-md border border-[#EAE6E2] bg-white py-2 text-sm normal-case tracking-normal shadow-lg md:block"
                    >
                      <Link role="menuitem" to="/login" onClick={() => setProfileMenuOpen(false)} className="block px-4 py-2.5 hover:bg-[#F8F5F1] hover:text-[#A37E58]">Login</Link>
                      <Link role="menuitem" to="/register" onClick={() => setProfileMenuOpen(false)} className="block px-4 py-2.5 hover:bg-[#F8F5F1] hover:text-[#A37E58]">Create Account</Link>
                      <Link role="menuitem" to="/store/track-order" onClick={() => setProfileMenuOpen(false)} className="block px-4 py-2.5 hover:bg-[#F8F5F1] hover:text-[#A37E58]">Track Order</Link>
                    </div>
                  )}
                </>
              )}
            </div>
            <Link to="/manage-profile/wishlist" aria-label="Wishlist" className="inline-flex h-6 w-6 shrink-0 items-center justify-center leading-none"><svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg></Link>
            <Link to="/store/cart" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center leading-none"><svg className="w-6 h-6 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-[#A37E58] text-[#FDFCFB] text-[9px] rounded-full flex items-center justify-center font-bold">{cartCount}</span>
            </Link>

            <button
              ref={mobileMenuButtonRef}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => {
                setMobileOpen((open) => !open)
                setMobileShopOpen(false)
              }}
              className="md:hidden"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>

        {profileMenuOpen && !isCustomerAuthenticated && (
          <div
            ref={profileMenuMobileRef}
            id="store-profile-menu-mobile"
            role="menu"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setProfileMenuOpen(false)
            }}
            className="w-full min-w-0 border-t border-[#EAE6E2] bg-white text-sm normal-case tracking-normal shadow-sm md:hidden"
          >
            <div className="mx-auto w-full max-w-7xl px-6 py-2">
              <Link role="menuitem" to="/login" onClick={() => setProfileMenuOpen(false)} className="block py-2.5 hover:text-[#A37E58]">Login</Link>
              <Link role="menuitem" to="/register" onClick={() => setProfileMenuOpen(false)} className="block py-2.5 hover:text-[#A37E58]">Create Account</Link>
              <Link role="menuitem" to="/store/track-order" onClick={() => setProfileMenuOpen(false)} className="block py-2.5 hover:text-[#A37E58]">Track Order</Link>
            </div>
          </div>
        )}

        {/* Mobile nav panel */}
        <div ref={mobileMenuRef} className={`${mobileOpen ? 'block' : 'hidden'} md:hidden border-t border-[#EAE6E2] bg-[#FDFCFB]`}> 
          <div className="px-6 py-4 flex flex-col gap-3 text-sm">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}>Home</NavLink>
            <button
              type="button"
              aria-expanded={mobileShopOpen}
              aria-controls="store-mobile-shop-menu"
              onClick={() => setMobileShopOpen((open) => !open)}
              className="flex items-center justify-between text-left text-[#544F4B]"
            >
              Shop
              <svg className={`h-3 w-3 transition-transform ${mobileShopOpen ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            {mobileShopOpen && (
              <div id="store-mobile-shop-menu" className="ml-3 flex flex-col gap-3 border-l border-[#EAE6E2] pl-4">
                <NavLink to="/store/products" onClick={() => { setMobileOpen(false); setMobileShopOpen(false) }} className={({ isActive }) => `block ${isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}`}>
                  <span className="block">All Jewelry</span>
                  <span className="mt-1 block text-xs text-[#827B72]">Explore our entire jewelry collection</span>
                </NavLink>
                <NavLink to="/store/collections" onClick={() => { setMobileOpen(false); setMobileShopOpen(false) }} className={({ isActive }) => `block ${isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}`}>
                  <span className="block">Collections</span>
                  <span className="mt-1 block text-xs text-[#827B72]">Discover jewelry for every occasion</span>
                </NavLink>
                <NavLink to="/store/offers" onClick={() => { setMobileOpen(false); setMobileShopOpen(false) }} className={({ isActive }) => `block ${isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}`}>
                  <span className="block">Special Offers</span>
                  <span className="mt-1 block text-xs text-[#827B72]">Explore exclusive deals and savings</span>
                </NavLink>
              </div>
            )}
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}>About Us</NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'font-medium text-[#A37E58]' : 'text-[#544F4B]'}>Contact</NavLink>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
      <footer className="bg-[#0f1b1a] text-white py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h4 className="font-serif text-2xl">Elephanta</h4>
            <p className="text-sm text-white/70 mt-3">Premium artisanal pieces designed with legacy craftsmanship for every precious milestone.</p>
          </div>
          <div>
            <h5 className="font-semibold mb-2">Quick Links</h5>
            <ul className="text-sm text-white/70 space-y-1">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/store/products" className="hover:text-white">All Jewellery</Link></li>
              <li><Link to="/store/collections" className="hover:text-white">Collections</Link></li>
              <li><Link to="/store/offers" className="hover:text-white">Special Offers</Link></li>
              <li><Link to="/store/track-order" className="hover:text-white">Track Order</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold mb-2">Customer Care</h5>
            <ul className="text-sm text-white/70 space-y-1">
              <li><Link to="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
              <li><a href="/returns" className="hover:text-white">Return & Refund</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold mb-2">Social Media</h5>
            <p className="text-sm text-white/70 mb-2">Follow us for new collections, behind-the-scenes and exclusive drops.</p>
            <div className="flex items-center gap-3">
              {socialLinks.instagramURL && (
                <a href={socialLinks.instagramURL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm hover:text-white">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><path d="M17.5 6.5h.01"/></svg>
                  <span className="text-sm text-white/80">Instagram</span>
                </a>
              )}
              {socialLinks.facebookURL && (
                <a href={socialLinks.facebookURL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm hover:text-white">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 2h-3a4 4 0 00-4 4v3H8v4h3v8h4v-8h3l1-4h-4V6a1 1 0 011-1h3z"/></svg>
                  <span className="text-sm text-white/80">Facebook</span>
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="mt-8 text-center text-sm text-white/60">© {new Date().getFullYear()} Elephanta. All rights reserved.</div>
      </footer>
    </div>
  )
}
