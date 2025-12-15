// Dashboard Logic

document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Check
    if (typeof Auth === 'undefined') {
        console.error('Auth system not loaded');
        window.location.href = 'login.html';
        return;
    }

    const currentUser = Auth.getUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    if (currentUser.role === 'admin') {
        window.location.href = 'admin.html';
        return;
    }

    // 2. Initialize UI
    initDashboard(currentUser);

    // 3. Show Page
    document.body.style.visibility = 'visible';
});

function initDashboard(user) {
    // Update User Info in Sidebar/Header
    const userNameEl = document.getElementById('user-name');
    const welcomeNameEl = document.getElementById('welcome-name');
    const userInitialEl = document.getElementById('user-initial');

    if (userNameEl) userNameEl.innerText = user.name;
    if (welcomeNameEl) welcomeNameEl.innerText = user.name.split(' ')[0];
    if (userInitialEl) userInitialEl.innerText = user.name.charAt(0).toUpperCase();

    renderProducts();
    renderStats(user);
}

async function renderProducts() {
    if (typeof DB === 'undefined') return;

    const products = await DB.getProducts() || [];
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    // Take only first 4 for the dashboard
    const displayProducts = products.slice(0, 4);

    grid.innerHTML = displayProducts.map(product => `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-all">
            <div class="h-48 bg-gray-100 relative overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
            </div>
            <div class="p-4">
                <div class="text-xs font-bold text-primary mb-1 uppercase tracking-wider">${product.category}</div>
                <h3 class="font-bold text-gray-800 mb-1">${product.name}</h3>
                <p class="text-sm text-gray-500 mb-3 line-clamp-2">${product.description}</p>
                <div class="flex justify-between items-center">
                    <span class="font-bold text-gray-900">£${Number(product.price).toFixed(2)}</span>
                    <a href="product.html?id=${product.id}" class="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-primary hover:text-gray-900 transition-colors">
                        Buy Now
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

async function renderStats(user) {
    if (typeof DB === 'undefined') return;

    const orders = await DB.getOrders(user.email) || [];
    const designs = DB.getDesigns(user.email); // Still synchronous (localStorage)

    const totalOrders = orders.length;
    const totalDesigns = designs.length;

    // Update UI Elements
    const totalOrdersEl = document.querySelector('.grid-cols-1 > div:nth-child(1) .text-3xl');
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;

    const savedDesignsEl = document.getElementById('saved-designs-count');
    if (savedDesignsEl) savedDesignsEl.textContent = totalDesigns;

    // Update Welcome Message
    const welcomeMsg = document.querySelector('.bg-gradient-to-r p');
    const pendingOrders = orders.filter(o => o.status === 'Processing').length;
    if (welcomeMsg) {
        welcomeMsg.textContent = `You have ${pendingOrders} pending orders and ${totalDesigns} draft designs.`;
    }

    // Render Recent Activity (Last 3 orders)
    const activityContainer = document.querySelector('.bg-white.rounded-xl.mb-8 > div');
    if (orders.length > 0 && activityContainer) {
        const recentOrders = orders.slice(0, 3);
        activityContainer.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm text-gray-500">
                        <thead class="bg-gray-50 text-xs uppercase text-gray-700">
                        <tr>
                            <th class="px-6 py-3">Order ID</th>
                            <th class="px-6 py-3">Date</th>
                            <th class="px-6 py-3">Status</th>
                            <th class="px-6 py-3">Total</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                        ${recentOrders.map(order => `
                            <tr class="hover:bg-gray-50 transition-colors">
                                <td class="px-6 py-4 font-medium text-gray-900">
                                    #${order.id.toString().split('-')[1] || order.id}
                                </td>
                                <td class="px-6 py-4">
                                    ${new Date(order.date).toLocaleDateString()}
                                </td>
                                <td class="px-6 py-4">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}">
                                        ${order.status}
                                    </span>
                                </td>
                                <td class="px-6 py-4 font-bold text-gray-900">
                                    £${Number(order.total).toFixed(2)}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            `;
        activityContainer.className = "bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8";
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'Delivered': return 'bg-green-100 text-green-800';
        case 'Processing': return 'bg-yellow-100 text-yellow-800';
        case 'Shipped': return 'bg-blue-100 text-blue-800';
        case 'Cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}
