import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Chemin vers le fichier de stockage des abonnés
const SUBSCRIBERS_FILE = join(__dirname, 'data', 'subscribers.json');

// Créer le dossier data s'il n'existe pas
async function ensureDataDirectory() {
    const dataDir = join(__dirname, 'data');
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir, { recursive: true });
    }
}

// Lire les abonnés depuis le fichier
async function readSubscribers() {
    try {
        const data = await fs.readFile(SUBSCRIBERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // Si le fichier n'existe pas, retourner un tableau vide
        return [];
    }
}

// Écrire les abonnés dans le fichier
async function writeSubscribers(subscribers) {
    await fs.writeFile(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), 'utf8');
}

// Routes API

// GET /api/subscribers - Récupérer tous les abonnés
app.get('/api/subscribers', async (req, res) => {
    try {
        const subscribers = await readSubscribers();
        res.json(subscribers);
    } catch (error) {
        console.error('Erreur lors de la récupération des abonnés:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST /api/subscribers - Ajouter un nouvel abonné
app.post('/api/subscribers', async (req, res) => {
    try {
        const { full_name, email, phone, profession } = req.body;

        // Validation
        if (!full_name || !email) {
            return res.status(400).json({ error: 'Le nom et l\'email sont requis' });
        }

        const subscribers = await readSubscribers();

        // Vérifier si l'email existe déjà
        const existingSubscriber = subscribers.find(
            s => s.email.toLowerCase() === email.toLowerCase()
        );

        if (existingSubscriber) {
            return res.status(409).json({ error: 'Cet email est déjà abonné à notre newsletter' });
        }

        // Créer le nouvel abonné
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
        console.error('Erreur lors de l\'ajout de l\'abonné:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// PUT /api/subscribers/:id - Mettre à jour un abonné
app.put('/api/subscribers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const subscribers = await readSubscribers();
        const index = subscribers.findIndex(s => s.id === parseInt(id));

        if (index === -1) {
            return res.status(404).json({ error: 'Abonné non trouvé' });
        }

        // Mettre à jour l'abonné
        subscribers[index] = {
            ...subscribers[index],
            ...updateData,
            id: subscribers[index].id, // Garder l'ID original
            subscribed_at: subscribers[index].subscribed_at // Garder la date d'inscription
        };

        await writeSubscribers(subscribers);
        res.json(subscribers[index]);
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'abonné:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE /api/subscribers/:id - Supprimer un abonné
app.delete('/api/subscribers/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const subscribers = await readSubscribers();
        const filteredSubscribers = subscribers.filter(s => s.id !== parseInt(id));

        if (subscribers.length === filteredSubscribers.length) {
            return res.status(404).json({ error: 'Abonné non trouvé' });
        }

        await writeSubscribers(filteredSubscribers);
        res.status(204).send();
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'abonné:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Initialiser et démarrer le serveur
async function startServer() {
    await ensureDataDirectory();

    app.listen(PORT, () => {
        console.log(`✅ Serveur API démarré sur le port ${PORT}`);
        console.log(`📍 API disponible sur http://localhost:${PORT}/api`);
        console.log(`📧 Abonnés: http://localhost:${PORT}/api/subscribers`);
    });
}

startServer().catch(console.error);

export default app;
