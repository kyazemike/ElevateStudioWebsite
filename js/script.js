// --- 1. PRODUCT DATA (ADDED STOCK) ---
const PRODUCTS = [
    { 
        id: 1, 
        name: "Premium Wireless Earbuds", 
        price: 50000, 
        image: "https://placehold.co/400x400/2563EB/ffffff?text=Earbuds", 
        category: "Electronics",
        description: "High-fidelity audio with noise cancellation. Perfect for music lovers and professionals.",
        featured: true,
        stock: 5 // Stock added
    },
    { 
        id: 2, 
        name: "Classic Leather Watch", 
        price: 85000, 
        image: "https://placehold.co/400x400/F97316/ffffff?text=Watch", 
        category: "Accessories",
        description: "Elegant and timeless design, genuine leather strap, and water-resistant.",
        featured: true,
        stock: 1 // Low Stock added
    },
    { 
        id: 3, 
        name: "Ergonomic Office Chair", 
        price: 250000, 
        image: "https://placehold.co/400x400/10B981/ffffff?text=Chair", 
        category: "Home Goods",
        description: "Designed for all-day comfort, featuring lumbar support and adjustable height.",
        featured: false,
        stock: 0 // Out of Stock added
    },
    { 
        id: 4, 
        name: "Portable Power Bank 20000mAh", 
        price: 65000, 
        image: "https://placehold.co/400x400/9333EA/ffffff?text=Power+Bank", 
        category: "Electronics",
        description: "Fast charging power bank, enough capacity to charge your phone 4 times.",
        featured: true,
        stock: 12 // Stock added
    },
    { 
        id: 5, 
        name: "Stainless Steel Water Bottle", 
        price: 25000, 
        image: "https://placehold.co/400x400/6B7280/ffffff?text=Bottlei", 
        category: "Home Goods",
        description: "Keeps drinks cold for 24 hours or hot for 12 hours. Eco-friendly.",
        featured: false,
        stock: 3 // Low Stock added
    },
     { 
        id: 6, 
        name: "Classic Leather Watch", 
        price: 70000, 
        image: "./images/hand.jpg", 
        category: "Accessories",
        description: "Elegant and timeless design, genuine leather strap, and water-resistant.",
        featured: true,
        stock: 10 // Low Stock added
    }
];

// --- 2. UTILITY FUNCTIONS ---

function formatPrice(price) {
    return `UGX ${price.toLocaleString()}`;
}

// Retrieves cart items from localStorage
function getCart() {
    const cartJSON = localStorage.getItem('elevateCart');
    return cartJSON ? JSON.parse(cartJSON) : [];
}

// Saves the current cart array to localStorage
function saveCart(cart) {
    localStorage.setItem('elevateCart', JSON.stringify(cart));
}

// Updates the cart count displayed in the header
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

// --- 3. MODAL MANAGEMENT FUNCTION (for Alerts) ---
function showStatusModal(title, message, isError = false) {
    const modal = document.getElementById('status-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const modalIcon = modal.querySelector('.modal-icon');
    
    const closeBtn = modal.querySelector('.close-btn');
    const continueBtn = document.getElementById('modal-continue-btn');
    
    // Set dynamic content
    modalTitle.textContent = title;
    modalMessage.textContent = message;

    // Apply error/success styling
    if (isError) {
        modalTitle.style.color = '#EF4444'; // Red for error/out of stock
        modalIcon.style.stroke = '#EF4444';
    } else {
        modalTitle.style.color = '#10B981'; // Green for success/added
        modalIcon.style.stroke = '#10B981';
    }

    // Show the modal
    modal.style.display = 'flex'; 

    // Function to close the modal
    function closeModal() {
        modal.style.display = 'none';
        // Clean up listeners
        closeBtn.removeEventListener('click', closeModal);
        continueBtn.removeEventListener('click', closeModal);
        window.removeEventListener('click', handleOutsideClick);
    }
    
    // Handler for clicking outside the modal box
    function handleOutsideClick(event) {
        if (event.target === modal) {
            closeModal();
        }
    }

    // Attach listeners
    closeBtn.addEventListener('click', closeModal);
    continueBtn.addEventListener('click', closeModal);
    window.addEventListener('click', handleOutsideClick);
}


// --- 4. CORE CART LOGIC (UPDATED WITH STOCK CHECK) ---

function addItemToCart(id, quantity = 1) {
    let cart = getCart();
    const product = PRODUCTS.find(p => p.id === id);

    if (!product) {
        showStatusModal("Error", "Product not found.", true);
        return;
    }

    // --- STOCK CHECK LOGIC ---
    const currentStock = product.stock;
    const existingCartItem = cart.find(item => item.id === id);
    const currentCartQuantity = existingCartItem ? existingCartItem.quantity : 0;
    const requestedQuantity = quantity;
    const newTotalQuantity = currentCartQuantity + requestedQuantity;

    if (currentStock === 0) {
        // Case 1: Out of Stock
        showStatusModal("Out of Stock", `We apologize, but the "${product.name}" is currently sold out.`, true);
        return;
    }

    if (newTotalQuantity > currentStock) {
        // Case 2: Insufficient Stock
        const remainingStock = currentStock - currentCartQuantity;
        if (remainingStock <= 0) {
            showStatusModal("Stock Limit Reached", `You already have ${currentCartQuantity} of this item in your cart, which is the total available stock.`, true);
        } else {
            showStatusModal(
                "Stock Limit Reached", 
                `Cannot add ${requestedQuantity} more. Only ${remainingStock} unit(s) of "${product.name}" remaining.`, 
                true
            );
        }
        return;
    }
    // --- END STOCK CHECK LOGIC ---


    if (existingCartItem) {
        // Item exists: update quantity
        existingCartItem.quantity += quantity;
    } else {
        // Item is new: add to cart
        cart.push({
            id: id,
            name: product.name,
            price: product.price,
            quantity: quantity
        });
    }

    saveCart(cart);
    updateCartCount();
    
    // Use the custom modal for success
    showStatusModal("Item Added!", `${product.name} has been successfully added to your cart. Available stock remaining: ${currentStock - newTotalQuantity}`, false);
}


// --- 5. RENDER FUNCTIONS ---

// Renders the featured products on the homepage
function renderFeaturedProducts() {
    const container = document.getElementById('featured-products-container');
    const featuredProducts = PRODUCTS.filter(p => p.featured === true);
    
    container.innerHTML = ''; // Clear existing content

    featuredProducts.forEach(product => {
        const productElement = document.createElement('div');
        productElement.className = 'product-card';
        productElement.innerHTML = `
            <img src="${product.image}" alt="${product.name}" onerror="this.onerror=null; this.src='https://placehold.co/400x400/CCCCCC/333333?text=Image+Error'">
            <h4>${product.name}</h4>
            <p class="price">${formatPrice(product.price)}</p>
            <div class="card-actions">
                <button 
                    class="cta-button" 
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>
                <a href="details.html?id=${product.id}" class="view-details">View Details</a>
            </div>
            ${product.stock === 0 ? '<span class="stock-badge out-of-stock">Out of Stock</span>' : (product.stock < 5 && product.stock > 0 ? `<span class="stock-badge low-stock">Only ${product.stock} Left!</span>` : '')}
        `;
        container.appendChild(productElement);
    });

    // Attach event listeners for Add to Cart buttons
    document.querySelectorAll('.product-card button').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.productId);
            addItemToCart(id);
        });
    });
}


// --- 6. INITIALIZATION ---

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderFeaturedProducts();
});