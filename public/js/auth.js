/**
 * PrintHub Authentication Library
 * Handles user registration, login, and session management using localStorage.
 */

const AUTH_KEY = 'printhub_users';
const SESSION_KEY = 'printhub_session';

const Auth = {
    /**
     * Register a new user
     * @param {string} name 
     * @param {string} email 
     * @param {string} password 
     * @returns {object} { success: boolean, message: string }
     */
    register: async (name, email, password) => {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();

            if (data.success) {
                // Auto login (store session)
                localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
                return { success: true, message: 'Registration successful!' };
            } else {
                return { success: false, message: data.error || 'Registration failed' };
            }
        } catch (error) {
            console.error('Auth Error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    /**
     * Login a user
     * @param {string} email 
     * @param {string} password 
     * @returns {object} { success: boolean, message: string, role: string }
     */
    login: async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (data.success) {
                localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
                return { success: true, message: 'Login successful!', role: data.user.role };
            } else {
                return { success: false, message: data.error || 'Invalid credentials' };
            }
        } catch (error) {
            console.error('Auth Error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    /**
     * Get all registered users (Admin only)
     */
    getAllUsers: async () => {
        try {
            const response = await fetch('/api/users');
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error('Auth Error:', error);
            return [];
        }
    },

    /**
     * Delete a user (Admin only)
     * Note: This needs a backend endpoint too!
     */
    deleteUser: (email) => {
        console.warn('Delete User not yet implemented on backend');
        // TODO: Implement DELETE /api/users/:email
    },

    /**
     * Check if user is authenticated, redirect if not
     */
    /**
     * Check if user is authenticated, redirect if not
     * @param {boolean} autoReveal - Whether to automatically reveal the body on success
     */
    requireAuth: (autoReveal = true) => {
        const user = JSON.parse(localStorage.getItem(SESSION_KEY));
        if (!user) {
            window.location.href = 'login.html';
            return null;
        }

        // Success: Reveal content if requested
        if (autoReveal) {
            const reveal = () => { document.body.style.visibility = 'visible'; };
            if (document.body) {
                reveal();
            } else {
                document.addEventListener('DOMContentLoaded', reveal);
            }
        }

        return user;
    },

    /**
     * Check if user is Admin, redirect if not
     */
    requireAdmin: () => {
        const user = Auth.requireAuth(false);
        if (user && user.role !== 'admin') {
            window.location.href = 'dashboard.html';
        } else if (user) {
            // Success: Reveal content
            const reveal = () => { document.body.style.visibility = 'visible'; };

            if (document.body) {
                reveal();
            } else {
                document.addEventListener('DOMContentLoaded', reveal);
            }
        }
    },

    /**
     * Get current logged-in user (or null)
     */
    getUser: () => {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    },

    /**
     * Logout user
     */
    logout: () => {
        localStorage.removeItem(SESSION_KEY);
        window.location.href = 'login.html';
    },

    /**
     * Update user profile (name, address, mobile)
     */
    updateProfile: (updates) => {
        const currentUser = Auth.getUser();
        if (!currentUser) return { success: false, message: 'Not logged in' };

        // 1. Update Persistent Storage
        let users = JSON.parse(localStorage.getItem(AUTH_KEY) || '[]');
        const userIndex = users.findIndex(u => u.email === currentUser.email);

        if (userIndex === -1) return { success: false, message: 'User record not found' };

        // Merge updates
        users[userIndex] = { ...users[userIndex], ...updates };

        // Persist
        localStorage.setItem(AUTH_KEY, JSON.stringify(users));

        // 2. Update Session (if name/email changed)
        const sessionUser = {
            ...currentUser,
            name: updates.name || currentUser.name,
            address: updates.address || currentUser.address,
            mobile: updates.mobile || currentUser.mobile
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

        return { success: true, message: 'Profile updated successfully!' };
    },

    /**
     * Change Password
     */
    changePassword: (oldPw, newPw) => {
        const currentUser = Auth.getUser();
        if (!currentUser) return { success: false, message: 'Not logged in' };

        let users = JSON.parse(localStorage.getItem(AUTH_KEY) || '[]');
        const userIndex = users.findIndex(u => u.email === currentUser.email);

        if (userIndex === -1) return { success: false, message: 'User record not found' };

        // Verify Old Password
        if (users[userIndex].password !== oldPw) {
            return { success: false, message: 'Incorrect current password' };
        }

        // Update Password
        users[userIndex].password = newPw;
        localStorage.setItem(AUTH_KEY, JSON.stringify(users));

        return { success: true, message: 'Password changed successfully!' };
    },

    /**
     * Update Header UI based on auth state
     * Looks for #nav-login-btn, #nav-signup-btn, #nav-auth-group, #nav-dashboard-btn
     */
    updateHeaderUI: () => {
        const user = Auth.getUser();

        // Elements
        const authGroup = document.getElementById('nav-auth-group');
        const loginBtn = document.getElementById('nav-login-btn');
        const signupBtn = document.getElementById('nav-signup-btn');
        const dashboardBtn = document.getElementById('nav-dashboard-btn');
        const getStartedBtn = document.getElementById('nav-get-started');

        if (user) {
            // Logged In

            // Hide Auth Buttons Individually (Robust for all pages)
            if (loginBtn) loginBtn.classList.add('hidden');
            if (signupBtn) signupBtn.classList.add('hidden');

            // Hide Auth Group Container if it exists (for layout cleanup)
            if (authGroup) {
                authGroup.classList.add('hidden');
                authGroup.classList.remove('lg:flex');
                authGroup.classList.remove('md:flex');
            }

            // Show Dashboard Container
            const dashboardContainer = document.getElementById('nav-dashboard-container');
            if (dashboardContainer) {
                dashboardContainer.classList.remove('hidden');
            }

            // Show Dashboard Button
            if (dashboardBtn) {
                dashboardBtn.classList.remove('hidden');
                dashboardBtn.classList.remove('lg:hidden');
                dashboardBtn.classList.add('lg:flex');
                // Direct link for admins
                dashboardBtn.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
            }

            // Hide Get Started
            if (getStartedBtn) {
                getStartedBtn.classList.add('hidden');
                getStartedBtn.classList.remove('lg:inline-flex');
            }

        } else {
            // Logged Out

            // Show Auth Buttons
            if (loginBtn) loginBtn.classList.remove('hidden');
            if (signupBtn) signupBtn.classList.remove('hidden');

            // Show Auth Group
            if (authGroup) {
                authGroup.classList.remove('hidden');
                authGroup.classList.add('lg:flex');
                authGroup.classList.add('md:flex');
            }

            // Hide Dashboard Container
            const dashboardContainer = document.getElementById('nav-dashboard-container');
            if (dashboardContainer) {
                dashboardContainer.classList.add('hidden');
            }

            // Hide Dashboard for Guests
            if (dashboardBtn) {
                dashboardBtn.classList.add('hidden');
                dashboardBtn.classList.remove('lg:flex');
            }

            // Show Get Started
            if (getStartedBtn) {
                getStartedBtn.classList.remove('hidden');
                getStartedBtn.classList.add('lg:inline-flex');
            }
        }

        // Sidebar / Form Factor Agnostic UI Updates
        const sidebarLogin = document.getElementById('sidebar-link-login');
        const sidebarDashboard = document.getElementById('sidebar-link-dashboard');

        if (user) {
            // Logged In: Hide Login, Show Dashboard
            if (sidebarLogin) sidebarLogin.classList.add('hidden');
            if (sidebarDashboard) sidebarDashboard.classList.remove('hidden');
        } else {
            // Logged Out: Show Login, Show Dashboard (Always visible)
            if (sidebarLogin) sidebarLogin.classList.remove('hidden');
            if (sidebarDashboard) sidebarDashboard.classList.remove('hidden');
        }
    }
};

// Auto-execute on load
document.addEventListener('DOMContentLoaded', Auth.updateHeaderUI);
