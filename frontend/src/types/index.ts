export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  rating: number
  reviews: number
  stock: number
}

export interface CartItem {
  product_id: string
  quantity: number
}

export interface Cart {
  id: string
  items: CartItem[]
}

export interface OrderItem {
  product_id: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  items: OrderItem[]
  total: number
  status: string
  created_at: string
  shipping_address: {
    [key: string]: string
  }
}
