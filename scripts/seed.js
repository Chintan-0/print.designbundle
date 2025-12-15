const db = require('../config/db');

const initialProducts = [
    {
        "name": "Business Cards",
        "price": 1,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/businesscard.png",
        "description": "Complete corporate identity sets.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Square", "Rounded"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["450gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["SpotUv", "Gold", "Silver"] }])
    },
    {
        "name": "Invites & Cards",
        "price": 25,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2022/09/Screenshot-2023-12-09-at-5.59.54 PM.png",
        "description": "Custom greeting cards and invitations.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A5", "A6", "DL-Third-A4"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Speciality"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["None", "Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["None", "SpotUv", "Gold", "Silver"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Standard", "Luxury", "Red"] }])
    },
    {
        "name": "Flyers & Leaflets",
        "price": 25,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/flyer-1.jpeg",
        "description": "High-impact promotional handouts.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A7", "A6", "A5", "A4", "A3", "DL-Third-A4", "210mm", "148mm"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Gloss"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["150gsm", "250gsm", "350gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }])
    },
    {
        "name": "Menu",
        "price": 25,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/flyer.jpeg",
        "description": "High-impact promotional handouts.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A3", "A4", "A5", "DL-Third-A4"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Gloss"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["150gsm", "250gsm", "350gsm"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }])
    },
    {
        "name": "Postcards",
        "price": 25,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/postcards.png",
        "description": "Direct mail marketing essentials.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["A5", "A6"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Silk", "Uncoated", "Speciality"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["Postcard-Stock"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Single", "Double"] }, { "id": "lamination-type", "label": "Lamination Type", "type": "select", "choices": ["Matt", "Gloss", "Velvet"] }, { "id": "embellishment", "label": "Embellishment", "type": "select", "choices": ["SpotUv", "Gold", "Silver"] }])
    },
    {
        "name": "Paper Bags",
        "price": 25,
        "category": "Packaging",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/paperbag.png",
        "description": "Branded retail packaging solutions.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Small", "Medium", "Large", "XLarge"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Brown-Kraft", "White-Kraft"] }])
    },
    {
        "name": "Roller Banners",
        "price": 25,
        "category": "Marketing",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/rollerbanner.png",
        "description": "Portable retractable banner stands.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["2000x800mm", "2000x1000mm", "2000x1200mm", "2000x1500mm"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["350gsm"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Standard", "Premium"] }])
    },
    {
        "name": "Stickers",
        "price": 25,
        "category": "Stickers",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/stickers.png",
        "description": "Custom cut vinyl stickers and labels.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Custom size"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Semi", "Plastic", "Smooth"] }, { "id": "print-type", "label": "Print Type", "type": "select", "choices": ["Circle-Oval", "Custom", "Square", "Rounded"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Sheets"] }])
    },
    {
        "name": "Banners",
        "price": 25,
        "category": "Advertising",
        "image": "https://designbundle.co.uk/wp-content/uploads/2025/12/banner.jpeg", "description": "Large format vinyl banners for events.",
        "options": JSON.stringify([{ "id": "quantity", "label": "Quantity", "type": "select", "choices": ["100", "250", "500", "1000"] }, { "id": "paper-size", "label": "Paper Size", "type": "select", "choices": ["Custom size"] }, { "id": "paper-type", "label": "Paper Type", "type": "select", "choices": ["Vinyl", "Flex"] }, { "id": "paper-weight", "label": "Paper Weight", "type": "select", "choices": ["450gsm"] }, { "id": "additional-finishing", "label": "Additional Finishing", "type": "select", "choices": ["Hem - only"] }])
    }
];

async function seedProducts() {
    try {
        console.log('Clearing existing products...');
        // Disable FK checks to allow truncation
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.query('TRUNCATE TABLE products');
        await db.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('Seeding products...');
        for (const product of initialProducts) {
            await db.query(
                'INSERT INTO products (name, price, category, image, description, options) VALUES (?, ?, ?, ?, ?, ?)',
                [product.name, product.price, product.category, product.image, product.description, product.options]
            );
        }

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seedProducts();
