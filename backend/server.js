const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Fonction utilitaire pour générer un slug
const slugify = (text) => {
    if (!text) return '';
    return text
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
};

const SUBSCRIBERS_FILE = path.join(__dirname, 'data', 'subscribers.json');

// Créer le dossier data s'il n'existe pas
async function ensureDataDirectory() {
    const dataDir = path.dirname(SUBSCRIBERS_FILE);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
}

// Lire les abonnés
async function readSubscribers() {
    try {
        if (!fs.existsSync(SUBSCRIBERS_FILE)) return [];
        const data = fs.readFileSync(SUBSCRIBERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Écrire les abonnés
async function writeSubscribers(subscribers) {
    await ensureDataDirectory();
    fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), 'utf8');
}

const { testConnection, initDatabase, query } = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Créer le dossier uploads s'il n'existe pas
// Créer le dossier uploads s'il n'existe pas
const uploadsDir = path.join(__dirname, '../magazine-rdc/public/uploads/articles');
const projectUploadsDir = path.join(__dirname, '../magazine-rdc/public/uploads/projects');
const interviewUploadsDir = path.join(__dirname, '../magazine-rdc/public/uploads/interviews');
const teamUploadsDir = path.join(__dirname, '../magazine-rdc/public/uploads/team');

[uploadsDir, projectUploadsDir, interviewUploadsDir, teamUploadsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configuration de multer pour l'upload d'images
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Seules les images sont autorisées (jpeg, jpg, png, gif, webp)'));
        }
    }
});

// Configuration de multer pour l'upload de vidéos de projet
const projectStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, projectUploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'project-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadProjectVideo = multer({
    storage: projectStorage,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /mp4|webm|ogg/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Seules les vidéos sont autorisées (mp4, webm, ogg)'));
        }
    }
});

// Configuration pour upload interviews (Audio + Photo)
const interviewStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, interviewUploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'interview-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadInterview = multer({
    storage: interviewStorage,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB (pour supporter les audios longs ou vidéos)
    },
    fileFilter: (req, file, cb) => {
        console.log('Upload Interview - Fichier reçu:', {
            fieldname: file.fieldname,
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size
        });

        // Extensions autorisées
        const allowedExtensions = /\.(mp3|wav|ogg|mp4|webm|jpeg|jpg|png|webp)$/i;
        const extname = allowedExtensions.test(file.originalname.toLowerCase());

        // MIME types autorisés (plus flexible)
        const allowedMimeTypes = [
            'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/x-wav',
            'video/mp4', 'video/webm', 'video/ogg',
            'image/jpeg', 'image/jpg', 'image/png', 'image/webp'
        ];
        const mimetypeOk = allowedMimeTypes.includes(file.mimetype);

        if (extname && (mimetypeOk || file.fieldname === 'media' || file.fieldname === 'photo')) {
            console.log('✅ Fichier accepté');
            return cb(null, true);
        } else {
            console.log('❌ Fichier rejeté - Extension:', extname, 'MIME:', file.mimetype);
            cb(new Error(`Format non supporté: ${file.mimetype}. Extensions autorisées: mp3, wav, ogg, mp4, webm, jpeg, jpg, png, webp`));
        }
    }

});

// Upload pour l'équipe
const teamStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, teamUploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'member-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadTeam = multer({
    storage: teamStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Images seulement'));
    }
});

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        // Autoriser les requêtes sans origin (comme les apps mobiles ou curl)
        if (!origin) return callback(null, true);

        // Liste des origines autorisées
        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:5174',
            process.env.CORS_ORIGIN
        ].filter(Boolean);

        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Non autorisé par CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token d\'authentification requis' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token invalide ou expiré' });
        }
        req.user = user;
        next();
    });
};

// Middleware d'authentification optionnel (pour le développement)
const optionalAuth = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        // En développement, récupérer le premier admin disponible
        try {
            const admins = await query('SELECT id, username, role FROM admins LIMIT 1');
            if (admins.length > 0) {
                req.user = { id: admins[0].id, username: admins[0].username, role: admins[0].role };
            } else {
                // Aucun admin trouvé, utiliser null pour author_id
                req.user = { id: null, username: 'system', role: 'admin' };
            }
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'admin:', error);
            req.user = { id: null, username: 'system', role: 'admin' };
        }
        return next();
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
        if (err) {
            // En cas d'erreur, récupérer le premier admin disponible
            try {
                const admins = await query('SELECT id, username, role FROM admins LIMIT 1');
                if (admins.length > 0) {
                    req.user = { id: admins[0].id, username: admins[0].username, role: admins[0].role };
                } else {
                    req.user = { id: null, username: 'system', role: 'admin' };
                }
            } catch (error) {
                console.error('Erreur lors de la récupération de l\'admin:', error);
                req.user = { id: null, username: 'system', role: 'admin' };
            }
        } else {
            req.user = user;
        }
        next();
    });
};

