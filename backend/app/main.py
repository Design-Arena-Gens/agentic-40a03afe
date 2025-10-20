from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Product(BaseModel):
    id: str
    name: str
    description: str
    price: float
    image: str
    category: str
    rating: float
    reviews: int
    stock: int

class CartItem(BaseModel):
    product_id: str
    quantity: int

class Cart(BaseModel):
    id: str
    items: List[CartItem]

class OrderItem(BaseModel):
    product_id: str
    quantity: int
    price: float

class Order(BaseModel):
    id: str
    items: List[OrderItem]
    total: float
    status: str
    created_at: str
    shipping_address: Dict[str, str]

class CreateOrderRequest(BaseModel):
    cart_id: str
    shipping_address: Dict[str, str]

products_db: Dict[str, Product] = {}
carts_db: Dict[str, Cart] = {}
orders_db: Dict[str, Order] = {}

sample_products = [
    {
        "id": "1",
        "name": "Wireless Bluetooth Headphones",
        "description": "Premium noise-cancelling wireless headphones with 30-hour battery life",
        "price": 89.99,
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
        "category": "Electronics",
        "rating": 4.5,
        "reviews": 1234,
        "stock": 50
    },
    {
        "id": "2",
        "name": "Smart Watch Series 5",
        "description": "Advanced fitness tracking with heart rate monitor and GPS",
        "price": 299.99,
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
        "category": "Electronics",
        "rating": 4.7,
        "reviews": 892,
        "stock": 30
    },
    {
        "id": "3",
        "name": "Laptop Stand Aluminum",
        "description": "Ergonomic laptop stand with adjustable height and angle",
        "price": 39.99,
        "image": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500",
        "category": "Accessories",
        "rating": 4.3,
        "reviews": 456,
        "stock": 100
    },
    {
        "id": "4",
        "name": "Mechanical Gaming Keyboard",
        "description": "RGB backlit mechanical keyboard with blue switches",
        "price": 129.99,
        "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
        "category": "Electronics",
        "rating": 4.6,
        "reviews": 678,
        "stock": 45
    },
    {
        "id": "5",
        "name": "Wireless Mouse",
        "description": "Ergonomic wireless mouse with precision tracking",
        "price": 29.99,
        "image": "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
        "category": "Electronics",
        "rating": 4.4,
        "reviews": 234,
        "stock": 80
    },
    {
        "id": "6",
        "name": "USB-C Hub 7-in-1",
        "description": "Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader",
        "price": 49.99,
        "image": "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=500",
        "category": "Accessories",
        "rating": 4.2,
        "reviews": 345,
        "stock": 60
    },
    {
        "id": "7",
        "name": "Portable SSD 1TB",
        "description": "High-speed portable solid state drive with USB-C",
        "price": 149.99,
        "image": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500",
        "category": "Storage",
        "rating": 4.8,
        "reviews": 567,
        "stock": 40
    },
    {
        "id": "8",
        "name": "Webcam 1080p HD",
        "description": "Full HD webcam with auto-focus and built-in microphone",
        "price": 69.99,
        "image": "https://images.unsplash.com/photo-1593642532400-2682810df593?w=500",
        "category": "Electronics",
        "rating": 4.1,
        "reviews": 289,
        "stock": 55
    },
    {
        "id": "9",
        "name": "Phone Case Premium Leather",
        "description": "Genuine leather phone case with card holder",
        "price": 24.99,
        "image": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500",
        "category": "Accessories",
        "rating": 4.0,
        "reviews": 123,
        "stock": 150
    },
    {
        "id": "10",
        "name": "Bluetooth Speaker Portable",
        "description": "Waterproof portable speaker with 12-hour battery",
        "price": 59.99,
        "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500",
        "category": "Electronics",
        "rating": 4.5,
        "reviews": 445,
        "stock": 70
    },
    {
        "id": "11",
        "name": "Monitor 27-inch 4K",
        "description": "Ultra HD 4K monitor with HDR support",
        "price": 399.99,
        "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500",
        "category": "Electronics",
        "rating": 4.7,
        "reviews": 789,
        "stock": 25
    },
    {
        "id": "12",
        "name": "Desk Lamp LED",
        "description": "Adjustable LED desk lamp with touch control",
        "price": 34.99,
        "image": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",
        "category": "Home",
        "rating": 4.3,
        "reviews": 234,
        "stock": 90
    }
]

