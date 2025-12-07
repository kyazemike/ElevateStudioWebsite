/**
 * js/utils.js
 * Contains general utility functions used across the application for UI updates,
 * formatting, and modal management.
 * NOTE: All functions are exposed globally for use in other scripts.
 */

// --- Formatting and UI Helpers ---

/**
 * Formats a number as Ugandan Shillings (UGX).
 * @param {number} amount
 * @returns {string} Formatted currency string.
 */
function formatCurrency(amount) {
    if (typeof amount !== 'number') return 'UGX 0';
    return `UGX ${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Updates the shopping cart count displayed in the navigation header.
 * Assumes the existence of a global getCart() function from cart-storage.js.
 */
function updateCartCountUI() {
    const cartCountEl = document.getElementById('cart-count');
    if (!cartCountEl) return;

    // getCart is assumed to be globally available from js/cart-storage.js
    const cart = typeof getCart === 'function' ? getCart() : {};
    let totalItems = 0;
    
    // Calculate the total quantity of all items in the cart
    Object.values(cart).forEach(item => {
        totalItems += item.quantity;
    });

    cartCountEl.textContent = totalItems;
}

// --- Modal Management ---

// Get modal elements once
const modal = document.getElementById('status-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalIcon = modal ? modal.querySelector('.modal-icon') : null;
const modalContinueBtn = document.getElementById('modal-continue-btn');

if (modal) {
    // Event listeners to close the modal
    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.style.display = 'none';
    });
    modalContinueBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}


/**
 * Shows the generic status modal with a message and context.
 * @param {string} title - The title of the alert (e.g., "Success").
 * @param {string} message - The main message to display.
 * @param {'success'|'error'|'info'} type - Controls icon color and context.
 */
function showStatusModal(title, message, type = 'info') {
    if (!modal) {
        // Fallback for environments where the modal HTML might be missing
        console.warn(`Modal UI not found: ${title} - ${message}`);
        return;
    }

    modalTitle.textContent = title;
    modalMessage.textContent = message;

    // Reset and apply icon colors
    if (modalIcon) {
        modalIcon.classList.remove('text-green-500', 'text-red-500', 'text-blue-500');
        if (type === 'success') {
            modalIcon.classList.add('text-green-500');
            modalIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>`; // Check circle
        } else if (type === 'error') {
            modalIcon.classList.add('text-red-500');
            modalIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.375L3 18.75m18-3.375L21 18.75m-4.5-5.25v.25M7.5 13.5v.25M12 21a9 9 0 110-18 9 9 0 010 18z"/>`; // Alert circle
        } else { // info
            modalIcon.classList.add('text-blue-500');
            modalIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041.041m.488-9.049a1.125 1.125 0 011.096.792l.006.012a4.99 4.99 0 015.495 1.954l.006.012a1.125 1.125 0 01.996.96l.004.02v.025c.002.324.032.65.09.96.06.31.144.61.252.884l.008.019c.112.274.248.532.404.772l.01.015a1.125 1.125 0 01.3.945l-.01.037a4.99 4.99 0 01-1.63 3.535l-.007.007a1.125 1.125 0 01-.223 1.107l-.004.004c-.114.113-.23.224-.345.336l-.006.007a1.125 1.125 0 01-.737 1.815l-.004.004a4.99 4.99 0 01-5.748 0 1.125 1.125 0 01-.737-1.815l-.006-.007c-.115-.112-.231-.223-.345-.336l-.004-.004a1.125 1.125 0 01-.223-1.107l-.007-.007a4.99 4.99 0 01-1.63-3.535l-.01-.037a1.125 1.125 0 01.3-.945l.01-.015c.156-.24.292-.498.404-.772l.008-.019c.108-.274.192-.574.252-.884.058-.31.088-.636.09-.96l.004-.02v-.025a1.125 1.125 0 01.996-.96l.006-.012a4.99 4.99 0 015.495-1.954l.006-.012a1.125 1.125 0 011.096-.792zM12 14.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z"/>`; // Default icon
        }
    }

    modal.style.display = 'flex';
}


// Expose functions globally for use in other script files
window.formatCurrency = formatCurrency;
window.updateCartCountUI = updateCartCountUI;
window.showStatusModal = showStatusModal;