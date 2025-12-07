// --- 1. PRODUCT DATA (MINIMAL FOR STOCK CHECK) ---
// We need this subset of data to validate stock levels
const PRODUCTS = [
    { id: 1, name: "Premium Wireless Earbuds", price: 50000, stock: 5 },
    { id: 2, name: "Classic Leather Watch (Brown)", price: 85000, stock: 1 },
    { id: 3, name: "Ergonomic Office Chair", price: 250000, stock: 0 },
    { id: 4, name: "Portable Power Bank 20000mAh", price: 65000, stock: 12 },
    { id: 5, name: "Stainless Steel Water Bottle", price: 25000, stock: 3 },
    { id: 6, name: "Classic Leather Watch (Black)", price: 70000, stock: 10 }
];

// Your dedicated Uganda WhatsApp number for order placement
const WHATSAPP_NUMBER = "+256770632844"; 

// DOM Element references
const ITEMS_CONTAINER = document.getElementById('cart-items-container');
const SUBTOTAL_ELEMENT = document.getElementById('cart-subtotal');
const TOTAL_ELEMENT = document.getElementById('cart-total');
const SUMMARY_ELEMENT = document.getElementById('cart-summary');
const CHECKOUT_BUTTON = document.getElementById('whatsapp-checkout-btn');

// --- 2. UTILITY & MODAL FUNCTIONS ---

function formatPrice(price) {
    // Formats the price into Ugandan Shillings with commas
    return `UGX ${price.toLocaleString()}`;
}

function getCart() {
    const cartJSON = localStorage.getItem('elevateCart');
    return cartJSON ? JSON.parse(cartJSON) : [];
}

