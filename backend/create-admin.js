const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDefaultAdmin() {
    try {
        // Créer la connexion à la base de données
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME || 'magazine_db'
        });

        console.log('Connexion à la base de données réussie');

        // Hasher le mot de passe
        const password = 'admin123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('Mot de passe hashé:', hashedPassword);

        // Insérer l'admin
        const [result] = await connection.execute(
            `INSERT INTO admins (username, email, password, full_name, role) 
             VALUES (?, ?, ?, ?, ?)`,
            ['admin', 'admin@magazinerdc.com', hashedPassword, 'Administrateur', 'super_admin']
        );

        console.log('✅ Admin créé avec succès !');
        console.log('ID:', result.insertId);
        console.log('\n=== IDENTIFIANTS DE CONNEXION ===');
        console.log('Username: admin');
        console.log('Password: admin123');
        console.log('================================\n');

        await connection.end();
    } catch (error) {
        console.error('❌ Erreur:', error.message);
        process.exit(1);
    }
}

createDefaultAdmin();
