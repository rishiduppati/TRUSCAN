// 🔹 Firebase Configuration and Initialization
const firebaseConfig = {
    apiKey: "AIzaSyACaulr23E3EntEP6YeiVAr_ft_01dnnbA",
    authDomain: "truscan-8782c.firebaseapp.com",
    projectId: "truscan-8782c",
    storageBucket: "truscan-8782c.firebasestorage.app",
    messagingSenderId: "365922203247",
    appId: "1:365922203247:web:1b63dd800b85353befff9a",
    measurementId: "G-1XY17724QC"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log("Firebase initialized successfully");
} catch (error) {
    console.error("Firebase initialization error:", error);
}

const auth = firebase.auth();
const db = firebase.firestore();

// 🔹 DOM Elements
let particles = [];
let animationId;

// 🔹 Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

// 🔹 Authentication Functions
function showSignup() {
    document.getElementById("loginContainer").style.display = "none";
    document.getElementById("signupContainer").style.display = "block";
    clearErrors();
}

function showLogin() {
    document.getElementById("signupContainer").style.display = "none";
    document.getElementById("loginContainer").style.display = "block";
    clearErrors();
}

function clearErrors() {
    document.getElementById("loginError").textContent = "";
    document.getElementById("signupError").textContent = "";
}

// 🔹 Particle Background System
class Particle {
    constructor(x, y, size, speedX, speedY) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speedX = speedX;
        this.speedY = speedY;
        this.alpha = 0.7;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Bounce off edges
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        
        // Fade in/out effect
        this.alpha = 0.5 + Math.sin(Date.now() * 0.001 + this.x * 0.01) * 0.3;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = "rgba(0,230,230,0.7)";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    particles = [];
    const particleCount = Math.min(70, Math.floor(window.innerWidth * window.innerHeight / 20000));
    
    for (let i = 0; i < particleCount; i++) {
        const size = Math.random() * 3 + 1;
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const speedX = (Math.random() - 0.5) * 1.2;
        const speedY = (Math.random() - 0.5) * 1.2;
        particles.push(new Particle(x, y, size, speedX, speedY));
    }
    
    return { canvas, ctx };
}

function animateParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw connecting lines
    ctx.strokeStyle = 'rgba(0,230,230,0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    
    // Update and draw particles
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    animationId = requestAnimationFrame(animateParticles);
}

// 🔹 Dashboard Functions
function showDashboard(user = null) {
    document.getElementById("authSection").style.display = "none";
    document.getElementById("dashboardSection").style.display = "block";
    
    // Stop particle animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Initialize dashboard functionality
    initializeDashboard();
    
    // Update user info if available
    if (user) {
        updateUserInfo(user);
    }
    
    showNotification('Welcome to TRUSCAN Dashboard!', 'success');
}

function updateUserInfo(user) {
    // You can update user-specific information here
    console.log('User logged in:', user.displayName || user.email);
}

function initializeDashboard() {
    // Tab functionality
    setupTabSystem();
    
    // Tool functionality
    setupToolHandlers();
    
    // Quick actions
    setupQuickActions();
    
    // Notifications
    setupNotifications();
}

function setupTabSystem() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and content
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.feature-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Show corresponding content
            const tabId = tab.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
            
            // Hide all results when switching tabs
            document.querySelectorAll('.results').forEach(result => {
                result.classList.remove('show');
            });
        });
    });
}

