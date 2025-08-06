// User Management
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let userResources = JSON.parse(localStorage.getItem('userResources')) || {};

// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}));

// Smooth scrolling for navigation links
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

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
});

// Modal Management
const modals = {
    register: document.getElementById('registerModal'),
    login: document.getElementById('loginModal'),
    dashboard: document.getElementById('dashboardModal')
};

const closeButtons = document.querySelectorAll('.close');
const registerBtn = document.getElementById('registerBtn');
const loginBtn = document.getElementById('loginBtn');
const uploadRegisterBtn = document.getElementById('uploadRegisterBtn');

// Open/Close Modal Functions
function openModal(modalName) {
    modals[modalName].style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal(modalName) {
    modals[modalName].style.display = 'none';
    document.body.style.overflow = 'auto';
}

function closeAllModals() {
    Object.values(modals).forEach(modal => {
        if (modal) modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

// Modal Event Listeners
registerBtn.addEventListener('click', () => openModal('register'));
loginBtn.addEventListener('click', () => openModal('login'));
uploadRegisterBtn.addEventListener('click', () => openModal('register'));

closeButtons.forEach(button => {
    button.addEventListener('click', () => {
        closeAllModals();
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    Object.values(modals).forEach(modal => {
        if (e.target === modal) {
            closeAllModals();
        }
    });
});

// Switch between login and register
document.getElementById('switchToLogin').addEventListener('click', (e) => {
    e.preventDefault();
    closeModal('register');
    openModal('login');
});

document.getElementById('switchToRegister').addEventListener('click', (e) => {
    e.preventDefault();
    closeModal('login');
    openModal('register');
});

// Registration Form
document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Check if user already exists
    if (users.find(user => user.email === email)) {
        showNotification('User with this email already exists', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password: btoa(password), // Simple encoding (not secure for production)
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Account created successfully!', 'success');
    closeModal('register');
    this.reset();
    
    // Auto login
    currentUser = newUser;
    updateUIForLoggedInUser();
});

// Login Form
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Validation
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Find user
    const user = users.find(u => u.email === email && u.password === btoa(password));
    
    if (!user) {
        showNotification('Invalid email or password', 'error');
        return;
    }
    
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    showNotification('Login successful!', 'success');
    closeModal('login');
    this.reset();
    
    updateUIForLoggedInUser();
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUIForLoggedOutUser();
    closeModal('dashboard');
    showNotification('Logged out successfully', 'info');
});

// Dashboard Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');
        
        // Remove active class from all buttons and contents
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to clicked button and corresponding content
        button.classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Load content based on tab
        if (tabName === 'resources') {
            loadUserResources();
        } else if (tabName === 'profile') {
            loadUserProfile();
        }
    });
});

// Upload Form
document.getElementById('uploadForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const title = formData.get('title');
    const description = formData.get('description');
    const category = formData.get('category');
    const file = formData.get('file');
    
    if (!title || !description || !category || !file) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        showNotification('File size must be less than 10MB', 'error');
        return;
    }
    
    // Create resource object
    const resource = {
        id: Date.now().toString(),
        title,
        description,
        category,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        userId: currentUser.id
    };
    
    // Store in localStorage (in a real app, this would go to a server)
    if (!userResources[currentUser.id]) {
        userResources[currentUser.id] = [];
    }
    userResources[currentUser.id].push(resource);
    localStorage.setItem('userResources', JSON.stringify(userResources));
    
    showNotification('Content uploaded successfully!', 'success');
    this.reset();
    
    // Refresh resources list if on resources tab
    if (document.querySelector('#resources-tab').classList.contains('active')) {
        loadUserResources();
    }
});

// Profile Form
document.getElementById('profileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const name = formData.get('name');
    const email = formData.get('email');
    const bio = formData.get('bio');
    
    if (!name || !email) {
        showNotification('Please fill in required fields', 'error');
        return;
    }
    
    // Update user data
    currentUser.name = name;
    currentUser.email = email;
    currentUser.bio = bio;
    
    // Update in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    showNotification('Profile updated successfully!', 'success');
});

