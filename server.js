const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

// DEBUG ENV VARS
console.log('--- SERVER STARTING ---');
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD Loaded?', process.env.DB_PASSWORD ? "YES" : "NO");
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('-----------------------');

const app = express();
const PORT = process.env.PORT || 3000;

// Database Connection
const db = require('./config/db');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 1. Static Files (CSS, JS, Images) - served first for performance
app.use(express.static(path.join(__dirname, 'public')));


// --- API Routes (High Priority) ---

// Helper: Hash Password (SHA256)
const crypto = require('crypto');
const hashPassword = (password) => {
    return crypto.createHash('sha256').update(password).digest('hex');
};

// Health Check
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1');
        res.json({ status: 'ok', db: 'connected' });
    } catch (err) {
        console.error('DB Health Check Failed:', err);
        res.status(500).json({ status: 'error', db: 'disconnected' });
    }
});

// Debug: DB Connection Test
app.get('/api/debug-db', async (req, res) => {
    try {
        const connection = await db.getConnection();
        const [rows] = await connection.query('SELECT DATABASE() as dbName, USER() as dbUser');
        connection.release();
        res.json({
            status: 'success',
            message: 'Database Connected Successfully',
            details: rows[0],
            env: {
                host: process.env.DB_HOST || 'default (localhost)',
                user: process.env.DB_USER,
                db: process.env.DB_NAME
            }
        });
    } catch (err) {
        res.status(500).json({
            status: 'error',
            message: 'Database Connection Failed',
            error: err.message,
            code: err.code,
            env: {
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                db: process.env.DB_NAME
            }
        });
    }
});

// Products API
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM products');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/products', async (req, res) => {
    const { name, price, description, category, image, options } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO products (name, price, description, category, image, options) VALUES (?, ?, ?, ?, ?, ?)',
            [name, price, description, category, image, JSON.stringify(options || [])]
        );
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/products/:id', async (req, res) => {
    const { name, price, description, category, image, options } = req.body;
    try {
        await db.query(
            'UPDATE products SET name=?, price=?, description=?, category=?, image=?, options=? WHERE id=?',
            [name, price, description, category, image, JSON.stringify(options || []), req.params.id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Orders API
// --------------------------------------------------------

// 1. Create Order
app.post('/api/orders', async (req, res) => {
    const { userId, total, items, shipping, guestEmail } = req.body;
    // Note: userId can be null for guest checkout (future feature), currently mostly Auth required.

    if (!items || items.length === 0) return res.status(400).json({ error: 'No items in order' });

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Resolve User ID if it's an email (legacy/frontend compatibility)
        let finalUserId = userId;
        if (typeof userId === 'string' && userId.includes('@')) {
            const [users] = await connection.query('SELECT id FROM users WHERE email = ?', [userId]);
            if (users.length > 0) {
                finalUserId = users[0].id;
            } else {
                // User not found? Treat as Guest or error? 
                // For now, if we can't find the user, let's set it to NULL (Guest) or fail?
                // Given the constraint, if we pass a string it fails. So we MUST set it to NULL or find the ID.
                finalUserId = null;
            }
        }

        // A. Create Order
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total, status, shipping_details, created_at) VALUES (?, ?, "Processing", ?, NOW())',
            [finalUserId || null, total, JSON.stringify(shipping || {})]
        );
        const orderId = orderResult.insertId;

        // B. Create Order Items
        for (const item of items) {
            // Handle mismatched existing carts (productId vs id)
            const pId = item.id || item.productId;
            await connection.query(
                'INSERT INTO order_items (order_id, product_id, product_name, quantity, price, selected_options) VALUES (?, ?, ?, ?, ?, ?)',
                [orderId, pId, item.name || 'Unknown Product', item.quantity, item.price, JSON.stringify(item.options || {})]
            );
        }

        await connection.commit();
        res.json({ success: true, id: orderId, message: 'Order created successfully' });

    } catch (err) {
        await connection.rollback();
        console.error('Order Creation Error:', err);
        res.status(500).json({ error: 'Failed to create order: ' + err.message });
    } finally {
        connection.release();
    }
});

