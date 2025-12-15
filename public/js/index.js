document.addEventListener('DOMContentLoaded', () => {
    // 6. Header Auth Sync - Handled by auth.js globally

    const productGrid = document.getElementById('product-grid');
    let products = [];

    // 1. Try Fetching from DB (Async)
    if (typeof DB !== 'undefined') {
        DB.getProducts().then(data => {
            products = data;
            console.log('Loaded products from API:', products.length);
            initializeGrid(products);
        }).catch(err => {
            console.error('Error fetching products:', err);
            // Fallback Logic could go here
            initializeGrid([]);
        });
    } else {
        console.error('DB is not defined');
    }

    function initializeGrid(products) {
        // 2. Fallback / Test Data if empty (Safety Net)
        if (products.length === 0) {
            console.warn('No products found in DB. Using fallback data.');
            products = [
                {
                    id: 999,
                    name: "Test Product (Visible?)",
                    description: "If you see this, the grid works but DB is empty.",
                    price: 10.00,
                    image: "https://via.placeholder.com/400x300?text=Test+Product",
                    category: "Marketing",
                    bestseller: true
                }
            ];
        }

        // 3. Render
        const safeProducts = products || [];
        if (productGrid) {
            try {
                renderProducts(safeProducts);
            } catch (e) {
                console.error("Render failed", e);
            }
        }

        // 4. Category Logic - Render Dynamically
        renderCategories(safeProducts);

        // Setup Search (moved inside for scope access)
        setupSearch(safeProducts);
    }
});

function setupSearch(safeProducts) {

    // 5. Search Logic
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            if (term.length === 0) {
                const activeBtn = document.querySelector('.category-btn.text-primary') || document.querySelector('[data-category="All"]');
                if (activeBtn) activeBtn.click(); // Re-trigger filter
            } else {
                const filtered = safeProducts.filter(p =>
                    (p.name && p.name.toLowerCase().includes(term)) ||
                    (p.description && p.description.toLowerCase().includes(term)) ||
                    (p.category && p.category.toLowerCase().includes(term))
                );
                renderProducts(filtered);
            }
        });
    }
}

// 7. Cart Badge
if (typeof DB !== 'undefined') {
    const count = DB.getCartCount();
    const badge = document.querySelector('button.relative span.absolute');
    if (badge) {
        badge.textContent = count;
        badge.classList.remove('scale-0');
    }
}