function setupToolHandlers() {
    // Link Checker
    document.getElementById('check-link-btn').addEventListener('click', (e) => {
        e.preventDefault();
        const url = document.getElementById('news-link').value;
        if (!url) {
            showNotification('Please enter a URL to check', 'error');
            return;
        }
        document.getElementById('link-results').classList.add('show');
        addActivity('Link Checked', url);
        updateUserStats();
        showNotification('URL analysis completed', 'success');
    });
    
    // Text Analysis
    document.getElementById('check-text-btn').addEventListener('click', (e) => {
        e.preventDefault();
        const text = document.getElementById('news-text').value;
        if (!text) {
            showNotification('Please enter text to analyze', 'error');
            return;
        }
        document.getElementById('text-results').classList.add('show');
        addActivity('Text Analyzed', text.substring(0, 50) + '...');
        updateUserStats();
        showNotification('Text analysis completed', 'success');
    });
    
    // WhatsApp Checker
    document.getElementById('check-whatsapp-btn').addEventListener('click', (e) => {
        e.preventDefault();
        const message = document.getElementById('whatsapp-text').value;
        if (!message) {
            showNotification('Please enter a message to verify', 'error');
            return;
        }
        document.getElementById('whatsapp-results').classList.add('show');
        addActivity('WhatsApp Forward Checked', message.substring(0, 50) + '...');
        updateUserStats();
        showNotification('Message verification completed', 'success');
    });
    
    // Source Tracer
    document.getElementById('trace-source-btn').addEventListener('click', (e) => {
        e.preventDefault();
        const sourceUrl = document.getElementById('source-url').value;
        if (!sourceUrl) {
            showNotification('Please enter a source URL to trace', 'error');
            return;
        }
        document.getElementById('source-results').classList.add('show');
        addActivity('Source Traced', sourceUrl);
        updateUserStats();
        showNotification('Source tracing completed', 'success');
    });
}

function setupQuickActions() {
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', function() {
            const action = this.querySelector('span').textContent;
            switch(action) {
                case 'Check URL':
                    document.querySelector('[data-tab="link-checker"]').click();
                    break;
                case 'Analyze Text':
                    document.querySelector('[data-tab="text-checker"]').click();
                    break;
                case 'Verify Message':
                    document.querySelector('[data-tab="whatsapp-checker"]').click();
                    break;
                case 'Trace Source':
                    document.querySelector('[data-tab="source-tracer"]').click();
                    break;
            }
            showNotification(`Opening ${action} tool...`, 'info');
        });
    });
}

function setupNotifications() {
    document.getElementById('notificationsBtn').addEventListener('click', function() {
        showNotification('You have 3 unread notifications', 'info');
        // In a real app, you'd show a notifications dropdown
    });
}

function addActivity(title, description) {
    const activityFeed = document.querySelector('.activity-feed');
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    
    // Get appropriate icon based on activity type
    let iconClass = 'fas fa-link';
    if (title.includes('Text')) iconClass = 'fas fa-font';
    if (title.includes('WhatsApp')) iconClass = 'fab fa-whatsapp';
    if (title.includes('Source')) iconClass = 'fas fa-search-location';
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    
    activityItem.innerHTML = `
        <div class="activity-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="activity-content">
            <h4>${title}</h4>
            <p>${description}</p>
            <p>${timeString}</p>
        </div>
    `;
    
    // Add to top of activity feed
    activityFeed.insertBefore(activityItem, activityFeed.firstChild);
    
    // Limit to 10 activities
    if (activityFeed.children.length > 10) {
        activityFeed.removeChild(activityFeed.lastChild);
    }
}

function updateUserStats() {
    const statItems = document.querySelectorAll('.stat-item');
    const articlesChecked = statItems[0].querySelector('.stat-value');
    const falseClaims = statItems[1].querySelector('.stat-value');
    const timeSaved = statItems[2].querySelector('.stat-value');
    
    // Increment articles checked
    let currentCount = parseInt(articlesChecked.textContent) || 0;
    articlesChecked.textContent = currentCount + 1;
    
    // Randomly increment false claims (for demo purposes)
    if (Math.random() > 0.6) {
        let falseCount = parseInt(falseClaims.textContent) || 0;
        falseClaims.textContent = falseCount + 1;
    }
    
    // Update time saved (assuming 5 minutes per check)
    let timeValue = timeSaved.textContent;
    let currentTime = parseFloat(timeValue) || 0;
    timeSaved.textContent = (currentTime + 0.08).toFixed(1) + ' hours';
}

