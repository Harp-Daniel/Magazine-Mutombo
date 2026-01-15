const { pool } = require('./database');

async function migrate() {
    try {
        const connection = await pool.getConnection();
        console.log('🔌 Connected to database');

        try {
            // Check if columns exist first to avoid errors
            const [columns] = await connection.query(`SHOW COLUMNS FROM interviews LIKE 'category_id'`);

            if (columns.length === 0) {
                console.log('Adding category_id column...');
                await connection.query(`
                    ALTER TABLE interviews 
                    ADD COLUMN category_id INT,
                    ADD CONSTRAINT fk_interview_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
                `);
                console.log('✅ category_id added');
            } else {
                console.log('ℹ️ category_id already exists');
            }

            const [featCols] = await connection.query(`SHOW COLUMNS FROM interviews LIKE 'is_featured'`);
            if (featCols.length === 0) {
                console.log('Adding is_featured column...');
                await connection.query(`
                    ALTER TABLE interviews 
                    ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;
                `);
                // Adding indexes separately to be safe
                await connection.query(`
                    CREATE INDEX idx_interview_category ON interviews(category_id);
                `);
                await connection.query(`
                    CREATE INDEX idx_interview_featured ON interviews(is_featured);
                `);
                console.log('✅ is_featured added');
            } else {
                console.log('ℹ️ is_featured already exists');
            }

        } catch (err) {
            console.error('❌ Error during migration:', err);
        } finally {
            connection.release();
            process.exit(0);
        }
    } catch (error) {
        console.error('❌ Connection failed:', error);
        process.exit(1);
    }
}

migrate();
