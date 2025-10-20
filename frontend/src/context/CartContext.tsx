import React, { createContext, useContext, useState, useEffect } from 'react'
import { Cart, Product } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface CartContextType {
  cart: Cart | null
  cartProducts: (Product & { quantity: number })[]
  addToCart: (productId: string, quantity: number) => Promise<void>
  updateCartItem: (productId: string, quantity: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  cartTotal: number
  cartItemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null)
  const [cartProducts, setCartProducts] = useState<(Product & { quantity: number })[]>([])

  useEffect(() => {
    const cartId = localStorage.getItem('cartId')
    if (cartId) {
      fetchCart(cartId)
    } else {
      createCart()
    }
  }, [])

  useEffect(() => {
    if (cart && cart.items.length > 0) {
      fetchCartProducts()
    } else {
      setCartProducts([])
    }
  }, [cart])

  const createCart = async () => {
    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: 'POST',
      })
      const data = await response.json()
      setCart(data)
      localStorage.setItem('cartId', data.id)
    } catch (error) {
      console.error('Error creating cart:', error)
    }
  }

  const fetchCart = async (cartId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/cart/${cartId}`)
      if (response.ok) {
        const data = await response.json()
        setCart(data)
      } else {
        createCart()
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
      createCart()
    }
  }

  const fetchCartProducts = async () => {
    if (!cart || cart.items.length === 0) {
      setCartProducts([])
      return
    }

    try {
      const productPromises = cart.items.map(item =>
        fetch(`${API_URL}/api/products/${item.product_id}`).then(res => res.json())
      )
      const products = await Promise.all(productPromises)
      
      const productsWithQuantity = products.map((product, index) => ({
        ...product,
        quantity: cart.items[index].quantity
      }))
      
      setCartProducts(productsWithQuantity)
    } catch (error) {
      console.error('Error fetching cart products:', error)
    }
  }

  const addToCart = async (productId: string, quantity: number) => {
    if (!cart) return

    try {
      const response = await fetch(`${API_URL}/api/cart/${cart.id}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: productId,
          quantity: quantity,
        }),
      })
      const data = await response.json()
      setCart(data)
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }

  const updateCartItem = async (productId: string, quantity: number) => {
    if (!cart) return

    try {
      const response = await fetch(`${API_URL}/api/cart/${cart.id}/items/${productId}?quantity=${quantity}`, {
        method: 'PUT',
      })
      const data = await response.json()
      setCart(data)
    } catch (error) {
      console.error('Error updating cart item:', error)
    }
  }

  const removeFromCart = async (productId: string) => {
    if (!cart) return

    try {
      const response = await fetch(`${API_URL}/api/cart/${cart.id}/items/${productId}`, {
        method: 'DELETE',
      })
      const data = await response.json()
      setCart(data)
    } catch (error) {
      console.error('Error removing from cart:', error)
    }
  }

  const cartTotal = cartProducts.reduce((total, product) => total + product.price * product.quantity, 0)
  const cartItemCount = cart?.items.reduce((count, item) => count + item.quantity, 0) || 0

  return (
    <CartContext.Provider
      value={{
        cart,
        cartProducts,
        addToCart,
        updateCartItem,
        removeFromCart,
        cartTotal,
        cartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
