/**
 * js/products.js
 * * Defines the main product data and provides functions to fetch products
 * from this dataset. All IDs are strings to match URL parameters.
 * * NOTE: These functions are designed to be globally available in the HTML context.
 */

const PRODUCTS_DATA = [
    {
        id: '1',
        sku: 'WAT-001',
        name: 'The Chronos Smartwatch',
        category: 'Electronics',
        price: 350000,
        stock: 12,
        image: 'https://placehold.co/800x600/10B981/FFFFFF?text=Smartwatch',
        description: 'A premium fitness and lifestyle tracker with a vibrant display and 7-day battery life. Monitor heart rate, sleep, and track your workouts seamlessly.',
        specs: {
            Color: 'Midnight Black',
            Material: 'Aluminum Alloy',
            Connectivity: 'Bluetooth 5.0',
            Waterproof: 'Yes (IP68)',
            Battery: '300 mAh'
        }
    },
    {
        id: '2',
        sku: 'ACC-002',
        name: 'Classic Leather Wallet',
        category: 'Accessories',
        price: 85000,
        stock: 5, // Low stock example
        image: 'https://placehold.co/800x600/EF4444/FFFFFF?text=Leather+Wallet',
        description: 'Handcrafted genuine leather wallet with RFID protection. Features multiple card slots and a dedicated cash pocket. Perfect blend of style and function.',
        specs: {
            Material: 'Cowhide Leather',
            Slots: '8 Card Slots, 1 ID Window',
            Features: 'RFID Blocking',
            Dimensions: '11cm x 9cm'
        }
    },
    {
        id: '3',
        sku: 'HMG-003',
        name: 'Aroma Diffuser Pro',
        category: 'Home Goods',
        price: 120000,
        stock: 0, // Out of stock example
        image: 'https://placehold.co/800x600/2563EB/FFFFFF?text=Diffuser',
        description: 'Ultrasonic essential oil diffuser that humidifies the air and creates a relaxing atmosphere. Features customizable LED lighting and auto shut-off.',
        specs: {
            Capacity: '500ml',
            RunTime: 'Up to 10 hours',
            Lighting: '7 LED Colors',
            NoiseLevel: 'Quiet (<35dB)'
        }
    },
    {
        id: '4',
        sku: 'ACC-004',
        name: 'Wireless Bluetooth Earbuds',
        category: 'Accessories',
        price: 180000,
        stock: 25,
        image: 'https://placehold.co/800x600/F59E0B/FFFFFF?text=Earbuds',
        description: 'High-quality sound with passive noise cancellation. Ergonomic fit for comfortable long wear. Comes with a portable charging case.',
        specs: {
            BatteryLife: '6 hours (24 with case)',
            Features: 'Touch Control',
            Waterproof: 'IPX5',
            Fit: 'In-Ear'
        }
    },
    {
        id: '5',
        sku: 'HMG-005',
        name: 'Ergonomic Office Chair',
        category: 'Home Goods',
        price: 750000,
        stock: 8,
        image: 'https://placehold.co/800x600/8B5CF6/FFFFFF?text=Office+Chair',
        description: 'Fully adjustable chair providing optimal lumbar support. High-density foam seating ensures comfort during long work sessions.',
        specs: {
            Material: 'Mesh and Metal',
            Adjustments: 'Height, Tilt, Armrests',
            WeightCapacity: '150kg',
            Assembly: 'Required'
        }
    },
];

/**
 * Returns a list of all products.
 * @returns {Array<object>}
 */
function fetchAllProducts() {
    return PRODUCTS_DATA;
}

/**
 * Finds a single product by its ID.
 * @param {string} id - The unique ID of the product.
 * @returns {object | undefined} The product object or undefined if not found.
 */
function fetchProduct(id) {
    // The ID from the URL is a string, so we ensure comparison is robust.
    return PRODUCTS_DATA.find(product => product.id === id);
}

// Expose functions globally for use in other script files
window.fetchAllProducts = fetchAllProducts;
window.fetchProduct = fetchProduct;