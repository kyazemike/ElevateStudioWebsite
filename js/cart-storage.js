// js/cart-storage.js
// Purpose: To initialize and display the correct item count in the
// site's main navigation header across all pages (Home, About, Contact, Shop, etc.).
// This script is lightweight and only handles the display in the header,
// using the 'elevateCart' localStorage key for consistency.

document.addEventListener('DOMContentLoaded', () => {
    
    // Function to get the current cart state from localStorage
    function getCart() {
        // IMPORTANT: Using the 'elevateCart' key to match the main cart.js file
        const cartString = localStorage.getItem('elevateCart') || '[]';
        try {
            // Attempt to parse the JSON string back into an array
            return JSON.parse(cartString);
        } catch (e) {
            console.error("Error parsing cart data from localStorage:", e);
            // Return an empty array if parsing fails
            return [];
        }
    }

    // Function to update the cart count display
    function updateCartCount() {
        const cart = getCart();
        
        // Calculate the total number of items in the cart (sum of quantities)
        // This is done by iterating over all items in the cart array
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

        // Find the cart count span in the navigation bar (ID 'cart-count')
        const cartCountElement = document.getElementById('cart-count');

        if (cartCountElement) {
            // Set the number (e.g., updates 'Cart (0)' to 'Cart (3)')
            cartCountElement.textContent = totalItems;
        } else {
            console.warn("Cart count element with ID 'cart-count' not found.");
        }
    }

    // Initialize the cart count on page load
    updateCartCount();
});