// Load user resources
function loadUserResources() {
    const resourcesList = document.getElementById('resourcesList');
    const userResourcesList = userResources[currentUser.id] || [];
    
    if (userResourcesList.length === 0) {
        resourcesList.innerHTML = '<p style="text-align: center; color: #6b7280;">No resources uploaded yet.</p>';
        return;
    }
    
    resourcesList.innerHTML = userResourcesList.map(resource => `
        <div class="resource-item">
            <h4>${resource.title}</h4>
            <p>${resource.description}</p>
            <div class="resource-meta">
                <span>Category: ${resource.category}</span>
                <span>File: ${resource.fileName}</span>
                <span>Uploaded: ${new Date(resource.uploadedAt).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
}

// Load user profile
function loadUserProfile() {
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    document.getElementById('profileBio').value = currentUser.bio || '';
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
    // Update navigation
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    
    loginBtn.textContent = 'Dashboard';
    loginBtn.href = '#';
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('dashboard');
        document.getElementById('userName').textContent = currentUser.name;
        loadUserProfile();
    });
    
    registerBtn.style.display = 'none';
    
    // Update upload section
    const uploadCta = document.querySelector('.upload-cta');
    uploadCta.innerHTML = `
        <h3>Welcome back, ${currentUser.name}!</h3>
        <p>Ready to upload more content?</p>
        <button class="btn btn-primary" onclick="openModal('dashboard')">Go to Dashboard</button>
    `;
}

// Update UI for logged out user
function updateUIForLoggedOutUser() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    
    loginBtn.textContent = 'Login';
    registerBtn.style.display = 'inline-block';
    
    // Reset upload section
    const uploadCta = document.querySelector('.upload-cta');
    uploadCta.innerHTML = `
        <h3>Ready to Start?</h3>
        <p>Create an account to upload and share your content</p>
        <button class="btn btn-primary" id="uploadRegisterBtn">Get Started</button>
    `;
    
    // Re-add event listener
    document.getElementById('uploadRegisterBtn').addEventListener('click', () => openModal('register'));
}

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
});

// Contact form handling
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(this);
        const name = formData.get('name');
        const email = formData.get('email');
        const subject = formData.get('subject');
        const message = formData.get('message');
        
        // Simple validation
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all fields', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // Simulate form submission
        showNotification('Thank you for your message! We\'ll get back to you soon.', 'success');
        this.reset();
    });
}

// Email validation function
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        }
        
        .notification-close:hover {
            opacity: 0.8;
        }
    `;
    document.head.appendChild(style);
    
    // Add to page
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.service-card, .member, .stat');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Add loading animation to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        if (this.type === 'submit') return; // Don't animate form submit buttons
        
        // Add loading state
        const originalText = this.textContent;
        this.textContent = 'Loading...';
        this.disabled = true;
        
        // Simulate loading
        setTimeout(() => {
            this.textContent = originalText;
            this.disabled = false;
        }, 1000);
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        const rate = scrolled * -0.5;
        hero.style.transform = `translateY(${rate}px)`;
    }
});

// Add hover effects to profile cards
document.querySelectorAll('.profile-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-15px) scale(1.05)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Counter animation for stats
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start) + '+';
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target + '+';
        }
    }
    
    updateCounter();
}

// Trigger counter animation when stats come into view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumber = entry.target.querySelector('h3');
            const text = statNumber.textContent;
            const number = parseInt(text.replace(/\D/g, ''));
            
            if (number && !entry.target.classList.contains('animated')) {
                entry.target.classList.add('animated');
                animateCounter(statNumber, number);
            }
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat').forEach(stat => {
    statsObserver.observe(stat);
});

// Add typing effect to hero title
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Initialize typing effect when page loads
document.addEventListener('DOMContentLoaded', () => {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        typeWriter(heroTitle, originalText, 50);
    }
});

// Add scroll progress indicator
const progressBar = document.createElement('div');
progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0%;
    height: 3px;
    background: linear-gradient(90deg, #2563eb, #667eea);
    z-index: 10001;
    transition: width 0.1s ease;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (scrollTop / scrollHeight) * 100;
    progressBar.style.width = scrollPercent + '%';
}); 