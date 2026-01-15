const { pool } = require('./database');

const categories = [
    { name: 'Global Impact', slug: 'global-impact' },
    { name: 'Technologie', slug: 'technologie' },
    { name: 'Santé', slug: 'sante' },
    { name: 'Entreprise', slug: 'entreprise' },
    { name: 'Style Life', slug: 'style-life' }
];

async function seedCategories() {
    console.log('🌱 Seeding categories...');
    try {
        const connection = await pool.getConnection();

        for (const cat of categories) {
            // Check if exists
            const [rows] = await connection.query('SELECT id FROM categories WHERE slug = ?', [cat.slug]);
            if (rows.length === 0) {
                await connection.query('INSERT INTO categories (name, slug) VALUES (?, ?)', [cat.name, cat.slug]);
                console.log(`✅ Created category: ${cat.name}`);
            } else {
                console.log(`ℹ️ Category already exists: ${cat.name}`);
            }
        }

        connection.release();
        console.log('✨ Categories seeded successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding categories:', error);
        process.exit(1);
    }
}

seedCategories();
