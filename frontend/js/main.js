document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    const productsContainer = document.getElementById('products-container');
    const cartItemsContainer = document.getElementById('cart-items');
    const ordersContainer = document.getElementById('orders-container');
    const cartCountElement = document.getElementById('cart-count');
    const totalPriceElement = document.getElementById('total-price');
    const sortSelect = document.getElementById('sort-select');
    const categorySelect = document.getElementById('category-select');
    const checkoutBtn = document.getElementById('checkout-btn');

    // State
    let products = [];
    let cart = [];
    let orders = [];
    let filteredProducts = [];
    let user = null;

    // Initialize
    fetchProducts();
    setupEventListeners();

    // Functions
    async function fetchProducts() {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            products = await response.json();
            filteredProducts = [...products];
            renderProducts();
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    }

    function renderProducts() {
        productsContainer.innerHTML = '';
        
        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            
            productCard.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="product-card-content">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <div class="price">$${product.price.toFixed(2)}</div>
                    <button data-id="${product._id}">Add to Cart</button>
                </div>
            `;
            
            productsContainer.appendChild(productCard);
        });
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;
        let itemCount = 0;
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>Price: $${item.price.toFixed(2)}</p>
                    <p>Quantity: ${item.quantity}</p>
                </div>
                <div>
                    <button data-id="${item._id}">Remove</button>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItem);
            totalPrice += item.price * item.quantity;
            itemCount += item.quantity;
        });
        
        cartCountElement.textContent = itemCount;
        totalPriceElement.textContent = totalPrice.toFixed(2);
    }

    function renderOrders() {
        ordersContainer.innerHTML = '';
        
        if (orders.length === 0) {
            ordersContainer.innerHTML = '<p>No orders found.</p>';
            return;
        }
        
        orders.forEach(order => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            
            let itemsHtml = '';
            order.items.forEach(item => {
                itemsHtml += `<p>${item.name} (Qty: ${item.quantity}) - $${item.price.toFixed(2)}</p>`;
            });
            
            orderItem.innerHTML = `
                <div>
                    <h3>Order #${order._id}</h3>
                    <p>Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
                    <p>Status: ${order.isDelivered ? 'Delivered' : order.isPaid ? 'Processing' : 'Pending'}</p>
                    <div>${itemsHtml}</div>
                    <p>Total: $${order.totalPrice.toFixed(2)}</p>
                </div>
            `;
            
            ordersContainer.appendChild(orderItem);
        });
    }

    function addToCart(productId) {
        const product = products.find(p => p._id === productId);
        
        const existingItem = cart.find(item => item._id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }
        
        renderCart();
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item._id !== productId);
        renderCart();
    }

    function filterProducts() {
        const category = categorySelect.value;
        const sortValue = sortSelect.value;
        
        // Filter by category
        if (category === 'all') {
            filteredProducts = [...products];
        } else {
            filteredProducts = products.filter(product => product.category === category);
        }
        
        // Sort products
        switch(sortValue) {
            case 'price-low':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                // Keep original order
                break;
        }
        
        renderProducts();
    }

    async function checkout() {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        const orderItems = cart.map(item => ({
            product: item._id,
            quantity: item.quantity,
            price: item.price
        }));
        
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    items: orderItems,
                    shippingAddress: {
                        address: '123 Main St',
                        city: 'Anytown',
                        postalCode: '12345',
                        country: 'USA'
                    },
                    paymentMethod: 'Credit Card',
                    itemsPrice: totalPrice,
                    shippingPrice: 0,
                    taxPrice: 0,
                    totalPrice: totalPrice
                })
            });
            
            if (response.ok) {
                const order = await response.json();
                orders.push(order);
                cart = [];
                renderCart();
                renderOrders();
                alert('Order placed successfully!');
                showPage('orders');
            } else {
                alert('Failed to place order. Please try again.');
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Failed to place order. Please try again.');
        }
    }

    function showPage(pageName) {
        // Hide all pages
        pages.forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        document.getElementById(`${pageName}-page`).classList.add('active');
        
        // Fetch orders if orders page is selected
        if (pageName === 'orders' && user) {
            fetchOrders();
        }
    }

    async function fetchOrders() {
        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            orders = await response.json();
            renderOrders();
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    }

    function setupEventListeners() {
        // Navigation
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageName = link.getAttribute('data-page');
                showPage(pageName);
            });
        });
        
        // Product add to cart buttons
        productsContainer.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' && e.target.dataset.id) {
                addToCart(e.target.dataset.id);
            }
        });
        
        // Cart remove buttons
        cartItemsContainer.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' && e.target.dataset.id) {
                removeFromCart(e.target.dataset.id);
            }
        });
        
        // Filter and sort controls
        sortSelect.addEventListener('change', filterProducts);
        categorySelect.addEventListener('change', filterProducts);
        
        // Checkout button
        checkoutBtn.addEventListener('click', checkout);
    }
});