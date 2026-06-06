let currentUser = null;
let userToken = null;
let currentProducts = [];
let cartCache = { items: [] };

document.addEventListener('DOMContentLoaded', () => {
    // Check auth state
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
        currentUser = JSON.parse(storedUser);
        userToken = storedToken;
        updateUIForAuth();
        fetchCart();
    }

    fetchProducts();
    checkServiceHealth();

    // Event Listeners
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('nav-products').addEventListener('click', (e) => {
        e.preventDefault();
        showProducts();
    });
});

// --- UI Navigation ---
function showProducts() {
    document.getElementById('main-content').classList.remove('d-none');
    document.getElementById('cart-view').classList.add('d-none');
    document.getElementById('order-success-view').classList.add('d-none');
    document.getElementById('service-status-section').classList.remove('d-none');
}

function toggleCart() {
    if (!currentUser) {
        showToast('Please login to view your cart', 'danger');
        const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
        loginModal.show();
        return;
    }
    document.getElementById('main-content').classList.add('d-none');
    document.getElementById('cart-view').classList.remove('d-none');
    document.getElementById('order-success-view').classList.add('d-none');
    document.getElementById('service-status-section').classList.add('d-none');
    renderCart();
}

function showToast(message, type = 'success') {
    const toastEl = document.getElementById('appToast');
    const toastBody = document.getElementById('toast-message');
    toastBody.innerText = message;
    
    toastEl.classList.remove('bg-primary', 'bg-success', 'bg-danger');
    if (type === 'success') toastEl.classList.add('bg-success');
    else if (type === 'danger') toastEl.classList.add('bg-danger');
    else toastEl.classList.add('bg-primary');

    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

// --- Authentication ---
function updateUIForAuth() {
    if (currentUser) {
        document.getElementById('nav-login').classList.add('d-none');
        document.getElementById('nav-register').classList.add('d-none');
        document.getElementById('nav-user-info').classList.remove('d-none');
        document.getElementById('nav-logout').classList.remove('d-none');
        document.getElementById('user-name').innerText = currentUser.name;
    } else {
        document.getElementById('nav-login').classList.remove('d-none');
        document.getElementById('nav-register').classList.remove('d-none');
        document.getElementById('nav-user-info').classList.add('d-none');
        document.getElementById('nav-logout').classList.add('d-none');
        document.getElementById('cart-count').innerText = '0';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    
    try {
        const res = await fetch('/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            currentUser = data.user;
            userToken = data.token;
            localStorage.setItem('user', JSON.stringify(currentUser));
            localStorage.setItem('token', userToken);
            
            updateUIForAuth();
            fetchCart();
            
            errorEl.classList.add('d-none');
            bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
            showToast('Logged in successfully!');
            document.getElementById('login-form').reset();
        } else {
            errorEl.innerText = data.message || 'Login failed';
            errorEl.classList.remove('d-none');
        }
    } catch (err) {
        errorEl.innerText = 'Network error. Please try again.';
        errorEl.classList.remove('d-none');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const errorEl = document.getElementById('register-error');
    const successEl = document.getElementById('register-success');
    
    try {
        const res = await fetch('/api/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            errorEl.classList.add('d-none');
            successEl.classList.remove('d-none');
            document.getElementById('register-form').reset();
            setTimeout(() => {
                successEl.classList.add('d-none');
                bootstrap.Modal.getInstance(document.getElementById('registerModal')).hide();
                new bootstrap.Modal(document.getElementById('loginModal')).show();
            }, 2000);
        } else {
            errorEl.innerText = data.message || 'Registration failed';
            errorEl.classList.remove('d-none');
            successEl.classList.add('d-none');
        }
    } catch (err) {
        errorEl.innerText = 'Network error. Please try again.';
        errorEl.classList.remove('d-none');
    }
}

function logout() {
    currentUser = null;
    userToken = null;
    cartCache = { items: [] };
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    updateUIForAuth();
    showProducts();
    showToast('Logged out successfully');
}

// --- Products ---
async function fetchProducts() {
    try {
        const response = await fetch('/api/products/');
        if (!response.ok) throw new Error('Failed to fetch products');
        currentProducts = await response.json();
        
        const productList = document.getElementById('product-list');
        
        if (currentProducts.length === 0) {
            productList.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No products available at the moment.</p></div>';
            return;
        }
        
        productList.innerHTML = '';
        currentProducts.forEach(product => {
            const col = document.createElement('div');
            col.className = 'col-md-4 mb-4';
            col.innerHTML = `
                <div class="card product-card h-100">
                    <div class="product-img-wrapper">
                        <img src="${product.imageUrl}" class="card-img-top p-3" alt="${product.name}">
                    </div>
                    <div class="card-body d-flex flex-column text-center">
                        <h5 class="card-title fw-bold">${product.name}</h5>
                        <p class="card-text text-muted small mb-3">${product.description}</p>
                        <h3 class="text-primary fw-bold mb-3">$${product.price}</h3>
                        <button class="btn btn-outline-primary mt-auto w-100 fw-bold" onclick="addToCart('${product._id}')">
                            <i class="fas fa-cart-plus me-2"></i>Add to Cart
                        </button>
                    </div>
                </div>
            `;
            productList.appendChild(col);
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        document.getElementById('product-list').innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger text-center shadow-sm" role="alert">
                    <i class="fas fa-exclamation-triangle me-2"></i>Failed to load products. Please check if services are running.
                </div>
            </div>
        `;
    }
}

// --- Cart ---
async function fetchCart() {
    if (!currentUser) return;
    try {
        const res = await fetch(`/api/cart/${currentUser.id}`);
        if (res.ok) {
            cartCache = await res.json();
            updateCartCount();
        }
    } catch (err) {
        console.error('Error fetching cart:', err);
    }
}

function updateCartCount() {
    const count = cartCache.items ? cartCache.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
    document.getElementById('cart-count').innerText = count;
}

async function addToCart(productId) {
    if (!currentUser) {
        showToast('Please login to add items to cart', 'danger');
        new bootstrap.Modal(document.getElementById('loginModal')).show();
        return;
    }

    try {
        const res = await fetch(`/api/cart/${currentUser.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, quantity: 1 })
        });

        if (res.ok) {
            cartCache = await res.json();
            updateCartCount();
            showToast('Item added to cart!');
        } else {
            showToast('Failed to add item to cart', 'danger');
        }
    } catch (err) {
        showToast('Network error while adding to cart', 'danger');
    }
}

async function removeFromCart(productId) {
    if (!currentUser) return;
    try {
        const res = await fetch(`/api/cart/${currentUser.id}/${productId}`, {
            method: 'DELETE'
        });
        if (res.ok) {
            cartCache = await res.json();
            updateCartCount();
            renderCart();
            showToast('Item removed from cart');
        }
    } catch (err) {
        showToast('Error removing item', 'danger');
    }
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (!cartCache.items || cartCache.items.length === 0) {
        container.innerHTML = '<p class="text-center text-muted my-5"><i class="fas fa-shopping-basket fa-3x mb-3 text-light"></i><br>Your cart is empty.</p>';
        subtotalEl.innerText = '$0.00';
        checkoutBtn.disabled = true;
        return;
    }

    checkoutBtn.disabled = false;
    let html = '';
    let subtotal = 0;

    cartCache.items.forEach(item => {
        const product = currentProducts.find(p => p._id === item.productId);
        if (product) {
            const itemTotal = product.price * item.quantity;
            subtotal += itemTotal;
            html += `
                <div class="cart-item d-flex align-items-center mb-3">
                    <img src="${product.imageUrl}" alt="${product.name}" style="width: 60px; height: 60px; object-fit: contain;" class="bg-light rounded p-1 me-3">
                    <div class="flex-grow-1">
                        <h6 class="mb-0 fw-bold">${product.name}</h6>
                        <small class="text-muted">$${product.price} x ${item.quantity}</small>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold mb-1">$${itemTotal.toFixed(2)}</div>
                        <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${product._id}')"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            `;
        }
    });

    container.innerHTML = html;
    subtotalEl.innerText = '$' + subtotal.toFixed(2);
}

// --- Checkout & Payment ---
async function checkout() {
    if (!currentUser || !cartCache.items || cartCache.items.length === 0) return;
    
    const checkoutBtn = document.getElementById('checkout-btn');
    checkoutBtn.disabled = true;
    checkoutBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Processing...';

    try {
        // 1. Create Order
        const orderRes = await fetch(`/api/orders/checkout/${currentUser.id}`, {
            method: 'POST'
        });
        
        if (!orderRes.ok) throw new Error('Order creation failed');
        const order = await orderRes.json();
        
        // 2. Process Payment
        const paymentRes = await fetch('/api/payments/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: order._id, amount: order.totalAmount })
        });
        
        if (!paymentRes.ok) throw new Error('Payment processing failed');
        const payment = await paymentRes.json();
        
        if (payment.status === 'Success') {
            // Clear local cart
            cartCache = { items: [] };
            updateCartCount();
            
            // Show Success View
            document.getElementById('cart-view').classList.add('d-none');
            document.getElementById('order-success-view').classList.remove('d-none');
            showToast('Order placed and paid successfully!');
        } else {
            throw new Error('Payment was declined');
        }

    } catch (err) {
        showToast(err.message || 'Checkout failed', 'danger');
    } finally {
        checkoutBtn.disabled = false;
        checkoutBtn.innerText = 'Proceed to Checkout';
    }
}

// --- Service Health Check ---
function checkServiceHealth() {
    const services = [
        { name: 'User Service', url: '/api/users/health' },
        { name: 'Product Service', url: '/api/products/health' },
        { name: 'Order Service', url: '/api/orders/health' },
        { name: 'Cart Service', url: '/api/cart/health' },
        { name: 'Payment Service', url: '/api/payments/health' },
        { name: 'Notification Service', url: '/api/notifications/health' }
    ];

    const statusContainer = document.getElementById('service-status');
    statusContainer.innerHTML = '';

    services.forEach(service => {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-sm-6';
        const cardId = `status-${service.name.replace(/\s+/g, '-').toLowerCase()}`;
        
        col.innerHTML = `
            <div class="status-card" id="${cardId}">
                <div class="spinner-border spinner-border-sm text-secondary mb-2" role="status"></div>
                <h6 class="fw-bold mb-1">${service.name}</h6>
                <small class="text-muted">Checking...</small>
            </div>
        `;
        statusContainer.appendChild(col);

        fetch(service.url)
            .then(response => {
                if(response.ok) return response.json();
                throw new Error('Service down');
            })
            .then(data => {
                const card = document.getElementById(cardId);
                card.classList.add('status-up');
                card.innerHTML = `
                    <i class="fas fa-check-circle text-success fs-4 mb-2"></i>
                    <h6 class="fw-bold mb-1">${service.name}</h6>
                    <small class="text-success fw-bold">ONLINE</small>
                `;
            })
            .catch(error => {
                const card = document.getElementById(cardId);
                card.classList.add('status-down');
                card.innerHTML = `
                    <i class="fas fa-times-circle text-danger fs-4 mb-2"></i>
                    <h6 class="fw-bold mb-1">${service.name}</h6>
                    <small class="text-danger fw-bold">OFFLINE</small>
                `;
            });
    });
}
