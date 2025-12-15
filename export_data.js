const fs = require('fs');
const db = require('./config/db');

async function exportData() {
    try {
        let sql = `/* PrintHub Data Export */\n\n`;

        // 1. Users
        const [users] = await db.query('SELECT * FROM users');
        sql += `-- Users \n`;
        for (const u of users) {
            sql += `INSERT INTO users (id, name, email, password, role, joined) VALUES (${db.escape(u.id)}, ${db.escape(u.name)}, ${db.escape(u.email)}, ${db.escape(u.password)}, ${db.escape(u.role)}, ${db.escape(u.joined)});\n`;
        }
        sql += `\n`;

        // 2. Products
        const [products] = await db.query('SELECT * FROM products');
        sql += `-- Products \n`;
        for (const p of products) {
            // Check for options column existence or use {}
            const opts = p.options || '{}'; // It's usually a string or object depending on driver config
            const optsVal = (typeof opts === 'object') ? JSON.stringify(opts) : opts;

            sql += `INSERT INTO products (id, name, description, price, category, image, bestseller, options) VALUES (${db.escape(p.id)}, ${db.escape(p.name)}, ${db.escape(p.description)}, ${db.escape(p.price)}, ${db.escape(p.category)}, ${db.escape(p.image)}, ${db.escape(p.bestseller)}, ${db.escape(optsVal)});\n`;
        }
        sql += `\n`;

        // 3. Orders (Ignore for now or include? Let's include)
        const [orders] = await db.query('SELECT * FROM orders');
        sql += `-- Orders \n`;
        for (const o of orders) {
            const ship = (typeof o.shipping_details === 'object') ? JSON.stringify(o.shipping_details) : o.shipping_details;
            sql += `INSERT INTO orders (id, user_id, total, status, shipping_details, created_at) VALUES (${db.escape(o.id)}, ${db.escape(o.user_id)}, ${db.escape(o.total)}, ${db.escape(o.status)}, ${db.escape(ship)}, ${db.escape(o.created_at)});\n`;
        }
        sql += `\n`;

        // 4. Order Items
        const [items] = await db.query('SELECT * FROM order_items');
        sql += `-- Order Items \n`;
        for (const i of items) {
            // Handle product_name column if it exists (which we added)
            const pName = i.product_name || null;

            // Dynamic query construction based on known columns is safer, but hardcoding for known schema:
            // We added product_name recently.

            const sel = (typeof i.selected_options === 'object') ? JSON.stringify(i.selected_options) : i.selected_options;

            if (i.product_name !== undefined) {
                sql += `INSERT INTO order_items (id, order_id, product_id, product_name, quantity, price, selected_options) VALUES (${db.escape(i.id)}, ${db.escape(i.order_id)}, ${db.escape(i.product_id)}, ${db.escape(pName)}, ${db.escape(i.quantity)}, ${db.escape(i.price)}, ${db.escape(sel)});\n`;
            } else {
                sql += `INSERT INTO order_items (id, order_id, product_id, quantity, price, selected_options) VALUES (${db.escape(i.id)}, ${db.escape(i.order_id)}, ${db.escape(i.product_id)}, ${db.escape(i.quantity)}, ${db.escape(i.price)}, ${db.escape(sel)});\n`;
            }
        }

        fs.writeFileSync('data_dump.sql', sql);
        console.log('Data exported to data_dump.sql');
        process.exit(0);

    } catch (err) {
        console.error('Export failed:', err);
        process.exit(1);
    }
}

exportData();