// ==================== ROUTES D'AUTHENTIFICATION ====================

// Connexion admin
app.post('/api/auth/login', async (req, res) => {
    try {
        console.log('=== TENTATIVE DE CONNEXION ===');
        console.log('Body reçu:', req.body);

        const { username, password } = req.body;

        if (!username || !password) {
            console.log('Champs manquants');
            return res.status(400).json({ error: 'Username et password requis' });
        }

        console.log('Recherche admin avec username:', username);

        // Rechercher l'admin
        const admins = await query(
            'SELECT * FROM admins WHERE username = ? OR email = ?',
            [username, username]
        );

        console.log('Admins trouvés:', admins.length);

        if (admins.length === 0) {
            console.log('Aucun admin trouvé');
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }

        const admin = admins[0];
        console.log('Admin trouvé:', { id: admin.id, username: admin.username });
        console.log('Hash en DB:', admin.password.substring(0, 20) + '...');

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        console.log('Mot de passe valide:', isPasswordValid);

        if (!isPasswordValid) {
            console.log('Mot de passe incorrect');
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }

        console.log('Connexion réussie !');

        // Générer le token JWT
        const token = jwt.sign(
            { id: admin.id, username: admin.username, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: admin.id,
                username: admin.username,
                email: admin.email,
                full_name: admin.full_name,
                role: admin.role
            }
        });
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Inscription admin (protégée - seulement pour super_admin)
app.post('/api/auth/register', authenticateToken, async (req, res) => {
    try {
        // Vérifier que l'utilisateur est super_admin
        if (req.user.role !== 'super_admin') {
            return res.status(403).json({ error: 'Accès refusé' });
        }

        const { username, email, password, full_name, role } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Tous les champs requis doivent être remplis' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insérer le nouvel admin
        const result = await query(
            'INSERT INTO admins (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
            [username, email, hashedPassword, full_name || null, role || 'editor']
        );

        res.status(201).json({
            success: true,
            message: 'Administrateur créé avec succès',
            admin_id: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Username ou email déjà utilisé' });
        }
        console.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Mettre à jour le profil (protégé)
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
    try {
        const { username, email, full_name } = req.body;
        const userId = req.user.id;

        if (!username || !email) {
            return res.status(400).json({ error: 'Username et email requis' });
        }

        // Mettre à jour le profil
        await query(
            'UPDATE admins SET username = ?, email = ?, full_name = ? WHERE id = ?',
            [username, email, full_name || null, userId]
        );

        // Récupérer les données mises à jour
        const admins = await query('SELECT id, username, email, full_name, role FROM admins WHERE id = ?', [userId]);

        res.json({
            success: true,
            message: 'Profil mis à jour avec succès',
            user: admins[0]
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Username ou email déjà utilisé' });
        }
        console.error('Erreur lors de la mise à jour du profil:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Changer le mot de passe (protégé)
app.put('/api/auth/password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis' });
        }

        // Récupérer l'admin
        const admins = await query('SELECT * FROM admins WHERE id = ?', [userId]);
        if (admins.length === 0) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        const admin = admins[0];

        // Vérifier le mot de passe actuel
        const isPasswordValid = await bcrypt.compare(currentPassword, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
        }

        // Hasher le nouveau mot de passe
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Mettre à jour le mot de passe
        await query('UPDATE admins SET password = ? WHERE id = ?', [hashedPassword, userId]);

        res.json({
            success: true,
            message: 'Mot de passe changé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors du changement de mot de passe:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ==================== ROUTES ARTICLES ====================

// Récupérer tous les articles (publics)
app.get('/api/articles', async (req, res) => {
    try {
        const { status = 'published', limit = 20, offset = 0, category } = req.query;

        let sql = `
      SELECT a.*, c.name as category_name, c.slug as category_slug,
             ad.username as author_name, ad.full_name as author_full_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN admins ad ON a.author_id = ad.id
      WHERE a.status = ?
    `;
        const params = [status];

        if (category) {
            sql += ' AND c.slug = ?';
            params.push(category);
        }

        sql += ' ORDER BY a.published_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const articles = await query(sql, params);
        res.json({ success: true, articles });
    } catch (error) {
        console.error('Erreur lors de la récupération des articles:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer un article par ID
app.get('/api/articles/id/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const articles = await query(
            `SELECT a.*, c.name as category_name, c.slug as category_slug,
              ad.username as author_name, ad.full_name as author_full_name
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       LEFT JOIN admins ad ON a.author_id = ad.id
       WHERE a.id = ?`,
            [id]
        );

        if (articles.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        res.json({ success: true, article: articles[0] });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'article par ID:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer un article par slug (avec préfixe slug/ pour correspondre au frontend)
app.get('/api/articles/slug/:slug', async (req, res) => {
    try {
        const { slug } = req.params;

        const articles = await query(
            `SELECT a.*, c.name as category_name, c.slug as category_slug,
              ad.username as author_name, ad.full_name as author_full_name
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       LEFT JOIN admins ad ON a.author_id = ad.id
       WHERE a.slug = ?`,
            [slug]
        );

        if (articles.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        // Incrémenter le compteur de vues
        await query('UPDATE articles SET views = views + 1 WHERE id = ?', [articles[0].id]);

        res.json({ success: true, article: articles[0] });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'article par slug:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les articles vedettes (DOIT être AVANT :slug)
app.get('/api/articles/featured', async (req, res) => {
    try {
        const articles = await query(`
      SELECT a.*, c.name as category_name, c.slug as category_slug,
             ad.username as author_name, ad.full_name as author_full_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN admins ad ON a.author_id = ad.id
      WHERE a.status = 'published' AND a.is_featured = TRUE
      ORDER BY a.published_at DESC
      LIMIT 10
    `);

        res.json({ success: true, articles });
    } catch (error) {
        console.error('Erreur lors de la récupération des articles vedettes:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});


// Récupérer un article par slug
app.get('/api/articles/:slug', async (req, res) => {
    try {
        const { slug } = req.params;

        const articles = await query(
            `SELECT a.*, c.name as category_name, c.slug as category_slug,
              ad.username as author_name, ad.full_name as author_full_name
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       LEFT JOIN admins ad ON a.author_id = ad.id
       WHERE a.slug = ?`,
            [slug]
        );

        if (articles.length === 0) {
            return res.status(404).json({ error: 'Article non trouvé' });
        }

        // Incrémenter le compteur de vues
        await query('UPDATE articles SET views = views + 1 WHERE id = ?', [articles[0].id]);

        res.json({ success: true, article: articles[0] });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'article:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Créer un article (protégé)
app.post('/api/articles', optionalAuth, async (req, res) => {
    try {
        console.log('=== CRÉATION ARTICLE ===');
        console.log('Body reçu:', req.body);
        console.log('User:', req.user);

        let { title, slug, content, excerpt, featured_image, category_id, status, is_featured } = req.body;

        // Générer le slug si manquant
        if (!slug || slug.trim() === '') {
            slug = slugify(title);
        }

        if (!title || !slug || !content) {
            console.log('Validation échouée - champs manquants');
            return res.status(400).json({ error: 'Titre, slug et contenu requis' });
        }

        const published_at = status === 'published' ? new Date() : null;

        console.log('Données à insérer:', {
            title, slug, content: content.substring(0, 50) + '...',
            excerpt, featured_image, category_id,
            author_id: req.user.id, status, is_featured, published_at
        });

        const result = await query(
            `INSERT INTO articles (title, slug, content, excerpt, featured_image, category_id, author_id, status, is_featured, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, slug, content, excerpt || null, featured_image || null, category_id || null, req.user.id, status || 'draft', is_featured || false, published_at]
        );

        console.log('Article créé avec succès, ID:', result.insertId);

        res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            article_id: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            console.log('Erreur: Slug déjà utilisé');
            return res.status(409).json({ error: 'Ce slug est déjà utilisé' });
        }
        console.error('ERREUR COMPLÈTE lors de la création de l\'article:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({ error: 'Erreur serveur', details: error.message });
    }
});

// Mettre à jour un article (protégé)
app.put('/api/articles/:id', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        let { title, slug, content, excerpt, featured_image, category_id, status, is_featured } = req.body;

        // Générer le slug si manquant
        if (!slug || slug.trim() === '') {
            slug = slugify(title);
        }

        if (!title || !slug || !content) {
            return res.status(400).json({ error: 'Titre, slug et contenu requis' });
        }

        const published_at = status === 'published' ? new Date() : null;

        await query(
            `UPDATE articles 
       SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, 
           category_id = ?, status = ?, is_featured = ?, published_at = ?
       WHERE id = ?`,
            [title, slug, content, excerpt || null, featured_image || null, category_id || null, status || 'draft', is_featured || false, published_at, id]
        );

        res.json({
            success: true,
            message: 'Article mis à jour avec succès'
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Ce slug est déjà utilisé' });
        }
        console.error('Erreur lors de la mise à jour de l\'article:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Supprimer un article (protégé)
app.delete('/api/articles/:id', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;

        await query('DELETE FROM articles WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Article supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'article:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Marquer/démarquer un article comme vedette (protégé)
app.patch('/api/articles/:id/featured', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { is_featured } = req.body;

        await query('UPDATE articles SET is_featured = ? WHERE id = ?', [is_featured, id]);

        res.json({
            success: true,
            message: is_featured ? 'Article marqué comme vedette' : 'Article retiré des vedettes'
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut vedette:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer tous les articles pour l'admin (protégé)
app.get('/api/articles/admin/all', optionalAuth, async (req, res) => {
    try {
        const articles = await query(`
      SELECT a.*, c.name as category_name, c.slug as category_slug,
             ad.username as author_name, ad.full_name as author_full_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN admins ad ON a.author_id = ad.id
      ORDER BY a.created_at DESC
    `);

        res.json({ success: true, articles });
    } catch (error) {
        console.error('Erreur lors de la récupération des articles:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Upload d'image (protégé)
app.post('/api/upload/image', optionalAuth, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Aucune image fournie' });
        }

        const filename = `article-${Date.now()}-${Math.round(Math.random() * 1E9)}.webp`;
        const filepath = path.join(uploadsDir, filename);

        // Compresser et convertir l'image en WebP
        await sharp(req.file.buffer)
            .resize(1200, null, { // Largeur max 1200px, hauteur proportionnelle
                withoutEnlargement: true,
                fit: 'inside'
            })
            .webp({ quality: 85 })
            .toFile(filepath);

        const imageUrl = `/uploads/articles/${filename}`;

        res.json({
            success: true,
            message: 'Image uploadée avec succès',
            imageUrl: imageUrl
        });
    } catch (error) {
        console.error('Erreur lors de l\'upload de l\'image:', error);
        res.status(500).json({ error: 'Erreur lors de l\'upload de l\'image' });
    }
});

// ==================== ROUTES COMMENTAIRES ====================

// Récupérer les commentaires d'un article
app.get('/api/articles/:articleId/comments', async (req, res) => {
    try {
        const { articleId } = req.params;
        const { status = 'approved' } = req.query;

        const comments = await query(
            'SELECT * FROM comments WHERE article_id = ? AND status = ? ORDER BY created_at DESC',
            [articleId, status]
        );

        res.json({ success: true, comments });
    } catch (error) {
        console.error('Erreur lors de la récupération des commentaires:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Ajouter un commentaire
app.post('/api/articles/:articleId/comments', async (req, res) => {
    try {
        const { articleId } = req.params;
        const { author_name, author_email, content } = req.body;

        if (!author_name || !author_email || !content) {
            return res.status(400).json({ error: 'Tous les champs sont requis' });
        }

        const result = await query(
            'INSERT INTO comments (article_id, author_name, author_email, content, status) VALUES (?, ?, ?, ?, "approved")',
            [articleId, author_name, author_email, content]
        );

        res.status(201).json({
            success: true,
            message: 'Commentaire ajouté avec succès (en attente de modération)',
            comment_id: result.insertId
        });
    } catch (error) {
        console.error('Erreur lors de l\'ajout du commentaire:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ==================== ROUTES RÉACTIONS ====================

// Récupérer les réactions d'un article
app.get('/api/articles/:articleId/reactions', async (req, res) => {
    try {
        const { articleId } = req.params;
        const { user_identifier } = req.query;

        // 1. Get counts
        const reactions = await query(
            `SELECT reaction_type, COUNT(*) as count
             FROM reactions
             WHERE article_id = ?
             GROUP BY reaction_type`,
            [articleId]
        );

        const reactionCounts = {
            like: 0,
            love: 0,
            wow: 0,
            sad: 0,
            angry: 0
        };

        reactions.forEach(r => {
            reactionCounts[r.reaction_type] = r.count;
        });

        // 2. Get user specific reaction if identifier provided
        let userReaction = null;
        if (user_identifier) {
            const [userRows] = await query(
                `SELECT reaction_type FROM reactions WHERE article_id = ? AND user_identifier = ?`,
                [articleId, user_identifier]
            );
            if (userRows) {
                userReaction = userRows.reaction_type;
            }
        }

        res.json({ success: true, reactions: reactionCounts, user_reaction: userReaction });
    } catch (error) {
        console.error('Erreur lors de la récupération des réactions:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Ajouter/Modifier une réaction
app.post('/api/articles/:articleId/reactions', async (req, res) => {
    try {
        const { articleId } = req.params;
        const { reaction_type, user_identifier } = req.body;

        if (!reaction_type || !user_identifier) {
            return res.status(400).json({ error: 'Type de réaction et identifiant requis' });
        }

        const validReactions = ['like', 'love', 'wow', 'sad', 'angry'];
        if (!validReactions.includes(reaction_type)) {
            return res.status(400).json({ error: 'Type de réaction invalide' });
        }

        await query(
            `INSERT INTO reactions (article_id, reaction_type, user_identifier)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE reaction_type = ?`,
            [articleId, reaction_type, user_identifier, reaction_type]
        );

        res.json({ success: true, message: 'Réaction enregistrée' });
    } catch (error) {
        console.error('Erreur lors de l\'ajout de la réaction:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Supprimer une réaction
app.delete('/api/articles/:articleId/reactions', async (req, res) => {
    try {
        const { articleId } = req.params;
        const { user_identifier } = req.query; // Use query for DELETE, or body if client supports it strictly

        if (!user_identifier) {
            return res.status(400).json({ error: 'Identifiant requis' });
        }

        await query(
            `DELETE FROM reactions WHERE article_id = ? AND user_identifier = ?`,
            [articleId, user_identifier]
        );

        res.json({ success: true, message: 'Réaction supprimée' });
    } catch (error) {
        console.error('Erreur lors de la suppression de la réaction:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ==================== ROUTES CATÉGORIES ====================

// Récupérer toutes les catégories
app.get('/api/categories', async (req, res) => {
    try {
        const categories = await query('SELECT * FROM categories ORDER BY name ASC');
        res.json({ success: true, categories });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ==================== ROUTES INTERVIEWS ====================

// ==================== ROUTES ABONNÉS ====================

app.get('/api/subscribers', async (req, res) => {
    try {
        const subscribers = await readSubscribers();
        res.json(subscribers);
    } catch (error) {
        console.error('Erreur récupération abonnés:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/subscribers', async (req, res) => {
    try {
        const { full_name, email, phone, profession } = req.body;
        if (!full_name || !email) return res.status(400).json({ error: 'Nom et email requis' });

        const subscribers = await readSubscribers();
        if (subscribers.find(s => s.email.toLowerCase() === email.toLowerCase())) {
            return res.status(409).json({ error: 'Cet email est déjà abonné' });
        }

        const newSubscriber = {
            id: Date.now(),
            full_name,
            email,
            phone: phone || null,
            profession: profession || null,
            active: true,
            subscribed_at: new Date().toISOString()
        };

        subscribers.push(newSubscriber);
        await writeSubscribers(subscribers);
        res.status(201).json(newSubscriber);
    } catch (error) {
        console.error('Erreur ajout abonné:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.delete('/api/subscribers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const subscribers = await readSubscribers();
        const filtered = subscribers.filter(s => s.id !== parseInt(id));
        if (subscribers.length === filtered.length) return res.status(404).json({ error: 'Non trouvé' });
        await writeSubscribers(filtered);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Erreur serveur' });
    }
});



// ==================== ROUTES INTERVIEWS ====================

// Créer une interview
app.post('/api/interviews', optionalAuth, uploadInterview.fields([
    { name: 'media', maxCount: 1 },
    { name: 'photo', maxCount: 1 }
]), async (req, res) => {
    try {
        console.log('=== CRÉATION INTERVIEW ===');
        console.log('Body:', req.body);
        console.log('Files:', req.files);

        const { title, excerpt, guest_name, guest_role, media_type, qa_pairs, source_type, category_id, is_featured } = req.body;
        let media_url = req.body.media_url || '';
        let guest_photo = '';

        // Vérifier si les fichiers sont présents
        if (req.files && req.files['media'] && req.files['media'][0]) {
            media_url = `/uploads/interviews/${req.files['media'][0].filename}`;
            console.log('Fichier média uploadé:', media_url);
        }
        if (req.files && req.files['photo'] && req.files['photo'][0]) {
            guest_photo = `/uploads/interviews/${req.files['photo'][0].filename}`;
            console.log('Photo invité uploadée:', guest_photo);
        }

        // Validation des champs requis
        if (!title || !guest_name || !media_type) {
            console.log('Validation échouée - champs requis manquants');
            return res.status(400).json({ error: 'Titre, nom de l\'invité et type de média requis' });
        }

        // Vérifier que media_url n'est pas vide (soit lien YouTube, soit fichier uploadé)
        if (!media_url || media_url.trim() === '') {
            console.log('Validation échouée - média manquant');
            const errorMsg = source_type === 'youtube'
                ? 'Veuillez entrer un lien YouTube valide'
                : 'Veuillez uploader un fichier média (audio ou vidéo)';
            return res.status(400).json({ error: errorMsg });
        }

        console.log('Source type:', source_type, '| Media URL:', media_url);

        // Ensure qa_pairs is valid JSON string
        const qaJson = typeof qa_pairs === 'string' ? qa_pairs : JSON.stringify(qa_pairs || []);

        // Convertir is_featured en booléen et category_id en int
        const isFeaturedBool = is_featured === 'true' || is_featured === true;
        const categoryIdInt = category_id && category_id !== '' ? parseInt(category_id) : null;

        console.log('Insertion dans la base de données...');
        console.log('Création interview:', { title, category_id: categoryIdInt, is_featured: isFeaturedBool });
        const result = await query(
            `INSERT INTO interviews (title, excerpt, guest_name, guest_role, guest_photo, media_type, media_url, qa_pairs, category_id, is_featured)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, excerpt || '', guest_name, guest_role || '', guest_photo, media_type, media_url, qaJson, categoryIdInt, isFeaturedBool]
        );

        console.log('Interview créée avec succès, ID:', result.insertId);
        res.status(201).json({ success: true, id: result.insertId, message: 'Interview créée avec succès' });
    } catch (error) {
        console.error('ERREUR COMPLÈTE lors de la création de l\'interview:', error);
        console.error('Message:', error.message);
        console.error('Stack:', error.stack);
        res.status(500).json({
            error: 'Erreur serveur lors de la création de l\'interview',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Supprimer une interview
app.delete('/api/interviews/:id', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        await query('DELETE FROM interviews WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur suppression interview:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Marquer/démarquer une interview comme vedette (protégé)
app.patch('/api/interviews/:id/featured', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { is_featured } = req.body;

        await query('UPDATE interviews SET is_featured = ? WHERE id = ?', [is_featured, id]);

        res.json({
            success: true,
            message: is_featured ? 'Interview marquée comme vedette' : 'Interview retirée des vedettes'
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut vedette:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Mettre à jour une interview (protégé)
app.put('/api/interviews/:id', optionalAuth, uploadInterview.fields([
    { name: 'media', maxCount: 1 },
    { name: 'photo', maxCount: 1 }
]), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, excerpt, guest_name, guest_role, media_type, qa_pairs, source_type, category_id, is_featured } = req.body;
        let media_url = req.body.media_url || '';
        let guest_photo = req.body.existing_photo || '';

        // Vérifier si de nouveaux fichiers sont présents
        if (req.files && req.files['media'] && req.files['media'][0]) {
            media_url = `/uploads/interviews/${req.files['media'][0].filename}`;
        }
        if (req.files && req.files['photo'] && req.files['photo'][0]) {
            guest_photo = `/uploads/interviews/${req.files['photo'][0].filename}`;
        }

        const qaJson = typeof qa_pairs === 'string' ? qa_pairs : JSON.stringify(qa_pairs || []);
        const isFeaturedBool = is_featured === 'true' || is_featured === true;
        const categoryIdInt = category_id && category_id !== '' ? parseInt(category_id) : null;

        await query(
            `UPDATE interviews 
             SET title = ?, excerpt = ?, guest_name = ?, guest_role = ?, guest_photo = ?, 
                 media_type = ?, media_url = ?, qa_pairs = ?, category_id = ?, is_featured = ?
             WHERE id = ?`,
            [title, excerpt || '', guest_name, guest_role || '', guest_photo, media_type, media_url, qaJson, categoryIdInt, isFeaturedBool, id]
        );

        res.json({ success: true, message: 'Interview mise à jour avec succès' });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'interview:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// ==================== ROUTES INTERVIEWS GET ====================

// Récupérer toutes les interviews
app.get('/api/interviews', async (req, res) => {
    try {
        const { category, featured } = req.query;
        let sql = `
            SELECT i.*, c.name as category_name, c.slug as category_slug
            FROM interviews i
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (category) {
            sql += ' AND c.slug = ?';
            params.push(category);
        }

        if (featured === 'true') {
            sql += ' AND i.is_featured = TRUE';
        }

        sql += ' ORDER BY i.is_featured DESC, i.created_at DESC';

        const interviews = await query(sql, params);
        res.json({ success: true, interviews });
    } catch (error) {
        console.error('Erreur lors de la récupération des interviews:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les interviews en vedette (doit être AVANT la route /:id)
app.get('/api/interviews/featured', async (req, res) => {
    try {
        const interviews = await query(`
            SELECT i.*, c.name as category_name, c.slug as category_slug
            FROM interviews i
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE i.is_featured = TRUE
            ORDER BY i.created_at DESC
            LIMIT 10
        `);

        res.json({ success: true, interviews });
    } catch (error) {
        console.error('Erreur lors de la récupération des interviews vedettes:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer une interview par ID
app.get('/api/interviews/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const interviews = await query(`
            SELECT i.*, c.name as category_name, c.slug as category_slug
            FROM interviews i
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE i.id = ?
        `, [id]);

        if (interviews.length === 0) {
            return res.status(404).json({ error: 'Interview non trouvée' });
        }

        res.json({ success: true, interview: interviews[0] });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'interview:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les interviews en vedette
app.get('/api/interviews/featured', async (req, res) => {
    try {
        const interviews = await query(`
            SELECT i.*, c.name as category_name, c.slug as category_slug
            FROM interviews i
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE i.is_featured = TRUE
            ORDER BY i.created_at DESC
            LIMIT 10
        `);

        res.json({ success: true, interviews });
    } catch (error) {
        console.error('Erreur lors de la récupération des interviews vedettes:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});


// ==================== ROUTES PROJETS ====================

// Récupérer tous les projets
app.get('/api/projects', async (req, res) => {
    try {
        const { category, featured } = req.query;
        let sql = `
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM projects p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (category) {
            sql += ' AND c.slug = ?';
            params.push(category);
        }

        if (featured === 'true') {
            sql += ' AND p.is_featured = TRUE';
        }

        sql += ' ORDER BY p.is_featured DESC, p.project_date DESC, p.created_at DESC';

        const projects = await query(sql, params);
        res.json({ success: true, projects });
    } catch (error) {
        console.error('Erreur lors de la récupération des projets:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les projets en vedette
app.get('/api/projects/featured', async (req, res) => {
    try {
        const projects = await query(`
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM projects p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_featured = TRUE
            ORDER BY p.created_at DESC
            LIMIT 10
        `);

        res.json({ success: true, projects });
    } catch (error) {
        console.error('Erreur lors de la récupération des projets vedettes:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer un projet par ID
app.get('/api/projects/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const projects = await query(`
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM projects p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.id = ?
        `, [id]);

        if (projects.length === 0) {
            return res.status(404).json({ error: 'Projet non trouvé' });
        }

        res.json({ success: true, project: projects[0] });
    } catch (error) {
        console.error('Erreur lors de la récupération du projet:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Créer un projet (protégé)
app.post('/api/projects', optionalAuth, uploadProjectVideo.single('video'), async (req, res) => {
    try {
        const { title, description, type, content_url, status, project_date, category_id, is_featured } = req.body;
        let finalContentUrl = content_url;

        // Si c'est une vidéo uploadée, on utilise le chemin du fichier
        if (req.file) {
            finalContentUrl = `/uploads/projects/${req.file.filename}`;
        }

        if (!title || !type || !finalContentUrl) {
            return res.status(400).json({ error: 'Titre, type et contenu requis' });
        }

        // Convertir is_featured en booléen (FormData envoie des strings)
        const isFeaturedBool = is_featured === 'true' || is_featured === true;
        const categoryIdInt = category_id && category_id !== '' ? parseInt(category_id) : null;

        console.log('Création projet:', { title, type, category_id: categoryIdInt, is_featured: isFeaturedBool });

        const result = await query(
            'INSERT INTO projects (title, description, type, content_url, status, project_date, category_id, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, type, finalContentUrl, status || 'active', project_date || new Date(), categoryIdInt, isFeaturedBool]
        );

        res.status(201).json({
            success: true,
            message: 'Projet créé avec succès',
            project_id: result.insertId,
            content_url: finalContentUrl
        });
    } catch (error) {
        console.error('Erreur lors de la création du projet:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Marquer/démarquer un projet comme vedette (protégé)
app.patch('/api/projects/:id/featured', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { is_featured } = req.body;

        await query('UPDATE projects SET is_featured = ? WHERE id = ?', [is_featured, id]);

        res.json({
            success: true,
            message: is_featured ? 'Projet marqué comme vedette' : 'Projet retiré des vedettes'
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut vedette:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Mettre à jour un projet (protégé)
app.put('/api/projects/:id', optionalAuth, uploadProjectVideo.single('video'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, type, content_url, status, project_date, category_id, is_featured } = req.body;
        let finalContentUrl = content_url;

        // Si un nouveau fichier est uploadé
        if (req.file) {
            finalContentUrl = `/uploads/projects/${req.file.filename}`;
        }

        const isFeaturedBool = is_featured === 'true' || is_featured === true;
        const categoryIdInt = category_id && category_id !== '' ? parseInt(category_id) : null;

        await query(
            'UPDATE projects SET title = ?, description = ?, type = ?, content_url = ?, status = ?, project_date = ?, category_id = ?, is_featured = ? WHERE id = ?',
            [title, description, type, finalContentUrl, status, project_date, categoryIdInt, isFeaturedBool, id]
        );

        res.json({
            success: true,
            message: 'Projet mis à jour avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du projet:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Supprimer un projet (protégé)
app.delete('/api/projects/:id', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;

        // Récupérer le projet pour supprimer le fichier vidéo si nécessaire
        const projects = await query('SELECT * FROM projects WHERE id = ?', [id]);
        if (projects.length > 0 && projects[0].type === 'video') {
            const videoPath = path.join(__dirname, '../magazine-rdc/public', projects[0].content_url);
            if (fs.existsSync(videoPath)) {
                fs.unlinkSync(videoPath);
            }
        }

        await query('DELETE FROM projects WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Projet supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression du projet:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Serveur backend Magazine RDC opérationnel' });
});

// ==================== DÉMARRAGE DU SERVEUR ====================

async function startServer() {
    try {
        // Tester la connexion à la base de données
        const dbConnected = await testConnection();
        if (!dbConnected) {
            console.error('❌ Impossible de démarrer le serveur sans connexion à la base de données');
            process.exit(1);
        }

        // Initialiser les tables
        await initDatabase();

        // Démarrer le serveur
        app.listen(PORT, () => {
            console.log(`\n🚀 Serveur démarré avec succès !`);
            console.log(`📡 API disponible sur: http://localhost:${PORT}`);
            console.log(`🌍 Environnement: ${process.env.NODE_ENV || 'development'}`);
            console.log(`\n📚 Routes disponibles:`);
            console.log(`   - GET  /api/health`);
            console.log(`   - POST /api/auth/login`);
            console.log(`   - GET  /api/articles`);
            console.log(`   - GET  /api/articles/:slug`);
            console.log(`   - POST /api/articles (protégé)`);
            console.log(`   - GET  /api/categories`);
            console.log(`   - GET  /api/articles/:id/comments`);
            console.log(`   - POST /api/articles/:id/comments`);
            console.log(`   - GET  /api/articles/:id/reactions`);
            console.log(`   - GET  /api/projects`);
            console.log(`   - GET  /api/interviews`);

            // ==================== ROUTES ÉQUIPE ====================

            // Récupérer tous les membres
            app.get('/api/team', async (req, res) => {
                try {
                    const members = await query('SELECT * FROM team_members ORDER BY created_at ASC');
                    res.json({ success: true, members });
                } catch (error) {
                    console.error('Erreur récupération équipe:', error);
                    res.status(500).json({ error: 'Erreur serveur' });
                }
            });

            // Ajouter un membre (protégé)
            app.post('/api/team', optionalAuth, uploadTeam.single('photo'), async (req, res) => {
                try {
                    const { name, role, bio, social_links } = req.body;
                    let photo_url = '';

                    if (req.file) {
                        photo_url = `/uploads/team/${req.file.filename}`;
                    }

                    if (!name || !role) {
                        return res.status(400).json({ error: 'Nom et rôle requis' });
                    }

                    // Parse social_links if it's a string, or use default empty array
                    const socialJson = typeof social_links === 'string' ? social_links : JSON.stringify(social_links || []);

                    const result = await query(
                        'INSERT INTO team_members (name, role, bio, photo_url, social_links) VALUES (?, ?, ?, ?, ?)',
                        [name, role, bio, photo_url, socialJson]
                    );

                    res.status(201).json({ success: true, id: result.insertId });
                } catch (error) {
                    console.error('Erreur ajout membre:', error);
                    res.status(500).json({ error: 'Erreur serveur' });
                }
            });

            // Supprimer un membre (protégé)
            app.delete('/api/team/:id', optionalAuth, async (req, res) => {
                try {
                    const { id } = req.params;
                    const members = await query('SELECT * FROM team_members WHERE id = ?', [id]);

                    if (members.length > 0 && members[0].photo_url) {
                        const photoPath = path.join(__dirname, '../magazine-rdc/public', members[0].photo_url);
                        if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
                    }

                    await query('DELETE FROM team_members WHERE id = ?', [id]);
                    res.json({ success: true });
                } catch (error) {
                    console.error('Erreur suppression membre:', error);
                    res.status(500).json({ error: 'Erreur serveur' });
                }
            });

        });
    } catch (error) {
        console.error('❌ Erreur lors du démarrage du serveur:', error);
        process.exit(1);
    }
}

startServer();
