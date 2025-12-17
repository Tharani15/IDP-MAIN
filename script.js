// Global variables
let currentUser = null;
let cart = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Gastro Pulse loaded!');
    initializeApp();
});

// Initialize application
function initializeApp() {
    loadUserData();
    loadCartData();
    updateUI();
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    // Hamburger menu
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Logout functionality
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// User authentication functions
function loadUserData() {
    const userData = localStorage.getItem('gastropulse_user');
    if (userData) {
        currentUser = JSON.parse(userData);
    }
}

function saveUserData() {
    if (currentUser) {
        localStorage.setItem('gastropulse_user', JSON.stringify(currentUser));
    }
}

function login(email, password) {
    // Simulate login - in real app, this would be an API call
    const users = JSON.parse(localStorage.getItem('gastropulse_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = { ...user };
        delete currentUser.password; // Don't store password in current session
        saveUserData();
        return true;
    }
    return false;
}

function signup(userData) {
    // Simulate signup - in real app, this would be an API call
    const users = JSON.parse(localStorage.getItem('gastropulse_users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
        return false;
    }
    
    // Add new user
    const newUser = {
        id: Date.now(),
        ...userData,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('gastropulse_users', JSON.stringify(users));
    
    // Auto login after signup
    currentUser = { ...newUser };
    delete currentUser.password;
    saveUserData();
    
    return true;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('gastropulse_user');
    updateUI();
    showAlert('Logged out successfully!', 'success');
    
    // Redirect to home if not already there
    if (window.location.pathname !== '/index.html' && window.location.pathname !== '/') {
        window.location.href = 'index.html';
    }
}

// Cart functions
function loadCartData() {
    const cartData = localStorage.getItem('gastropulse_cart');
    if (cartData) {
        cart = JSON.parse(cartData);
    }
}

function saveCartData() {
    localStorage.setItem('gastropulse_cart', JSON.stringify(cart));
}

function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    
    saveCartData();
    updateCartUI();
    showAlert('Item added to cart!', 'success');
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCartData();
    updateCartUI();
}

function updateQuantity(itemId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    const item = cart.find(cartItem => cartItem.id === itemId);
    if (item) {
        item.quantity = newQuantity;
        saveCartData();
        updateCartUI();
    }
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemCount() {
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// UI update functions
function updateUI() {
    updateAuthUI();
    updateCartUI();
}

function updateAuthUI() {
    const loginLink = document.getElementById('loginLink');
    const signupLink = document.getElementById('signupLink');
    const logoutLink = document.getElementById('logoutLink');
    const userInfo = document.getElementById('userInfo');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        // User is logged in
        if (loginLink) loginLink.style.display = 'none';
        if (signupLink) signupLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'inline-block';
        if (userInfo) userInfo.style.display = 'inline-block';
        if (userName) userName.textContent = `Hello, ${currentUser.name}`;
    } else {
        // User is not logged in
        if (loginLink) loginLink.style.display = 'inline-block';
        if (signupLink) signupLink.style.display = 'inline-block';
        if (logoutLink) logoutLink.style.display = 'none';
        if (userInfo) userInfo.style.display = 'none';
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = getCartItemCount();
    }
}

// Utility functions
function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Add to page
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alert, container.firstChild);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 3000);
    }
}

function formatPrice(price) {
    return `₹${price.toFixed(2)}`;
}

function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Contact form handler
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = {
        name: formData.get('name') || e.target.querySelector('input[type="text"]').value,
        email: formData.get('email') || e.target.querySelector('input[type="email"]').value,
        message: formData.get('message') || e.target.querySelector('textarea').value,
        timestamp: new Date().toISOString()
    };
    
    // Simulate sending message
    console.log('Contact form submitted:', contactData);
    showAlert('Thank you for your message! We will get back to you soon.', 'success');
    e.target.reset();
}

