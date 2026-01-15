import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.SMTP_SERVER_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Configuration SMTP - à configurer dans le fichier .env
const smtpConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
    }
};

// Créer le transporteur
let transporter = null;

const initTransporter = () => {
    if (smtpConfig.auth.user && smtpConfig.auth.pass) {
        transporter = nodemailer.createTransport(smtpConfig);
        console.log('✅ Transporteur SMTP initialisé');
    } else {
        console.warn('⚠️ Configuration SMTP incomplète. Vérifiez les variables d\'environnement.');
    }
};

initTransporter();

// Vérifier la configuration SMTP
app.get('/api/smtp/status', async (req, res) => {
    if (!transporter) {
        return res.json({
            configured: false,
            message: 'Configuration SMTP non configurée'
        });
    }

    try {
        await transporter.verify();
        res.json({
            configured: true,
            message: 'Connexion SMTP réussie'
        });
    } catch (error) {
        res.json({
            configured: false,
            message: `Erreur de connexion: ${error.message}`
        });
    }
});

// Envoyer une newsletter à un seul destinataire
app.post('/api/newsletter/send-single', async (req, res) => {
    const { to, subject, htmlContent, textContent } = req.body;

    if (!transporter) {
        return res.status(503).json({
            success: false,
            error: 'Service SMTP non configuré'
        });
    }

    try {
        const info = await transporter.sendMail({
            from: `"Magazine RDC" <${smtpConfig.auth.user}>`,
            to: to,
            subject: subject,
            text: textContent || '',
            html: htmlContent
        });

        res.json({
            success: true,
            messageId: info.messageId,
            accepted: info.accepted
        });
    } catch (error) {
        console.error('Erreur d\'envoi:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Envoyer une newsletter à plusieurs destinataires (bulk)
app.post('/api/newsletter/send-bulk', async (req, res) => {
    const { recipients, subject, htmlContent, textContent } = req.body;

    if (!transporter) {
        return res.status(503).json({
            success: false,
            error: 'Service SMTP non configuré'
        });
    }

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Liste des destinataires invalide'
        });
    }

    const results = {
        total: recipients.length,
        success: 0,
        failed: 0,
        errors: []
    };

    // Envoi en série pour éviter les limites de rate
    for (const recipient of recipients) {
        try {
            // Personnaliser le contenu avec le nom du destinataire
            const personalizedHtml = htmlContent
                .replace(/{{name}}/g, recipient.full_name || 'Cher(e) abonné(e)')
                .replace(/{{email}}/g, recipient.email);

            const personalizedText = (textContent || '')
                .replace(/{{name}}/g, recipient.full_name || 'Cher(e) abonné(e)')
                .replace(/{{email}}/g, recipient.email);

            await transporter.sendMail({
                from: `"Magazine RDC" <${smtpConfig.auth.user}>`,
                to: recipient.email,
                subject: subject,
                text: personalizedText,
                html: personalizedHtml
            });

            results.success++;

            // Délai entre les envois pour éviter le throttling
            await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
            results.failed++;
            results.errors.push({
                email: recipient.email,
                error: error.message
            });
        }
    }

    res.json({
        success: results.failed === 0,
        results: results
    });
});

// Tester l'envoi d'un email
app.post('/api/newsletter/test', async (req, res) => {
    const { testEmail, subject, htmlContent } = req.body;

    if (!transporter) {
        return res.status(503).json({
            success: false,
            error: 'Service SMTP non configuré'
        });
    }

    try {
        const info = await transporter.sendMail({
            from: `"Magazine RDC - TEST" <${smtpConfig.auth.user}>`,
            to: testEmail,
            subject: `[TEST] ${subject}`,
            html: htmlContent
        });

        res.json({
            success: true,
            message: `Email de test envoyé à ${testEmail}`,
            messageId: info.messageId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`📧 Serveur Newsletter démarré sur le port ${PORT}`);
    console.log(`📍 API disponible sur http://localhost:${PORT}/api`);
});

export default app;