function saveCart(cart) {
    localStorage.setItem('elevateCart', JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

// --- MODAL MANAGEMENT FUNCTION (for Alerts/Errors) ---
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


// --- 3. CART MODIFIERS (Using ID for reliability and Stock Check) ---

function updateItemQuantity(id, quantity) {
    // Convert id to number
    id = parseInt(id);

    // Enforce minimum quantity of 1 (otherwise remove item)
    if (quantity < 1 || isNaN(quantity)) {
        removeItem(id);
        return; 
    }
    
    let cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === id);
    const productDetail = PRODUCTS.find(p => p.id === id);
    
    if (itemIndex > -1 && productDetail) {
        const currentStock = productDetail.stock;
        
        // --- STOCK CHECK FOR CART UPDATE ---
        if (quantity > currentStock) {
            // If new quantity exceeds stock, warn the user and revert the quantity display
            showStatusModal(
                "Stock Limit Reached", 
                `You cannot update the quantity of ${productDetail.name} to ${quantity}. Only ${currentStock} unit(s) are available.`, 
                true
            );
            
            // Set the value in the cart to the max stock
            quantity = currentStock; 

            // IMPORTANT: If we are reverting the quantity, we need to manually update the input value
            const quantityInput = document.querySelector(`.quantity-input[data-item-id="${id}"]`);
            if (quantityInput) {
                quantityInput.value = currentStock;
            }
        }
        // --- END STOCK CHECK ---

        cart[itemIndex].quantity = quantity;
        saveCart(cart);
        renderCart(); // Re-render to show updated totals
    } else if (quantity >= 1) {
         // Item not found, but cart might be stale. Re-render to fix.
         renderCart();
    }
}

function removeItem(id) {
    id = parseInt(id);
    let cart = getCart();
    
    // Filter out the item to be removed using ID
    cart = cart.filter(item => item.id !== id);
    
    saveCart(cart);
    renderCart(); // Re-render the cart
}


// --- 4. RENDER FUNCTIONS ---

function renderCart() {
    const cart = getCart();
    ITEMS_CONTAINER.innerHTML = ''; 

    if (cart.length === 0) {
        // Display empty cart message and hide summary
        ITEMS_CONTAINER.innerHTML = `
            <div class="text-center p-8 bg-white rounded-lg shadow-inner mt-8">
                <p class="text-2xl font-bold text-gray-800 mb-4">Your Cart is Empty</p>
                <p class="text-lg text-gray-600 mb-6">Looks like you haven't added anything to your cart yet.</p>
                <a href="shop.html" class="cta-button inline-block bg-blue-600 hover:bg-blue-700 transition duration-150">Start Shopping</a>
            </div>
        `;
        SUMMARY_ELEMENT.classList.add('cart-summary-hidden');
        updateCartCount();
        return;
    }
    
    // Show summary if cart is not empty
    SUMMARY_ELEMENT.classList.remove('cart-summary-hidden');

    let subtotal = 0;

    cart.forEach((item, index) => {
        const productDetail = PRODUCTS.find(p => p.id === item.id);
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        
        // Determine stock availability for display
        const stockInfo = productDetail 
            ? (productDetail.stock > 0 ? `<p class="text-xs text-green-600 mt-1">Stock: ${productDetail.stock}</p>` : `<p class="text-xs text-red-600 mt-1">Sold Out!</p>`)
            : `<p class="text-xs text-gray-400 mt-1">Stock N/A</p>`;

        itemElement.innerHTML = `
            <div class="item-details">
                <h4>${item.name}</h4>
                <p class="text-sm text-gray-500">${formatPrice(item.price)} each</p>
                ${stockInfo}
            </div>
            <div class="item-quantity-control">
                <input 
                    type="number" 
                    value="${item.quantity}" 
                    min="1" 
                    max="${productDetail ? productDetail.stock : ''}" 
                    class="quantity-input" 
                    data-item-id="${item.id}"
                >
                <p class="text-lg font-semibold w-1/4 text-right">${formatPrice(itemTotal)}</p>
                <button class="remove-btn" data-item-id="${item.id}">
                    &times;
                </button>
            </div>
        `;
        ITEMS_CONTAINER.appendChild(itemElement);
    });

    // Update totals displayed in the summary
    SUBTOTAL_ELEMENT.textContent = formatPrice(subtotal);
    TOTAL_ELEMENT.textContent = formatPrice(subtotal); // Assuming no tax/shipping for now
    
    // Attach event listeners for dynamic updates
    attachCartListeners();
    updateCartCount(); // Update the header count
}


function attachCartListeners() {
    // 1. Quantity Change Listener: Updates quantity and re-renders cart on input change
    document.querySelectorAll('.quantity-input').forEach(input => {
        // Remove existing listener to prevent duplicates
        input.removeEventListener('change', handleQuantityChange); 
        input.addEventListener('change', handleQuantityChange);
    });

    // 2. Remove Button Listener: Removes item and re-renders cart on click
    document.querySelectorAll('.remove-btn').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', handleRemoveClick); 
        button.addEventListener('click', handleRemoveClick);
    });
    
    // 3. WhatsApp Checkout Listener 
    CHECKOUT_BUTTON.removeEventListener('click', generateWhatsAppLink);
    CHECKOUT_BUTTON.addEventListener('click', generateWhatsAppLink);
}

// Event handler for quantity input change
function handleQuantityChange(e) {
    const id = e.target.dataset.itemId; 
    const newQuantity = parseInt(e.target.value);
    updateItemQuantity(id, newQuantity);
}

// Event handler for remove button click
function handleRemoveClick(e) {
    const id = e.target.dataset.itemId; 
    removeItem(id);
}


// --- 5. WHATSAPP GENERATION ---

function generateWhatsAppLink() {
    const cart = getCart();
    if (cart.length === 0) {
        showStatusModal("Empty Cart", "Your cart is empty. Please add items before checking out.", true);
        return;
    }
    
    let subtotal = 0;
    let message = "Hello ELEVATE STUDIO! I would like to place an order for the following items:\n\n";

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        // Construct the item line for the WhatsApp message
        message += `${index + 1}. ${item.name} (x${item.quantity}) - ${formatPrice(itemTotal)}\n`;
    });
    
    const finalTotal = formatPrice(subtotal);

    message += "\n---\n";
    message += `TOTAL ORDER VALUE: ${finalTotal}\n`;
    message += "Payment Method: Cash On Delivery (COD)\n";
    message += "---\n";
    message += "Please confirm my order and arrange delivery. Thank you!";
    
    // Encode the message to be safely included in the URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    // Open the WhatsApp chat in a new tab
    window.open(whatsappURL, '_blank');
}


// --- 6. INITIALIZATION ---

document.addEventListener('DOMContentLoaded', () => {
    // Initial setup: render the cart contents and update the header count
    renderCart();
});