const db = require('./config/db');

async function debug() {
    try {
        const [rows] = await db.query('SELECT * FROM order_items ORDER BY id DESC LIMIT 5');
        console.log('Last 5 Order Items:', JSON.stringify(rows, null, 2));
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

debug();
