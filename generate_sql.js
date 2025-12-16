const fs = require('fs');

try {
    const raw = fs.readFileSync('products_backup.json', 'utf8');
    const products = JSON.parse(raw);

    let sql = `/* Product Data Dump */\n\n`;
    sql += `DELETE FROM products; -- Clear existing entries just in case\n`;
    sql += `ALTER TABLE products AUTO_INCREMENT = 1;\n\n`;

    for (const p of products) {
        // Handle Options formatting for SQL
        let opts = '{}';
        if (p.options) {
            opts = JSON.stringify(p.options).replace(/'/g, "\\'"); // escape single quotes
        }

        const name = (p.name || '').replace(/'/g, "\\'");
        const desc = (p.description || '').replace(/'/g, "\\'");
        const cat = (p.category || '').replace(/'/g, "\\'");
        const img = (p.image || '').replace(/'/g, "\\'");
        const price = p.price || 0;
        const bs = p.bestseller ? 1 : 0;

        sql += `INSERT INTO products (name, description, price, category, image, bestseller, options) VALUES ('${name}', '${desc}', ${price}, '${cat}', '${img}', ${bs}, '${opts}');\n`;
    }

    fs.writeFileSync('data_dump.sql', sql);
    console.log('Success: data_dump.sql created with ' + products.length + ' products.');

} catch (e) {
    console.error('Failed:', e.message);
}
