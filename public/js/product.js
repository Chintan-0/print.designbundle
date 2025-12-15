// Global State
window.currentProduct = null;
window.selectedOptions = {};

document.addEventListener('DOMContentLoaded', () => {
    // Header Auth Sync
    if (typeof Auth !== 'undefined') {
        const user = Auth.getUser();
        const loginContainer = document.getElementById('nav-login-container');
        const dashboardContainer = document.getElementById('nav-dashboard-container');
        const getStartedBtn = document.getElementById('nav-get-started');

        if (user) {
            if (loginContainer) {
                loginContainer.classList.add('hidden');
                loginContainer.classList.remove('md:flex');
            }
            if (dashboardContainer) {
                dashboardContainer.classList.remove('hidden');
                dashboardContainer.classList.add('md:flex');
            }
        }
    }

    // Get Product ID from URL (Search or Hash Strategy)
    const urlParams = new URLSearchParams(window.location.search);
    let productId = urlParams.get('id');

    // Fallback: Check Hash (e.g. #id=1 or just #1) if search param is missing
    if (!productId && window.location.hash) {
        const hash = window.location.hash.substring(1); // remove #
        // Support #id=1 format
        if (hash.startsWith('id=')) {
            productId = hash.split('=')[1];
        } else if (!isNaN(hash)) {
            // Support simple #1 format
            productId = hash;
        }
    }



    // Reverted redirect to allow debugging 
    // if (!productId) { window.location.href = 'index.html#products'; return; }

    // Fetch Product Data
    // Fetch Product Data (Async)
    if (productId && typeof DB !== 'undefined') {
        DB.getProductById(productId).then(product => {
            window.currentProduct = product;
            initializeProductPage(product);
        }).catch(err => {
            console.error('Error fetching product:', err);
            renderErrorState();
        });
    } else {
        renderWelcomeState();
    }

    function initializeProductPage(product) {
        // Handle Missing vs Invalid
        if (!product) {
            console.error('Product not found per ID:', productId);
            renderErrorState();
            return;
        }

        // Populate Static Data
        const imageEl = document.getElementById('product-image');
        const nameEl = document.getElementById('product-name');
        const descEl = document.getElementById('product-description');
        const catEl = document.getElementById('product-category');
        const breadcrumbEl = document.getElementById('breadcrumb-current');

        if (imageEl) imageEl.src = product.image;
        if (nameEl) {
            nameEl.textContent = product.name;
            document.title = product.name + ' - PrintHub';
        }
        if (descEl) descEl.textContent = product.description;
        if (catEl) catEl.textContent = product.category;
        if (breadcrumbEl) breadcrumbEl.textContent = product.name;

        // Initialize Options
        if (typeof window.renderOptions === 'function') {
            window.renderOptions(product);
        }

        // Initialize Price
        if (typeof window.updatePrice === 'function') {
            window.updatePrice(product);
        }
    }

    // Initialize Options
    // Calls a global function defined below
    if (typeof window.renderOptions === 'function') {
        window.renderOptions(product);
    } else {
        console.error('renderOptions function missing');
    }

    // Initialize Price
    if (typeof window.updatePrice === 'function') {
        window.updatePrice(product);
    }

    // Update Cart Badge
    const cartBadge = document.getElementById('cart-badge-header');
    if (cartBadge) {
        const cart = DB.getCart();
        cartBadge.textContent = cart.length;
        if (cart.length > 0) cartBadge.classList.remove('scale-0');
    }

    // Initialize File Upload Preview removal
    const removeBtn = document.querySelector('#upload-preview-container button');
    if (removeBtn) {
        // removeBtn.onclick = removeUpload; // Already inline
    }
});