function renderCategories(products) {
    const container = document.getElementById('category-filters');
    if (!container) return;

    // Calculate Counts
    const counts = products.reduce((acc, p) => {
        const cat = p.category || 'Uncategorized';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    // Always include All
    const allCount = products.length;

    // Sort Categories (optional)
    const sortedCategories = Object.keys(counts).sort();

    // Generate HTML
    let html = `
     <button data-category="All"
        class="category-btn w-full text-left px-4 py-3 rounded-xl font-medium text-primary bg-primary/10 transition-all flex justify-between items-center group">
        All Products
        <span class="bg-primary text-white text-xs py-0.5 px-2 rounded-full font-bold transition-colors">${allCount}</span>
    </button>
    `;

    sortedCategories.forEach(cat => {
        html += `
        <button data-category="${cat}"
            class="category-btn w-full text-left px-4 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-50 hover:text-primary transition-all flex justify-between items-center group">
            ${cat}
            <span class="bg-gray-100 text-gray-500 text-xs py-0.5 px-2 rounded-full group-hover:bg-primary/10 group-hover:text-primary transition-colors">${counts[cat]}</span>
        </button>
        `;
    });

    container.innerHTML = html;

    // Re-attach listeners
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Reset all styles
            buttons.forEach(b => {
                b.className = 'category-btn w-full text-left px-4 py-3 rounded-xl font-medium text-gray-600 hover:bg-gray-50 hover:text-primary transition-all flex justify-between items-center group';
                // Reset badge inside
                const badge = b.querySelector('span');
                if (badge) badge.className = 'bg-gray-100 text-gray-500 text-xs py-0.5 px-2 rounded-full group-hover:bg-primary/10 group-hover:text-primary transition-colors';
            });

            // Set active style
            btn.className = 'category-btn w-full text-left px-4 py-3 rounded-xl font-medium text-primary bg-primary/10 transition-all flex justify-between items-center group';
            const activeBadge = btn.querySelector('span');
            if (activeBadge) activeBadge.className = 'bg-primary text-white text-xs py-0.5 px-2 rounded-full font-bold';

            // Filter logic
            const category = btn.getAttribute('data-category');
            if (category === 'All') {
                renderProducts(products);
            } else {
                renderProducts(products.filter(p => p.category === category));
            }

            // Scroll to Products
            const productSection = document.getElementById('products');
            if (productSection) {
                productSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function renderProducts(items) {
    const productGrid = document.getElementById('product-grid');
    if (!productGrid) return;

    console.log('Rendering Products:', items); // Debug log

    if (!items || items.length === 0) {
        productGrid.innerHTML = '<div class="col-span-1 md:col-span-2 text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-3xl">No products found matching your search.</div>';
        return;
    }

    productGrid.innerHTML = items.map((product, index) => {
        // Safe JSON Parse for options
        if (typeof product.options === 'string') {
            try {
                product.options = JSON.parse(product.options);
            } catch (e) {
                product.options = [];
            }
        }

        return `
        <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 flex flex-col"
            style="animation-delay: ${index * 50}ms">
            
            <!-- Image Area -->
            <div class="h-56 bg-gray-50 rounded-2xl mb-6 relative overflow-hidden group cursor-pointer flex items-center justify-center border border-gray-100" 
                onclick="window.viewProduct('${product.id}')">
                
                ${product.image
                ? `<img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" onerror="this.onerror=null; this.parentElement.innerHTML='<h4 class=\\'text-2xl font-black text-gray-300 uppercase\\'>${product.name}</h4>';">`
                : `<h4 class="text-2xl font-black text-gray-300 uppercase tracking-widest leading-none transform group-hover:scale-110 group-hover:text-primary transition-all duration-500 opacity-80">${product.name}</h4>`
            }

                 ${product.bestseller ? '<div class="absolute top-3 left-3 bg-secondary text-primary text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide z-10">Bestseller</div>' : ''}
            </div>

            <!-- Content -->
            <div class="flex-1 flex flex-col">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-xl font-bold text-gray-900 leading-tight">${product.name}</h3>
                    <span class="bg-blue-50 text-blue-600 text-sm font-bold px-3 py-1 rounded-full">£${Number(product.price).toFixed(2)}</span>
                </div>
                
                <p class="text-gray-500 text-sm mb-4 line-clamp-2">${product.description || ''}</p>

                <!-- Options Tags -->
                <div class="flex flex-wrap gap-2 mb-6">
                    ${(product.options && product.options.length > 0)
                ? product.options.slice(0, 2).map(opt => {
                    const firstChoice = (opt.choices && opt.choices[0]) ? opt.choices[0] : null;
                    const label = (typeof firstChoice === 'object' && firstChoice.label) ? firstChoice.label : firstChoice;
                    return `<span class="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">${label || opt.label || 'Option'}</span>`;
                }).join('')
                : '<span class="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-1 rounded-md">Standard</span>'}
                    ${product.options && product.options.length > 2 ? '<span class="text-xs font-semibold text-gray-400 px-2 py-1">+More</span>' : ''}
                </div>

                <div class="mt-auto">
                    <button onclick="window.viewProduct('${product.id}')"  
                        class="w-full py-3 bg-primary text-secondary font-bold rounded-xl hover:bg-yellow-400 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95">
                        Customize & Order
                    </button>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

// Navigation Helper
window.viewProduct = function (id) {
    if (!id) {
        alert('Error: Product ID is missing');
        return;
    }
    // Force clean URL format to avoid server redirect loops stripping params
    const url = 'product?id=' + id;
    console.log('Navigating to:', url);
    window.location.assign(url);
};
