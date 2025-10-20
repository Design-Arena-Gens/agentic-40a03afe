import { Link } from 'react-router-dom'
import { ShoppingCart, Search } from 'lucide-react'
import { useCart } from '../context/CartContext'

const Header = () => {
  const { cartItemCount } = useCart()

  return (
    <header className="bg-gray-900 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold">
              <span className="text-orange-500">Shop</span>Zone
            </div>
          </Link>

          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full px-4 py-2 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <Search className="absolute right-3 top-2.5 text-gray-500" size={20} />
            </div>
          </div>

          <Link to="/cart" className="flex items-center space-x-2 hover:text-orange-500 transition">
            <div className="relative">
              <ShoppingCart size={28} />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </div>
            <span className="font-medium">Cart</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header
