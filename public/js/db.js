const DB = {
    // Initial Seed Data (Product Catalog from CSV)
    initialProducts: [{ "id": 1, "name": "Business Cards", "price": 1, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/businesscard.png", "description": "Complete corporate identity sets.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Square", "Rounded"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["450gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["SpotUv", "Gold", "Silver"] }] }, { "id": 2, "name": "Invites & Cards", "price": 25, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2022/09/Screenshot-2023-12-09-at-5.59.54 PM.png", "description": "Custom greeting cards and invitations.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A5", "A6", "DL-Third-A4"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Speciality"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["None", "Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["None", "SpotUv", "Gold", "Silver"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Standard", "Luxury", "Red"] }] }, { "id": 4, "name": "Flyers & Leaflets", "price": 25, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/flyer-1.jpeg", "description": "High-impact promotional handouts.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A7", "A6", "A5", "A4", "A3", "DL-Third-A4", "210mm", "148mm"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Gloss"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["150gsm", "250gsm", "350gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }] }, { "id": 6, "name": "Menu", "price": 25, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/flyer.jpeg", "description": "High-impact promotional handouts.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A3", "A4", "A5", "DL-Third-A4"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Gloss"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["150gsm", "250gsm", "350gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }] }, { "id": 7, "name": "Postcards", "price": 25, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/postcards.png", "description": "Direct mail marketing essentials.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A5", "A6"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Speciality"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["Postcard-Stock"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["SpotUv", "Gold", "Silver"] }] }, { "id": 8, "name": "Paper Bags", "price": 25, "category": "Packaging", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/paperbag.png", "description": "Branded retail packaging solutions.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Small", "Medium", "Large", "XLarge"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Brown-Kraft", "White-Kraft"] }] }, { "id": 9, "name": "Roller Banners", "price": 25, "category": "Marketing", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/rollerbanner.png", "description": "Portable retractable banner stands.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["2000x800mm", "2000x1000mm", "2000x1200mm", "2000x1500mm"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["350gsm"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Standard", "Premium"] }] }, { "id": 10, "name": "Stickers", "price": 25, "category": "Stickers", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/stickers.png", "description": "Custom cut vinyl stickers and labels.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Custom size"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Semi", "Plastic", "Smooth"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Circle-Oval", "Custom", "Square", "Rounded"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Sheets"] }] }, { "id": 11, "name": "Banners", "price": 25, "category": "Advertising", "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/banner.jpeg", "description": "Large format vinyl banners for events.", "options": [{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Custom size"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Vinyl", "Flex"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["450gsm"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Hem - only"] }] }],

    initialDesigns: [],

    init: function () {
        if (!localStorage.getItem('products')) {
            localStorage.setItem('products', JSON.stringify(this.initialProducts));
        }

        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }
        if (!localStorage.getItem('designs')) {
            localStorage.setItem('designs', JSON.stringify(this.initialDesigns));
        }
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
    },

    // --- Persistence Methods ---
    getProducts: async function () {
        try {
            const response = await fetch('/api/products');
            if (!response.ok) throw new Error('Failed to fetch products');
            return await response.json();
        } catch (error) {
            console.error('DB Error:', error);
            return [];
        }
    },

    getProductById: async function (id) {
        try {
            const response = await fetch(`/api/products/${id}`);
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error('DB Error:', error);
            return null;
        }
    },

    saveProduct: async function (product) {
        try {
            let method = 'POST';
            let url = '/api/products';

            // If strictly updating an existing persistent ID (not a timestamp unless migrated)
            // But simplify: If ID exists, assume Update. If Backend returns 404 (or we decide logic), handle it.
            // For now: Simple toggle. If we passed an ID, we UPDATE. 
            // Note: Admin panel generates Date.now() for new products. We should IGNORE that for POST.
            // We'll fix Admin panel to pass null for new items.

            if (product.id && product.id.toString().length < 13) {
                // Heuristic: Auto-increment IDs are short. Timestamps (13 chars) are likely temp.
                // This prevents trying to UPDATE a non-existent timestamp ID.
                method = 'PUT';
                url = `/api/products/${product.id}`;
            }

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });

            if (!response.ok) throw new Error('Failed to save');
            return true;
        } catch (error) {
            console.error('DB Error:', error);
            return false;
        }
    },

    deleteProduct: async function (id) {
        try {
            await fetch(`/api/products/${id}`, { method: 'DELETE' });
            return true;
        } catch (error) {
            console.error('DB Error:', error);
            return false;
        }
    },

    getCart: function () {
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
        let cart = JSON.parse(localStorage.getItem('cart')) || [];

        // Sanitize: Filter out corruption (NaN prices)
        const initialLen = cart.length;
        cart = cart.filter(item => item && !isNaN(item.price) && item.price !== null);

        if (cart.length !== initialLen) {
            console.warn('DB: Cleaned corrupted cart items.');
            localStorage.setItem('cart', JSON.stringify(cart));
        }
        return cart;
    },

    addToCart: function (item) {
        const cart = this.getCart();
        const newItem = {
            ...item,
            cartId: Date.now(), // Unique ID for cart item (in case of duplicates with diff options)
            dateAdded: new Date().toISOString()
        };
        cart.push(newItem);
        localStorage.setItem('cart', JSON.stringify(cart));
        return cart;
    },

    getCartCount: function () {
        return this.getCart().length;
    },

    getOrders: async function (userId) {
        try {
            const url = userId ? `/api/orders/user/${userId}` : '/api/orders';
            const response = await fetch(url);
            if (!response.ok) return [];
            return await response.json();
        } catch (error) {
            console.error('DB Error:', error);
            return [];
        }
    },

    createOrder: async function (userId, items, total, shippingDetails) {
        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, items, total, shipping: shippingDetails })
            });

            if (!response.ok) throw new Error('Order creation failed');

            this.clearCart();
            return await response.json(); // Returns { success: true, id: ... }
        } catch (error) {
            console.error('DB Error:', error);
            return null;
        }
    },

    updateOrderStatus: async function (orderId, newStatus) {
        try {
            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            return response.ok;
        } catch (error) {
            console.error('DB Error:', error);
            return false;
        }
    },

    deleteOrder: function (orderId) {
        this.init();
        let orders = JSON.parse(localStorage.getItem('orders'));
        const initialLength = orders.length;
        orders = orders.filter(o => o.id !== orderId);
        if (orders.length !== initialLength) {
            localStorage.setItem('orders', JSON.stringify(orders));
            return true;
        }
        return false;
    },

    clearCart: function () {
        localStorage.setItem('cart', JSON.stringify([]));
    },

    // Design Methods
    getDesigns: function (userId) {
        this.init();
        const designs = JSON.parse(localStorage.getItem('designs'));
        return designs.filter(d => !userId || (d.userId && d.userId.toLowerCase() === userId.toLowerCase()));
    },

    saveDesign: function (userId, name) {
        this.init();
        const designs = JSON.parse(localStorage.getItem('designs'));
        const newDesign = {
            id: Date.now(),
            userId: userId,
            name: name,
            date: new Date().toISOString(),
            status: 'Draft'
        };
        designs.unshift(newDesign);
        localStorage.setItem('designs', JSON.stringify(designs));
        return newDesign;
    },

    deleteDesign: function (id) {
        this.init();
        let designs = JSON.parse(localStorage.getItem('designs'));
        designs = designs.filter(d => d.id !== parseInt(id) && d.id !== id); // Handle string/number ID mismatch
        localStorage.setItem('designs', JSON.stringify(designs));
        return true;
    },

    updateUser: function (email, newDetails) {
        this.init();
        let users = JSON.parse(localStorage.getItem('printhub_users')) || [];
        const index = users.findIndex(u => u.email === email);
        if (index !== -1) {
            users[index] = { ...users[index], ...newDetails };
            localStorage.setItem('printhub_users', JSON.stringify(users));
            return true;
        }
        return false;
    }
};

window.DB = DB;