// ---------------------------------------------------------
// GLOBAL FUNCTIONS (Accessible by HTML onclick)
// ---------------------------------------------------------
window.renderOptions = function (product) {
    const container = document.getElementById('dynamic-options-container');
    if (!container || !product.options) return;

    container.innerHTML = '';

    // Safe JSON Parse
    let options = product.options;
    if (typeof options === 'string') {
        try {
            options = JSON.parse(options);
        } catch (e) {
            console.error('Failed to parse options:', e);
            options = [];
        }
    }

    if (!Array.isArray(options)) options = [];

    options.forEach(option => {
        // Polyfill ID if missing
        if (!option.id && option.label) {
            option.id = option.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }

        const optionEl = document.createElement('div');
        optionEl.className = 'space-y-3';

        const labelId = `option-${option.id}`;

        let inputHtml = '';

        if (option.type === 'select') {
            inputHtml = `
                    <div class="relative">
                        <select id="${labelId}" onchange="handleOptionChange('${option.id}', this.value)" 
                            class="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:bg-white focus:border-primary font-medium transition-all cursor-pointer hover:border-gray-300">
                            ${option.choices.map(c => `<option value="${c}">${c}</option>`).join('')}
                        </select>
                        <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                            <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                `;
            if (option.choices.length > 0 && !window.selectedOptions[option.id]) {
                window.selectedOptions[option.id] = option.choices[0];
            }
        } else if (option.type === 'radio') {
            inputHtml = `
                    <div class="flex flex-wrap gap-2">
                        ${option.choices.map((c, idx) => `
                            <label class="cursor-pointer group relative">
                                <input type="radio" name="${option.id}" value="${c}" 
                                    ${idx === 0 ? 'checked' : ''}
                                    onchange="handleOptionChange('${option.id}', this.value)"
                                    class="peer sr-only">
                                <span class="block px-4 py-2 rounded-lg bg-white border-2 border-gray-100 text-sm font-bold text-gray-500 peer-checked:border-primary peer-checked:text-secondary peer-checked:bg-yellow-50 hover:border-gray-300 transition-all select-none">
                                    ${c}
                                </span>
                            </label>
                        `).join('')}
                    </div>
                `;
            if (option.choices.length > 0 && !window.selectedOptions[option.id]) {
                window.selectedOptions[option.id] = option.choices[0];
            }
        } else if (option.type === 'color') {
            inputHtml = `
                    <div class="flex flex-wrap gap-3">
                        ${option.choices.map((c, idx) => `
                            <label class="cursor-pointer group relative">
                                <input type="radio" name="${option.id}" value="${c}" 
                                    ${idx === 0 ? 'checked' : ''}
                                    onchange="handleOptionChange('${option.id}', this.value)"
                                    class="peer sr-only">
                                <span class="block w-10 h-10 rounded-full border-2 border-transparent peer-checked:scale-110 peer-checked:shadow-md transition-all relative"
                                      style="background-color: ${c.toLowerCase()}; box-shadow: 0 0 0 2px white, 0 0 0 4px ${idx === 0 ? '#FCCB06' : 'transparent'}">
                                </span>
                                <span class="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-white px-1 rounded shadow-sm">
                                    ${c}
                                </span>
                            </label>
                        `).join('')}
                    </div>
                `;
            if (option.choices.length > 0 && !window.selectedOptions[option.id]) {
                window.selectedOptions[option.id] = option.choices[0];
            }
        }

        optionEl.innerHTML = `
                <label class="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide text-xs text-gray-400">
                    ${option.label}
                </label>
                ${inputHtml}
            `;

        // Custom Size Logic Insertion
        if (option.label === 'Paper Size') {
            const customId = `custom-size-inputs-${option.id}`;
            // Check if initially selected
            const isCustomSelected = window.selectedOptions[option.id] === 'Custom size';
            const hiddenClass = isCustomSelected ? '' : 'hidden';

            optionEl.innerHTML += `
                    <div id="${customId}" class="${hiddenClass} mt-4 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm animate-fade-in-down transition-all duration-300">
                        <div class="flex items-center gap-2 mb-4">
                            <span class="bg-yellow-50 text-secondary p-1.5 rounded-lg">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                            </span>
                            <h4 class="text-xs font-bold text-gray-900 uppercase tracking-widest">Custom Dimensions</h4>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div class="relative group">
                                <label class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Width (mm)</label>
                                <input type="number" id="custom-width" placeholder="210" 
                                    class="w-full bg-gray-50 text-gray-900 font-bold border-2 border-transparent focus:border-primary focus:bg-white focus:ring-4 focus:ring-yellow-400/20 rounded-xl px-4 py-3 outline-none transition-all placeholder:font-normal placeholder:text-gray-300 shadow-sm">
                            </div>
                            <div class="relative group">
                                <label class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Height (mm)</label>
                                <input type="number" id="custom-height" placeholder="297" 
                                    class="w-full bg-gray-50 text-gray-900 font-bold border-2 border-transparent focus:border-primary focus:bg-white focus:ring-4 focus:ring-yellow-400/20 rounded-xl px-4 py-3 outline-none transition-all placeholder:font-normal placeholder:text-gray-300 shadow-sm">
                            </div>
                        </div>
                    </div>
                `;
        }

        container.appendChild(optionEl);
    });
    window.updatePrice();
};

