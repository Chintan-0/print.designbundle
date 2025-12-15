/**
 * load-components.js
 * Fetches header.html and footer.html and injects them into the page.
 * Also handles global UI interactions like the Mobile Menu.
 */

document.addEventListener("DOMContentLoaded", function () {
    // Helper to load HTML
    const loadHTML = (id, path) => {
        const element = document.getElementById(id);
        if (!element) return;

        fetch(path)
            .then(response => {
                if (!response.ok) throw new Error(`Failed to load ${path}`);
                return response.text();
            })
            .then(data => {
                element.innerHTML = data;

                // Re-run scripts if necessary
                // Specifically for Auth Sync (if Auth object exists)
                if (id === 'app-header' && typeof Auth !== 'undefined') {
                    // Auth Headers Sync
                    syncHeaderAuth();
                    setActiveLink();
                    updateHeaderCartBadge();
                }

                if (id === 'app-footer') {
                    // Mobile Menu Auto-Close
                    const mobileLinks = document.querySelectorAll('#main-menu a');
                    mobileLinks.forEach(link => {
                        link.addEventListener('click', () => {
                            const menu = document.getElementById('main-menu');
                            if (menu && !menu.classList.contains('translate-x-full')) {
                                window.toggleMenu();
                            }
                        });
                    });
                }

                // If loading Footer, we might need to re-attach events?
                // onclick="toggleMenu()" works because toggleMenu is global.
            })
            .catch(err => console.error(err));
    };

    // Load Components
    loadHTML("app-header", "components/header.html");
    loadHTML("app-footer", "components/footer.html");
});

function setActiveLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('nav a');

    navLinks.forEach(link => {
        // Simple check: if path ends with href (e.g. /product.html ends with product.html)
        // OR if path is / and href is index.html
        if (currentPath.endsWith(link.getAttribute('href')) || (currentPath === '/' && link.getAttribute('href') === 'index.html')) {
            link.classList.remove('text-gray-600');
            link.classList.add('text-secondary');
        } else {
            link.classList.add('text-gray-600');
            link.classList.remove('text-secondary');
        }
    });
}

// Global UI Functions
window.toggleMenu = function () {
    const menu = document.getElementById('main-menu');
    const overlay = document.getElementById('menu-overlay');

    if (!menu || !overlay) {
        console.warn("Menu elements not found in DOM yet.");
        return;
    }

    if (menu.classList.contains('translate-x-full')) {
        // Open
        menu.classList.remove('translate-x-full');
        overlay.classList.remove('opacity-0', 'pointer-events-none');
    } else {
        // Close
        menu.classList.add('translate-x-full');
        overlay.classList.add('opacity-0', 'pointer-events-none');
    }
};

// Auth Sync Logic (Delegated to Auth Library)
function syncHeaderAuth() {
    if (typeof Auth !== 'undefined' && typeof Auth.updateHeaderUI === 'function') {
        Auth.updateHeaderUI();
    }
}

// Global Cart Badge Logic
window.updateHeaderCartBadge = function () {
    if (typeof DB !== 'undefined') {
        const count = DB.getCartCount();
        const badge = document.getElementById('cart-badge-header');
        if (badge) {
            badge.textContent = count;
            if (count > 0) {
                badge.classList.remove('scale-0');
                badge.classList.add('scale-100');
            } else {
                badge.classList.add('scale-0');
                badge.classList.remove('scale-100');
            }
        }
    }
};
