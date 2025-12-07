// Import necessary functions from other files
// NOTE: In a standard HTML setup using script tags, these functions
// (fetchProduct, addToCart, updateCartCountUI, showStatusModal, etc.) 
// are assumed to be globally available since they were defined in 
// js/products.js, js/cart-storage.js, and js/utils.js.

document.addEventListener('DOMContentLoaded', () => {
    // DOM Element references
    const container = document.getElementById('product-details-container');
    const loadingState = document.getElementById('loading-state');
    const nameEl = document.getElementById('detail-name');
    const skuEl = document.getElementById('detail-sku');
    const imageEl = document.getElementById('detail-image');
    const priceEl = document.getElementById('detail-price');
    const stockBadgeEl = document.getElementById('detail-stock-badge');
    const descriptionEl = document.getElementById('detail-description');
    const specsEl = document.getElementById('detail-specifications');
    const qtyInput = document.getElementById('detail-quantity-input');
    const qtyMinusBtn = document.getElementById('qty-minus');
    const qtyPlusBtn = document.getElementById('qty-plus');
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    const stockLimitMessage = document.getElementById('stock-limit-message');

    let currentProduct = null;
    let maxStock = 100; // Default max stock if not specified

    // --- Utility Functions ---

    /**
     * Extracts the product ID from the URL query parameters.
     * @returns {string | null} The product ID or null if not found.
     */
    function getProductIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('id');
    }

    /**
     * Renders the stock badge based on the stock quantity.
     * @param {number} stock
     * @param {HTMLElement} badgeElement
     * @param {HTMLElement} buttonElement
     */
    function renderStockStatus(stock, badgeElement, buttonElement) {
        let statusText = '';
        let statusClass = '';
        let isDisabled = false;

        if (stock <= 0) {
            statusText = 'Out of Stock';
            statusClass = 'out-of-stock';
            isDisabled = true;
        } else if (stock <= 5) {
            statusText = `Low Stock (${stock} left)`;
            statusClass = 'low-stock';
        } else {
            statusText = 'In Stock';
            statusClass = 'in-stock';
        }

        badgeElement.textContent = statusText;
        badgeElement.className = `stock-badge ${statusClass}`;
        buttonElement.disabled = isDisabled;
    }

    /**
     * Updates the quantity input and button states based on stock and current value.
     * This function checks against the total remaining stock (max stock minus what's already in the cart).
     */
    function updateQuantityControls() {
        if (!currentProduct) return;

        let currentQty = parseInt(qtyInput.value, 10);
        const cartQty = getProductQuantityInCart(currentProduct.id);
        const remainingStock = maxStock - cartQty;

        // 1. Ensure current quantity is valid
        if (currentQty < 1) {
            currentQty = 1;
            qtyInput.value = 1;
        }

        // 2. Adjust current quantity if it exceeds remaining stock
        if (currentQty > remainingStock) {
            currentQty = remainingStock > 0 ? remainingStock : 1;
            qtyInput.value = currentQty;
        }
        
        // 3. Handle Out of Stock scenario
        if (currentProduct.stock <= 0) {
             qtyPlusBtn.disabled = true;
             qtyInput.value = 0; // Show 0 if completely out of stock
             addToCartBtn.disabled = true;
             stockLimitMessage.textContent = 'This item is out of stock.';
             stockLimitMessage.classList.remove('hidden');
             return;
        } else {
            // Re-enable in case it was disabled previously
            addToCartBtn.disabled = false;
            stockLimitMessage.classList.add('hidden');
        }


        // 4. Update Plus Button state (Check if max limit reached)
        if (remainingStock <= 0) {
            qtyPlusBtn.disabled = true;
            stockLimitMessage.textContent = `You currently have the maximum available stock (${maxStock}) in your cart.`;
            stockLimitMessage.classList.remove('hidden');
            addToCartBtn.disabled = true; // Cannot add more
        } else if (currentQty >= remainingStock) {
            qtyPlusBtn.disabled = true;
            stockLimitMessage.textContent = `You can only add ${remainingStock} more item(s).`;
            stockLimitMessage.classList.remove('hidden');
        } else {
            qtyPlusBtn.disabled = false;
            stockLimitMessage.classList.add('hidden');
        }
        
        // 5. Update Minus Button state (Disable if quantity is 1)
        qtyMinusBtn.disabled = currentQty <= 1;

        // 6. Ensure Add to Cart button is enabled if quantity > 0 and stock > 0
        if (currentQty > 0 && currentProduct.stock > 0 && remainingStock > 0) {
            addToCartBtn.disabled = false;
        } else {
            addToCartBtn.disabled = true;
        }
    }


    /**
     * Renders the product data onto the details page.
     * @param {object} product - The product object.
     */
    function renderProductDetails(product) {
        currentProduct = product;
        maxStock = product.stock;

        nameEl.textContent = product.name;
        skuEl.textContent = `SKU: ${product.sku || 'N/A'}`;
        priceEl.textContent = `UGX ${product.price.toLocaleString()}`;
        descriptionEl.textContent = product.description;
        
        imageEl.src = product.image || `https://placehold.co/800x600/2563EB/FFFFFF?text=${encodeURIComponent(product.name)}`;
        imageEl.alt = product.name;

        // Render stock status
        renderStockStatus(product.stock, stockBadgeEl, addToCartBtn);

        // Render specifications
        specsEl.innerHTML = '';
        if (product.specs && Object.keys(product.specs).length > 0) {
            Object.entries(product.specs).forEach(([key, value]) => {
                const li = document.createElement('li');
                li.innerHTML = `<span class="font-semibold">${key}:</span> ${value}`;
                specsEl.appendChild(li);
            });
        } else {
            specsEl.innerHTML = '<li class="text-gray-400">No specific details provided.</li>';
        }

        // Initialize quantity control based on stock and cart content
        qtyInput.value = 1;
        updateQuantityControls(); 
    }

    /**
     * Initializes the page by fetching product data.
     */
    async function initDetailsPage() {
        container.style.display = 'none';
        loadingState.style.display = 'block';
        
        // Ensure the global cart count is updated immediately
        if (typeof updateCartCountUI === 'function') {
             updateCartCountUI(); 
        }

        const productId = getProductIdFromUrl();

        if (!productId) {
            loadingState.innerHTML = '<p class="text-xl text-red-600">Error: Product ID not found in URL.</p>';
            return;
        }

        try {
            // fetchProduct is assumed to be globally available from js/products.js
            const product = await fetchProduct(productId); 
            
            if (product) {
                renderProductDetails(product);
                container.style.display = 'flex'; // Show content
            } else {
                loadingState.innerHTML = '<p class="text-xl text-red-600">Error: Product not found.</p>';
            }
        } catch (error) {
            console.error('Error fetching product details:', error);
            loadingState.innerHTML = '<p class="text-xl text-red-600">Failed to load product details due to an error. Check console for details.</p>';
        } finally {
            loadingState.style.display = 'none';
        }
    }
    
    // --- Event Listeners ---

    // Quantity Minus button
    qtyMinusBtn.addEventListener('click', () => {
        let currentQty = parseInt(qtyInput.value, 10);
        if (currentQty > 1) {
            qtyInput.value = currentQty - 1;
            updateQuantityControls();
        }
    });

    // Quantity Plus button
    qtyPlusBtn.addEventListener('click', () => {
        let currentQty = parseInt(qtyInput.value, 10);
        if (currentProduct) {
            const cartQty = getProductQuantityInCart(currentProduct.id);
            const remainingStock = maxStock - cartQty;

            if (currentQty < remainingStock) {
                qtyInput.value = currentQty + 1;
            } else if (remainingStock === 0) {
                // If max stock is already in cart, show modal
                showStatusModal('Stock Limit Reached', `You already have the maximum available stock of ${maxStock} in your cart.`, 'error');
                return;
            }
        }
        updateQuantityControls();
    });

    // Add to Cart Button
    addToCartBtn.addEventListener('click', () => {
        if (!currentProduct || addToCartBtn.disabled) return;

        const quantityToAdd = parseInt(qtyInput.value, 10);
        
        // Check if addToCart function exists before calling
        if (typeof addToCart !== 'function') {
            console.error('addToCart function is missing. Check if js/cart-storage.js is loaded.');
            return;
        }
        
        const result = addToCart(currentProduct, quantityToAdd);

        if (result.success) {
            showStatusModal('Item Added', `${currentProduct.name} (${quantityToAdd} pcs) has been added to your cart.`, 'success');
            // Update UI elements
            if (typeof updateCartCountUI === 'function') updateCartCountUI(); 
            updateQuantityControls(); // Recalculate max stock after adding items
        } else {
            // Show failure message from cart-storage
            showStatusModal('Stock Limit Reached', result.message, 'error');
        }
    });

    // Initialize everything
    initDetailsPage();
});