window.updatePrice = function () {
    const qtyStr = window.selectedOptions['quantity'] || '1';
    const quantity = parseInt(qtyStr) || 1;
    const product = window.currentProduct;

    if (!product) return;

    let unitPrice = product.price;

    let discount = 0;
    if (quantity >= 500) discount = 0.20;
    else if (quantity >= 100) discount = 0.10;

    const finalPrice = unitPrice * quantity * (1 - discount);

    const priceEl = document.getElementById('product-price');
    if (priceEl) priceEl.textContent = '£' + finalPrice.toFixed(2);

    const badge = document.getElementById('bulk-savings-badge');
    if (badge) {
        if (discount > 0) {
            badge.textContent = `Save ${discount * 100}%`;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
};

window.handleOptionChange = function (optionId, value) {
    window.selectedOptions[optionId] = value;

    // Custom Size Toggle Logic
    const customInputs = document.getElementById(`custom-size-inputs-${optionId}`);
    if (customInputs) {
        if (value === 'Custom size') {
            customInputs.classList.remove('hidden');
        } else {
            customInputs.classList.add('hidden');
        }
    }

    window.updatePrice();
};

window.addToCart = function () {
    const user = Auth.getUser();
    if (!user) {
        Toast.show('Please log in to add items', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }

    const qtyStr = window.selectedOptions['quantity'] || '1';
    const quantity = parseInt(qtyStr) || 1;
    const product = window.currentProduct;

    // Validation: Check for Artwork or Design
    // 1. Check if Upload Tab is active and file is present
    const isUploadTab = !document.getElementById('content-upload').classList.contains('hidden');
    const hasUpload = !document.getElementById('upload-preview-container').classList.contains('hidden');

    // 2. Check if Select Tab is active and design is selected
    const isSelectTab = !document.getElementById('content-select').classList.contains('hidden');
    const hasDesign = !!document.getElementById('selected-design-id').value;

    // 3. Check if Hire Tab is active (Optional: logic depends if hire is 'ordering with service' or 'contacting')
    // For now, if "Hire" tab is active, we assume they are JUST browsing service, but user can't "Add Product" without artwork.
    // If the user wants to hire, they click "Get Quote". If they want to add THIS product to cart, they MUST provide artwork.

    if (isUploadTab && !hasUpload) {
        Toast.show('Please upload your artwork to proceed', 'error');
        // Pulse effect on upload area
        const uploadArea = document.querySelector('#content-upload > div');
        uploadArea.classList.add('ring-4', 'ring-red-100', 'border-red-300');
        setTimeout(() => uploadArea.classList.remove('ring-4', 'ring-red-100', 'border-red-300'), 1000);
        return;
    }

    if (isSelectTab && !hasDesign) {
        Toast.show('Please select a saved design', 'error');
        return;
    }

    // Prevent adding if "Hire" tab is just open (unless we treat "Hire" as a service add-on, but usually it's separate)
    const isHireTab = !document.getElementById('content-hire').classList.contains('hidden');
    if (isHireTab) {
        Toast.show('Please upload artwork or select a design to order this product', 'info');
        return;
    }

    const item = {
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: quantity,
        options: { ...window.selectedOptions },
        designId: document.getElementById('selected-design-id').value || null
    };

    // Capture Custom Dimensions if applicable
    for (const [key, val] of Object.entries(item.options)) {
        if (val === 'Custom size') {
            const w = document.getElementById('custom-width').value;
            const h = document.getElementById('custom-height').value;

            if (!w || !h) {
                Toast.show('Please enter valid dimensions for Custom Size', 'error');
                return;
            }
            // Update option value to include dims
            item.options[key] = `Custom size (${w}x${h}mm)`;
        }
    }

    DB.addToCart(item);

    // New Innovative Success Flow
    showSuccessModal();

    const headerBadge = document.getElementById('cart-badge-header');
    if (headerBadge) {
        const cart = DB.getCart();
        headerBadge.textContent = cart.length;
        headerBadge.classList.remove('scale-0');
    }
};

// --- Success Modal Logic ---
window.showSuccessModal = function () {
    const modal = document.getElementById('cart-success-modal');
    modal.classList.remove('hidden');

    // Confetti Explosion
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FCCB06', '#1F2937', '#ffffff']
    });


};

window.closeSuccessModal = function () {
    const modal = document.getElementById('cart-success-modal');
    modal.classList.add('hidden');


};



// File Upload Logic
window.handleFileUpload = function (input) {
    const file = input.files[0];
    if (!file) return;

    // Mock Upload
    Toast.show('Uploading ' + file.name + '...');

    // Show Preview
    const container = document.getElementById('upload-preview-container');
    const placeholder = document.getElementById('upload-placeholder');
    const thumb = document.getElementById('upload-thumbnail');
    const name = document.getElementById('upload-filename');

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => thumb.src = e.target.result;
        reader.readAsDataURL(file);
    } else {
        thumb.src = 'https://via.placeholder.com/150?text=PDF'; // Generic icon
    }

    name.textContent = file.name;
    container.classList.remove('hidden');
    placeholder.classList.add('hidden');
};

