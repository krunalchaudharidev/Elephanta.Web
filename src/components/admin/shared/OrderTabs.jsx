import { NavLink } from 'react-router-dom'

const tabs = [
  { label: 'Orders', to: '/admin/orders' },
  { label: 'Return Orders', to: '/admin/return-orders' },
]

export default function OrderTabs() {
  return (
    <nav aria-label="Order pages" className="mb-6 border-b border-gray-200">
      <div className="flex gap-6">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) => `border-b-2 px-1 py-3 text-sm font-medium transition ${
              isActive
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