for product in sample_products:
    products_db[product["id"]] = Product(**product)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/products", response_model=List[Product])
async def get_products(category: Optional[str] = None, search: Optional[str] = None):
    products = list(products_db.values())
    
    if category:
        products = [p for p in products if p.category.lower() == category.lower()]
    
    if search:
        search_lower = search.lower()
        products = [p for p in products if search_lower in p.name.lower() or search_lower in p.description.lower()]
    
    return products

@app.get("/api/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail="Product not found")
    return products_db[product_id]

@app.get("/api/categories")
async def get_categories():
    categories = list(set(p.category for p in products_db.values()))
    return {"categories": categories}

@app.post("/api/cart", response_model=Cart)
async def create_cart():
    cart_id = str(uuid.uuid4())
    cart = Cart(id=cart_id, items=[])
    carts_db[cart_id] = cart
    return cart

@app.get("/api/cart/{cart_id}", response_model=Cart)
async def get_cart(cart_id: str):
    if cart_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    return carts_db[cart_id]

@app.post("/api/cart/{cart_id}/items")
async def add_to_cart(cart_id: str, item: CartItem):
    if cart_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    if item.product_id not in products_db:
        raise HTTPException(status_code=404, detail="Product not found")
    
    cart = carts_db[cart_id]
    
    existing_item = next((i for i in cart.items if i.product_id == item.product_id), None)
    if existing_item:
        existing_item.quantity += item.quantity
    else:
        cart.items.append(item)
    
    return cart

@app.put("/api/cart/{cart_id}/items/{product_id}")
async def update_cart_item(cart_id: str, product_id: str, quantity: int):
    if cart_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart = carts_db[cart_id]
    item = next((i for i in cart.items if i.product_id == product_id), None)
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    if quantity <= 0:
        cart.items.remove(item)
    else:
        item.quantity = quantity
    
    return cart

@app.delete("/api/cart/{cart_id}/items/{product_id}")
async def remove_from_cart(cart_id: str, product_id: str):
    if cart_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart = carts_db[cart_id]
    item = next((i for i in cart.items if i.product_id == product_id), None)
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    cart.items.remove(item)
    return cart

@app.post("/api/orders", response_model=Order)
async def create_order(order_request: CreateOrderRequest):
    cart_id = order_request.cart_id
    
    if cart_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart = carts_db[cart_id]
    
    if not cart.items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    order_items = []
    total = 0.0
    
    for cart_item in cart.items:
        if cart_item.product_id not in products_db:
            raise HTTPException(status_code=404, detail=f"Product {cart_item.product_id} not found")
        
        product = products_db[cart_item.product_id]
        
        if product.stock < cart_item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.name}")
        
        order_item = OrderItem(
            product_id=cart_item.product_id,
            quantity=cart_item.quantity,
            price=product.price
        )
        order_items.append(order_item)
        total += product.price * cart_item.quantity
        
        product.stock -= cart_item.quantity
    
    order_id = str(uuid.uuid4())
    order = Order(
        id=order_id,
        items=order_items,
        total=total,
        status="pending",
        created_at=datetime.now().isoformat(),
        shipping_address=order_request.shipping_address
    )
    
    orders_db[order_id] = order
    
    cart.items = []
    
    return order

@app.get("/api/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    if order_id not in orders_db:
        raise HTTPException(status_code=404, detail="Order not found")
    return orders_db[order_id]

@app.get("/api/orders", response_model=List[Order])
async def get_orders():
    return list(orders_db.values())