window.handleDrop = function (e) {
    e.preventDefault();
    e.target.classList.remove('border-primary', 'bg-blue-50');
    const file = e.dataTransfer.files[0];
    if (file) {
        // Reuse handleFileUpload structure or create manual trigger
        // For now just toast
        Toast.show('File dropped: ' + file.name);
    }
};

window.removeUpload = function () {
    document.getElementById('file-upload').value = '';
    const container = document.getElementById('upload-preview-container');
    const placeholder = document.getElementById('upload-placeholder');
    container.classList.add('hidden');
    placeholder.classList.remove('hidden');
};

window.switchTab = function (tabName) {
    // Update Buttons
    const btnUpload = document.getElementById('tab-upload');
    const btnSelect = document.getElementById('tab-select');
    const btnHire = document.getElementById('tab-hire');

    // Reset classes
    const inactiveClass = "pb-2 border-b-2 border-transparent text-gray-500 hover:text-secondary font-medium transition-colors whitespace-nowrap";
    // Check for flex/gap in Hire button if needed, but inactive class is generic
    // We'll just reset all to a base inactive state manually or strictly

    btnUpload.className = inactiveClass;
    btnSelect.className = inactiveClass;
    btnHire.className = inactiveClass + " flex items-center gap-2"; // Keep icon layout

    // Hide all content
    document.getElementById('content-upload').classList.add('hidden');
    document.getElementById('content-select').classList.add('hidden');
    document.getElementById('content-hire').classList.add('hidden');

    const activeClass = "pb-2 border-b-2 border-primary font-bold text-secondary transition-colors whitespace-nowrap";

    if (tabName === 'upload') {
        btnUpload.className = activeClass;
        document.getElementById('content-upload').classList.remove('hidden');
    } else if (tabName === 'select') {
        btnSelect.className = activeClass;
        document.getElementById('content-select').classList.remove('hidden');
        loadUserDesigns();
    } else if (tabName === 'hire') {
        btnHire.className = activeClass + " flex items-center gap-2";
        document.getElementById('content-hire').classList.remove('hidden');
    }
};