// Sample data for different sections
const sampleData = {
    healthProblems: [
        { id: 1, name: 'Diabetes', description: 'Low sugar, high fiber meals' },
        { id: 2, name: 'Hypertension', description: 'Low sodium, heart-healthy options' },
        { id: 3, name: 'Weight Management', description: 'Calorie-controlled portions' },
        { id: 4, name: 'Digestive Issues', description: 'Easy to digest, probiotic-rich foods' },
        { id: 5, name: 'Heart Disease', description: 'Low cholesterol, omega-3 rich meals' }
    ],

    companies: [
        {
            id: 1,
            name: 'Healthy Bites Kitchen',
            rating: 4.8,
            deliveryTime: '30-45 mins',
            location: 'Mumbai Central'
        },
        {
            id: 2,
            name: 'Nutritious Delights',
            rating: 4.6,
            deliveryTime: '25-40 mins',
            location: 'Bandra West'
        },
        {
            id: 3,
            name: 'Wholesome Meals Co.',
            rating: 4.7,
            deliveryTime: '35-50 mins',
            location: 'Andheri East'
        },
        {
            id: 4,
            name: 'Fresh & Fit Foods',
            rating: 4.9,
            deliveryTime: '20-35 mins',
            location: 'Powai'
        },
        {
            id: 5,
            name: 'Home Style Cooking',
            rating: 4.5,
            deliveryTime: '40-55 mins',
            location: 'Thane'
        }
    ],

    foodItems: {
        breakfast: {
            veg: [
                { id: 'b1', name: 'Idli Sambar', price: 80, description: 'Steamed rice cakes with lentil curry', image: 'images/idly.jpg' },
                { id: 'b2', name: 'Poha', price: 60, description: 'Flattened rice with vegetables and spices', image: 'images/poha.jpg' },
                { id: 'b3', name: 'Upma', price: 70, description: 'Semolina cooked with vegetables', image: 'images/upma.jpg' },
                { id: 'b4', name: 'Masala Dosa', price: 120, description: 'Crispy crepe with spiced potato filling', image: 'images/dosa.jpg' },
                { id: 'b5', name: 'Paratha with Curd', price: 90, description: 'Stuffed flatbread with yogurt', image: 'images/paratha.jpg' }
            ],
            nonveg: [
                { id: 'bn1', name: 'Egg Curry with Rice', price: 140, description: 'Spiced egg curry with steamed rice', image: 'images/egg_curry.jpg' },
                { id: 'bn2', name: 'Chicken Sandwich', price: 160, description: 'Grilled chicken sandwich with vegetables', image: 'images/chicken_sandwich.jpg' },
                { id: 'bn3', name: 'Fish Fry with Bread', price: 180, description: 'Crispy fried fish with bread slices', image: 'images/fish_fry.jpg' },
                { id: 'bn4', name: 'Mutton Keema Pav', price: 200, description: 'Spiced minced mutton with bread rolls', image: 'images/keema_pav.jpg' }
            ]
        },
        lunch: {
            veg: [
                { id: 'l1', name: 'Dal Rice Combo', price: 150, description: 'Lentil curry with rice and vegetables', image: 'images/dal_rice.jpg' },
                { id: 'l2', name: 'Rajma Chawal', price: 160, description: 'Kidney bean curry with rice', image: 'images/rajma.jpg' },
                { id: 'l3', name: 'Chole Bhature', price: 140, description: 'Spiced chickpeas with fried bread', image: 'images/chole_bhature.jpg' },
                { id: 'l4', name: 'Paneer Butter Masala', price: 220, description: 'Cottage cheese in rich tomato gravy', image: 'images/paneer_butter.jpg' },
                { id: 'l5', name: 'Veg Thali', price: 180, description: 'Complete meal with variety of dishes', image: 'images/veg_thali.jpg' }
            ],
            nonveg: [
                { id: 'ln1', name: 'Chicken Biryani', price: 280, description: 'Fragrant rice with spiced chicken', image: 'images/chicken_biryani.jpg' },
                { id: 'ln2', name: 'Mutton Curry with Rice', price: 320, description: 'Tender mutton in spicy gravy', image: 'images/mutton_curry.jpg' },
                { id: 'ln3', name: 'Fish Curry Meal', price: 250, description: 'Fish curry with rice and vegetables', image: 'images/fish_curry.jpg' },
                { id: 'ln4', name: 'Chicken Thali', price: 300, description: 'Complete non-veg meal platter', image: 'images/chicken_thali.jpg' }
            ]
        },
        dinner: {
            veg: [
                { id: 'd1', name: 'Palak Paneer with Roti', price: 200, description: 'Spinach curry with cottage cheese', image: 'images/palak_paneer.jpg' },
                { id: 'd2', name: 'Mixed Veg Curry', price: 170, description: 'Assorted vegetables in curry', image: 'images/mixed_veg.jpg' },
                { id: 'd3', name: 'Aloo Gobi with Rice', price: 150, description: 'Potato cauliflower curry', image: 'images/aloo_gobi.jpg' },
                { id: 'd4', name: 'Veg Pulao', price: 140, description: 'Fragrant rice with mixed vegetables', image: 'images/veg_pulao.jpg' }
            ],
            nonveg: [
                { id: 'dn1', name: 'Butter Chicken', price: 280, description: 'Creamy tomato-based chicken curry', image: 'images/butter_chicken.jpg' },
                { id: 'dn2', name: 'Lamb Rogan Josh', price: 350, description: 'Aromatic lamb curry from Kashmir', image: 'images/rogan_josh.jpg' },
                { id: 'dn3', name: 'Prawn Curry', price: 300, description: 'Spicy coastal-style prawn curry', image: 'images/prawn_curry.jpg' }
            ]
        },
        dessert: [
            { id: 'ds1', name: 'Gulab Jamun', price: 80, description: 'Sweet milk dumplings in syrup', image: 'images/gulab_jamun.jpg' },
            { id: 'ds2', name: 'Ras Malai', price: 100, description: 'Cottage cheese dumplings in milk', image: 'images/ras_malai.jpg' },
            { id: 'ds3', name: 'Kheer', price: 90, description: 'Rice pudding with nuts and cardamom', image: 'images/kheer.jpg' },
            { id: 'ds4', name: 'Ice Cream', price: 120, description: 'Assorted flavors of ice cream', image: 'images/ice_cream.jpg' }
        ],
        juice: [
            { id: 'j1', name: 'Fresh Orange Juice', price: 60, description: 'Freshly squeezed orange juice', image: 'images/orange_juice.jpg' },
            { id: 'j2', name: 'Mango Shake', price: 80, description: 'Thick mango milkshake', image: 'images/mango_shake.jpg' },
            { id: 'j3', name: 'Mixed Fruit Juice', price: 90, description: 'Blend of seasonal fruits', image: 'images/mixed_fruit_juice.jpg' },
            { id: 'j4', name: 'Watermelon Juice', price: 50, description: 'Fresh watermelon juice', image: 'images/watermelon_juice.jpg' }
        ],
        soup: [
            { id: 's1', name: 'Tomato Soup', price: 70, description: 'Classic tomato soup with herbs', image: 'images/tomato_soup.jpg' },
            { id: 's2', name: 'Sweet Corn Soup', price: 80, description: 'Creamy corn soup with vegetables', image: 'images/sweet_corn_soup.jpg' },
            { id: 's3', name: 'Hot & Sour Soup', price: 90, description: 'Spicy and tangy soup', image: 'images/hot_sour_soup.jpg' },
            { id: 's4', name: 'Chicken Soup', price: 120, description: 'Hearty chicken soup with vegetables', image: 'images/chicken_soup.jpg' }
        ]
    }
};


// Export functions for use in other pages
window.GastroPulse = {
    login,
    signup,
    logout,
    addToCart,
    removeFromCart,
    updateQuantity,
    getCartTotal,
    getCartItemCount,
    formatPrice,
    showAlert,
    generateId,
    sampleData,
    currentUser: () => currentUser,
    cart: () => cart
};