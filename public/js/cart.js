document.addEventListener('DOMContentLoaded', () => {
    const cartContainer = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('total');

    const cart = DB.getCart();

    if (cart.length === 0) {
        cartContainer.innerHTML = `
                <div class="bg-white p-16 rounded-3xl shadow-sm text-center border border-gray-100 flex flex-col items-center animate-fade-in-up">
                    <div class="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center mb-6 animate-bounce-slow">
                        <svg class="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                        </svg>
                    </div>
                    <h3 class="text-2xl font-black text-secondary mb-2">Your cart feels light</h3>
                    <p class="text-gray-400 mb-8 max-w-sm">Explore our premium products and start building your brand.</p>
                    <a href="index.html#products" class="px-8 py-4 bg-primary text-secondary font-bold rounded-full shadow-lg hover:shadow-xl hover:bg-yellow-400 transition-all transform hover:-translate-y-1">
                        Start Shopping
                    </a>
                </div>
            `;
        subtotalEl.textContent = '£0.00';
        totalEl.textContent = '£0.00';
        return;
    }

    // Render Items
    cartContainer.innerHTML = cart.map((item, index) => `
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center gap-6 group hover:border-primary/30 transition-colors">
                <div class="w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img src="${item.image}" class="w-full h-full object-cover">
                </div>
                
                <div class="flex-grow">
                    <div class="flex justify-between items-start mb-1">
                        <h3 class="font-bold text-lg text-secondary">${item.name}</h3>
                        <span class="font-bold text-primary">£${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                     <!-- Options Display -->
                    <div class="flex flex-wrap gap-2 mb-2">
                        ${renderCartOptions(item.options)}
                    </div>
                    <div class="flex items-center text-sm text-gray-400 gap-4">
                        <span>Qty: ${item.quantity}</span>
                         <!-- Remove Link -->
                        <button onclick="removeItem(${index})" class="text-red-400 hover:text-red-600 font-medium text-xs underline">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');

    // Calculate Totals
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    subtotalEl.textContent = `£${subtotal.toFixed(2)}`;
    totalEl.textContent = `£${subtotal.toFixed(2)}`;

    // Update Header Badge
    const headerBadge = document.getElementById('cart-badge-header');
    if (headerBadge) {
        headerBadge.textContent = cart.length;
        if (cart.length > 0) headerBadge.classList.remove('scale-0');
    }
    // Checkout Logic
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const user = Auth.getUser();
            if (!user) {
                Toast.show('Please log in to checkout', 'error');
                setTimeout(() => window.location.href = 'login.html', 1500);
                return;
            }
            window.location.href = 'checkout.html';
        });
    }
});

function renderCartOptions(options) {
    if (!options) return '';
    return Object.entries(options).map(([key, value]) => {
        // Handle complex object options if necessary, mostly they are strings or objects with labels
        const label = value.label || value;
        return `<span class="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded border border-gray-200">${key}: ${label}</span>`;
    }).join('');
}

function removeItem(index) {
    const cart = DB.getCart();
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    window.location.reload();
}