// 🔹 Authentication Handlers
document.getElementById("signupForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const errorElement = document.getElementById("signupError");

    // Validation
    if (!firstName || !lastName) {
        errorElement.textContent = "Please enter your full name";
        return;
    }

    if (!validateEmail(email)) {
        errorElement.textContent = "Please enter a valid email address";
        return;
    }

    if (!validatePassword(password)) {
        errorElement.textContent = "Password must be at least 6 characters long";
        return;
    }

    if (password !== confirmPassword) {
        errorElement.textContent = "Passwords do not match!";
        return;
    }

    // Show loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    submitBtn.disabled = true;

    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            
            // Save user data to Firestore
            return db.collection("users").doc(user.uid).set({
                firstName,
                lastName,
                email,
                createdAt: new Date(),
                lastLogin: new Date()
            }).then(() => {
                // Send email verification
                return user.sendEmailVerification();
            });
        })
        .then(() => {
            errorElement.style.color = "lime";
            errorElement.textContent = "Account created successfully! Please check your email for verification.";
            showNotification('Account created successfully!', 'success');
            
            // Clear form
            document.getElementById("signupForm").reset();
            
            // Switch to login after successful signup
            setTimeout(() => {
                showLogin();
            }, 3000);
        })
        .catch((error) => {
            console.error("Signup error:", error);
            
            let errorMessage = "An error occurred during signup. Please try again.";
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = "This email is already registered. Please use a different email or try logging in.";
            } else if (error.code === 'auth/weak-password') {
                errorMessage = "Password is too weak. Please use a stronger password.";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "Invalid email address format.";
            }
            
            errorElement.textContent = errorMessage;
            showNotification(errorMessage, 'error');
        })
        .finally(() => {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
});

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const errorElement = document.getElementById("loginError");

    // Validation
    if (!validateEmail(email)) {
        errorElement.textContent = "Please enter a valid email address";
        return;
    }

    if (!password) {
        errorElement.textContent = "Please enter your password";
        return;
    }

    // Show loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
    submitBtn.disabled = true;

    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            
            if (!user.emailVerified) {
                errorElement.textContent = "Please verify your email before logging in. Check your inbox for the verification link.";
                showNotification('Please verify your email address', 'error');
                auth.signOut(); // Sign out unverified users
                return;
            }
            
            // Update last login time
            db.collection("users").doc(user.uid).update({
                lastLogin: new Date()
            });
            
            db.collection("loginHistory").add({
                uid: user.uid,
                email,
                loginTime: new Date(),
                userAgent: navigator.userAgent
            });
            
            errorElement.style.color = "lime";
            errorElement.textContent = "Login successful!";
            showNotification('Welcome back!', 'success');
            
            // Show dashboard after successful login
            setTimeout(() => {
                showDashboard(user);
            }, 1000);
        })
        .catch((error) => {
            console.error("Login error:", error);
            
            let errorMessage = "Invalid email or password. Please try again.";
            if (error.code === 'auth/user-not-found') {
                errorMessage = "No account found with this email. Please sign up first.";
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = "Incorrect password. Please try again.";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Too many failed login attempts. Please try again later.";
            } else if (error.code === 'auth/network-request-failed') {
                errorMessage = "Network error. Please check your internet connection.";
            }
            
            errorElement.textContent = errorMessage;
            showNotification(errorMessage, 'error');
        })
        .finally(() => {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
});

