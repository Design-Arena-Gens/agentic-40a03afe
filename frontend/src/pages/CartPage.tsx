import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { Button } from '@/components/ui/button'

const CartPage = () => {
  const { cartProducts, updateCartItem, removeFromCart, cartTotal, cartItemCount } = useCart()
  const navigate = useNavigate()

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeFromCart(productId)
    } else {
      await updateCartItem(productId, newQuantity)
    }
  }

  const handleCheckout = () => {
    navigate('/checkout')
  }

  if (cartItemCount === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-8">Add some products to get started!</p>
        <Link to="/">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-md font-medium">
            Continue Shopping
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md">
            {cartProducts.map((product) => (
              <div key={product.id} className="flex items-center border-b last:border-b-0 p-6">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded-md"
                />
                
                <div className="flex-1 ml-6">
                  <Link to={`/product/${product.id}`} className="hover:text-orange-600">
                    <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                  </Link>
                  <p className="text-gray-600 text-sm mb-2">{product.category}</p>
                  <p className="text-xl font-bold">${product.price.toFixed(2)}</p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center border border-gray-300 rounded-md">
                    <button
                      onClick={() => handleQuantityChange(product.id, product.quantity - 1)}
                      className="p-2 hover:bg-gray-100 transition"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="px-4 py-2 font-medium">{product.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(product.id, product.quantity + 1)}
                      className="p-2 hover:bg-gray-100 transition"
                      disabled={product.quantity >= product.stock}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md transition"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Items ({cartItemCount})</span>
                <span className="font-medium">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium text-green-600">FREE</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="text-lg font-bold">Total</span>
                <span className="text-lg font-bold">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handleCheckout}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-md font-medium"
            >
              Proceed to Checkout
            </Button>

            <Link to="/">
              <Button variant="outline" className="w-full mt-3 border-gray-300 hover:bg-gray-50">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