// 2. Get All Orders (Admin)
app.get('/api/orders', async (req, res) => {
    try {
        // Fetch orders with user details (and shipping details)
        const [orders] = await db.query(`
            SELECT o.*, u.name as user_name, u.email as user_email 
            FROM orders o 
            LEFT JOIN users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC
        `);

        for (const order of orders) {
            const [items] = await db.query(`
                SELECT oi.*, p.name, p.image 
                FROM order_items oi 
                LEFT JOIN products p ON oi.product_id = p.id 
                WHERE oi.order_id = ?
            `, [order.id]);
            // Parse items options
            order.items = items.map(item => {
                let opts = {};
                if (typeof item.selected_options === 'string') {
                    try { opts = JSON.parse(item.selected_options); } catch (e) { }
                } else if (item.selected_options) {
                    opts = item.selected_options; // Already object if driver handles it
                }
                return { ...item, options: opts };
            });

            // Parse JSON fields
            if (typeof order.shipping_details === 'string') {
                try { order.shipping = JSON.parse(order.shipping_details); } catch (e) { }
            } else {
                order.shipping = order.shipping_details;
            }
            // Backwards compatibility for frontend property name
            order.date = order.created_at;

            // Ensure total is number
            order.total = Number(order.total);
        }

        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Get User Orders
app.get('/api/orders/user/:email', async (req, res) => {
    const email = req.params.email;
    if (!email) return res.status(400).json({ error: 'Email required' });

    try {
        // Find User ID first (optional, or join)
        const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.json([]); // No user, no orders (or guest logic)

        const userId = users[0].id;

        const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);

        for (const order of orders) {
            const [items] = await db.query(`
                SELECT oi.*, p.name, p.image 
                FROM order_items oi 
                LEFT JOIN products p ON oi.product_id = p.id 
                WHERE oi.order_id = ?
            `, [order.id]);
            // Parse items options
            order.items = items.map(item => {
                let opts = {};
                if (typeof item.selected_options === 'string') {
                    try { opts = JSON.parse(item.selected_options); } catch (e) { }
                } else if (item.selected_options) {
                    opts = item.selected_options;
                }
                return { ...item, options: opts };
            });

            if (typeof order.shipping_details === 'string') {
                try { order.shipping = JSON.parse(order.shipping_details); } catch (e) { }
            } else {
                order.shipping = order.shipping_details;
            }
            order.date = order.created_at;
            order.total = Number(order.total);
        }

        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Update Status (Admin)
app.put('/api/orders/:id/status', async (req, res) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Auth API
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

    try {
        const hashedPassword = hashPassword(password);
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role, joined) VALUES (?, ?, ?, "user", NOW())',
            [name, email.toLowerCase(), hashedPassword]
        );

        // Return user info (excluding password)
        res.json({
            success: true,
            user: { id: result.insertId, name, email: email.toLowerCase(), role: 'user' }
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Email already registered' });
        }
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    try {
        const hashedPassword = hashPassword(password);
        const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ? AND password = ?',
            [email.toLowerCase(), hashedPassword]
        );

        if (rows.length > 0) {
            const user = rows[0];
            delete user.password;
            res.json({ success: true, user });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, name, email, role, joined FROM users ORDER BY joined DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- Explicit Page Routes (Fixes Routing Issues) ---
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/product', (req, res) => res.sendFile(path.join(__dirname, 'public', 'product.html')));
app.get('/cart', (req, res) => res.sendFile(path.join(__dirname, 'public', 'cart.html')));
app.get('/checkout', (req, res) => res.sendFile(path.join(__dirname, 'public', 'checkout.html')));


// --- Fallback & Catch-all ---

// Clean URL Middleware (Backup for other files)
app.use((req, res, next) => {
    if (path.extname(req.path) === '' && req.path !== '/') {
        const possibleFile = path.join(__dirname, 'public', req.path + '.html');
        // Simple file existence check
        const fs = require('fs');
        try {
            if (fs.existsSync(possibleFile)) {
                return res.sendFile(possibleFile);
            }
        } catch (e) {
            // ignore
        }
    }
    next();
});

// Final Catch-all (for SPA-like behavior or homepage)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