// 🔹 Google Sign-In Handler (Fixed)
document.getElementById("googleLoginBtn").addEventListener("click", function() {
    const button = this;
    const originalText = button.innerHTML;
    
    // Show loading state
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
    button.disabled = true;

    // Check if Firebase auth is available
    if (!firebase.auth) {
        showNotification('Authentication service not available', 'error');
        button.innerHTML = originalText;
        button.disabled = false;
        return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    
    // Add scopes if needed
    provider.addScope('email');
    provider.addScope('profile');

    auth.signInWithPopup(provider)
        .then((result) => {
            const user = result.user;
            const additionalUserInfo = result.additionalUserInfo;
            
            // Check if this is a new user
            if (additionalUserInfo.isNewUser) {
                // Save new user data
                return db.collection("users").doc(user.uid).set({
                    firstName: user.displayName ? user.displayName.split(" ")[0] : "",
                    lastName: user.displayName ? user.displayName.split(" ").slice(1).join(" ") : "",
                    email: user.email,
                    photoURL: user.photoURL,
                    createdAt: new Date(),
                    lastLogin: new Date(),
                    provider: 'google'
                });
            } else {
                // Update existing user's last login
                return db.collection("users").doc(user.uid).update({
                    lastLogin: new Date()
                });
            }
        })
        .then(() => {
            showNotification('Google login successful!', 'success');
            
            // Show dashboard after successful login
            setTimeout(() => {
                showDashboard(auth.currentUser);
            }, 1000);
        })
        .catch((error) => {
            console.error("Google sign-in error:", error);
            
            let errorMessage = "Google sign-in failed. Please try again.";
            if (error.code === 'auth/popup-blocked') {
                errorMessage = "Popup blocked by browser. Please allow popups for this site.";
            } else if (error.code === 'auth/popup-closed-by-user') {
                errorMessage = "Sign-in was cancelled.";
            } else if (error.code === 'auth/network-request-failed') {
                errorMessage = "Network error. Please check your internet connection.";
            }
            
            showNotification(errorMessage, 'error');
            document.getElementById("loginError").textContent = errorMessage;
        })
        .finally(() => {
            // Reset button state
            button.innerHTML = originalText;
            button.disabled = false;
        });
});

// 🔹 Demo Login Handler
document.getElementById("demoLoginBtn").addEventListener("click", function() {
    const button = this;
    const originalText = button.innerHTML;
    
    // Show loading state
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading Demo...';
    button.disabled = true;

    // Simulate a successful login
    setTimeout(() => {
        showNotification('Demo mode activated!', 'success');
        
        // Create a mock user object
        const mockUser = {
            displayName: "Demo User",
            email: "demo@truscan.com",
            photoURL: null
        };
        
        showDashboard(mockUser);
        
        // Reset button state
        button.innerHTML = originalText;
        button.disabled = false;
    }, 1500);
});

// 🔹 Logout Functionality
document.getElementById("logoutBtn").addEventListener("click", function() {
    const button = this;
    const originalText = button.innerHTML;
    
    // Show loading state
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
    button.disabled = true;

    auth.signOut().then(() => {
        showNotification('Logged out successfully', 'info');
        
        // Hide dashboard and show auth section
        document.getElementById("dashboardSection").style.display = "none";
        document.getElementById("authSection").style.display = "flex";
        
        // Reset forms
        document.getElementById("loginForm").reset();
        document.getElementById("signupForm").reset();
        
        // Clear error messages
        clearErrors();
        
        // Show login form by default
        showLogin();
        
        // Restart particle animation
        const { canvas, ctx } = initParticles();
        animateParticles();
    }).catch((error) => {
        console.error("Logout error:", error);
        showNotification('Error during logout', 'error');
    }).finally(() => {
        // Reset button state
        button.innerHTML = originalText;
        button.disabled = false;
    });
});

// 🔹 Check if user is already logged in
auth.onAuthStateChanged((user) => {
    if (user && user.emailVerified) {
        // User is signed in and verified, show dashboard
        console.log("User already logged in:", user.email);
        showDashboard(user);
    } else if (user && !user.emailVerified) {
        // User is signed in but not verified
        console.log("User not verified:", user.email);
        auth.signOut(); // Sign out unverified users
    }
});

// 🔹 Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log("TRUSCAN Application Initializing...");
    
    // Initialize particle background
    const { canvas, ctx } = initParticles();
    animateParticles();
    
    // Handle window resize
    window.addEventListener('resize', function() {
        initParticles();
    });
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            border-left: 4px solid var(--secondary);
            display: flex;
            align-items: center;
            gap: 10px;
            transform: translateX(400px);
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 1000;
            max-width: 350px;
        }
        .notification.show {
            transform: translateX(0);
            opacity: 1;
        }
        .notification.success {
            border-left-color: var(--success);
        }
        .notification.error {
            border-left-color: var(--accent);
        }
        .notification i {
            font-size: 18px;
        }
        .notification.success i {
            color: var(--success);
        }
        .notification.error i {
            color: var(--accent);
        }
    `;
    document.head.appendChild(style);
    
    console.log("TRUSCAN Application Ready!");
});

// 🔹 Error Handling for Firebase
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});

// Export functions for global access (if needed)
window.showDashboard = showDashboard;
window.showLogin = showLogin;
window.showSignup = showSignup;