window.loadUserDesigns = function () {
    const container = document.getElementById('designs-list');
    const user = Auth.getUser();
    if (!user) {
        container.innerHTML = '<p class="col-span-2 text-sm text-gray-400 text-center py-4">Please log in to view designs</p>';
        return;
    }
    const designs = DB.getDesigns(user.email);
    if (designs.length === 0) {
        container.innerHTML = `
                <div class="col-span-2 text-center py-6">
                    <p class="text-sm text-gray-400 mb-3">No saved designs found</p>
                    <a href="my-designs.html" class="inline-block text-xs font-bold text-primary hover:text-yellow-600 transition-colors border border-primary px-4 py-2 rounded-lg hover:bg-yellow-50">
                        Go to My Designs
                    </a>
                </div>
            `;
        return;
    }

    container.innerHTML = designs.map(d => {
        const previewImg = d.preview || 'https://via.placeholder.com/300?text=Design+Preview'; // Fallback
        return `
            <div onclick="selectDesign('${d.id}')" class="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-primary transition-all">
                <img src="${previewImg}" class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span class="text-white font-bold text-xs">Select</span>
                </div>
            </div>
            `;
    }).join('');
};

window.selectDesign = function (id) {
    document.getElementById('selected-design-id').value = id;
    // Visual feedback
    const all = document.querySelectorAll('#designs-list > div');
    all.forEach(el => el.classList.remove('ring-4', 'ring-primary'));
    // Add ring to selected (simple logic, in real app easier with ref)
    Toast.show('Design Selected');
};

window.renderErrorState = function () {
    const main = document.querySelector('main');
    if (!main) return;

    main.innerHTML = `
        <div class="flex flex-col items-center justify-center py-20 px-4 text-center animate-fade-in-up">
            <div class="bg-red-50 text-red-500 rounded-full p-6 mb-6 shadow-sm">
                <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
            </div>
            <h1 class="text-4xl font-black text-secondary mb-4">Product Not Found</h1>
            <p class="text-gray-500 text-lg mb-8 max-w-md mx-auto">We couldn't find the product you're looking for. It might have been removed or the link is invalid.</p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md mx-auto">
                <a href="index.html#products" class="bg-primary text-secondary font-bold px-8 py-4 rounded-xl hover:bg-yellow-400 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex justify-center items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    View All Products
                </a>
                <a href="dashboard.html" class="bg-white border-2 border-gray-100 text-gray-700 font-bold px-8 py-4 rounded-xl hover:border-gray-300 transition-all flex justify-center items-center">
                    Dashboard
                </a>
            </div>
        </div>
    `;

    // Reset Breadcrumb if exists
    const breadcrumbEl = document.getElementById('breadcrumb-current');
    if (breadcrumbEl) breadcrumbEl.textContent = 'Not Found';

    document.title = 'Product Not Found - PrintHub';
};

window.renderWelcomeState = function () {
    const main = document.querySelector('main');
    if (!main) return;

    main.innerHTML = `
        <div class="flex flex-col items-center justify-center py-20 px-4 text-center animate-fade-in-up">
            <div class="bg-yellow-50 text-secondary rounded-full p-6 mb-6 shadow-sm">
                 <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
            </div>
            <h1 class="text-4xl font-black text-secondary mb-4">Select a Product</h1>
            <p class="text-gray-500 text-lg mb-8 max-w-md mx-auto">Welcome! To see product details, pricing, and customization options, please select a product from our catalog.</p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md mx-auto">
                <a href="index.html#products" class="bg-primary text-secondary font-bold px-8 py-4 rounded-xl hover:bg-yellow-400 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex justify-center items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                    Browse Catalog
                </a>
            </div>
        </div>
    `;

    const breadcrumbEl = document.getElementById('breadcrumb-current');
    if (breadcrumbEl) breadcrumbEl.textContent = 'Select Product';

    document.title = 'Select a Product - PrintHub';
};
