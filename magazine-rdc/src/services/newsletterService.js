import axios from 'axios';

const EMAIL_API_URL = import.meta.env.VITE_EMAIL_API_URL || 'http://localhost:3001/api';

/**
 * Service pour l'envoi de newsletters via l'API SMTP
 */
export const newsletterService = {
    /**
     * Vérifier le statut du serveur SMTP
     */
    async checkSmtpStatus() {
        try {
            const response = await axios.get(`${EMAIL_API_URL}/smtp/status`);
            return response.data;
        } catch (error) {
            console.error('Erreur lors de la vérification SMTP:', error);
            return {
                configured: false,
                message: 'Impossible de contacter le serveur d\'emails'
            };
        }
    },

    /**
     * Envoyer un email de test
     */
    async sendTestEmail(testEmail, subject, htmlContent) {
        try {
            const response = await axios.post(`${EMAIL_API_URL}/newsletter/test`, {
                testEmail,
                subject,
                htmlContent
            });
            return response.data;
        } catch (error) {
            console.error('Erreur lors de l\'envoi du test:', error);
            throw new Error(error.response?.data?.error || 'Erreur lors de l\'envoi du test');
        }
    },

    /**
     * Envoyer une newsletter à un seul destinataire
     */
    async sendToSingle(to, subject, htmlContent, textContent = '') {
        try {
            const response = await axios.post(`${EMAIL_API_URL}/newsletter/send-single`, {
                to,
                subject,
                htmlContent,
                textContent
            });
            return response.data;
        } catch (error) {
            console.error('Erreur lors de l\'envoi:', error);
            throw new Error(error.response?.data?.error || 'Erreur lors de l\'envoi');
        }
    },

    /**
     * Envoyer une newsletter à plusieurs destinataires
     */
    async sendToBulk(recipients, subject, htmlContent, textContent = '') {
        try {
            const response = await axios.post(`${EMAIL_API_URL}/newsletter/send-bulk`, {
                recipients,
                subject,
                htmlContent,
                textContent
            });
            return response.data;
        } catch (error) {
            console.error('Erreur lors de l\'envoi en masse:', error);
            throw new Error(error.response?.data?.error || 'Erreur lors de l\'envoi en masse');
        }
    }
};

/**
 * Templates HTML pour les newsletters
 */
export const emailTemplates = {
    /**
     * Template de base pour les newsletters
     */
    getBaseTemplate(content, recipientName = '{{name}}') {
        return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Magazine RDC - Newsletter</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f5f5f5;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    .header {
      background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
      padding: 30px 40px;
      text-align: center;
    }
    .logo {
      color: #ffffff;
      font-size: 28px;
      font-weight: 700;
      margin: 0;
    }
    .tagline {
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      margin-top: 5px;
    }
    .content {
      padding: 40px;
    }
    .greeting {
      font-size: 18px;
      color: #1a1a1a;
      margin-bottom: 20px;
    }
    .main-content {
      font-size: 16px;
      line-height: 1.8;
      color: #555;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 8px;
      font-weight: 600;
      margin: 20px 0;
    }
    .footer {
      background-color: #1a1a2e;
      padding: 30px 40px;
      text-align: center;
    }
    .footer p {
      color: #888;
      font-size: 12px;
      margin: 5px 0;
    }
    .footer a {
      color: #1a5af5;
      text-decoration: none;
    }
    .unsubscribe {
      color: #888;
      font-size: 11px;
      margin-top: 20px;
    }
    .social-links {
      margin: 20px 0;
    }
    .social-links a {
      display: inline-block;
      margin: 0 10px;
      color: #1a5af5;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo">📰 Magazine RDC</h1>
      <p class="tagline">Infrastructure et Développement en RDC</p>
    </div>
    
    <div class="content">
      <p class="greeting">Bonjour ${recipientName},</p>
      <div class="main-content">
        ${content}
      </div>
    </div>
    
    <div class="footer">
      <div class="social-links">
        <a href="https://facebook.com">Facebook</a> |
        <a href="https://twitter.com">Twitter</a> |
        <a href="https://instagram.com">Instagram</a> |
        <a href="https://youtube.com">YouTube</a>
      </div>
      <p>Magazine RDC - Le média de référence pour l'infrastructure et le développement</p>
      <p>Kinshasa, République Démocratique du Congo</p>
      <p class="unsubscribe">
        Vous recevez cet email car vous êtes abonné à notre newsletter.<br>
        <a href="#">Se désabonner</a>
      </p>
    </div>
  </div>
</body>
</html>
    `;
    },

    /**
     * Template pour les nouvelles publications
     */
    getNewArticleTemplate(articleTitle, articleExcerpt, articleUrl) {
        const content = `
      <h2 style="color: #1a1a1a; font-size: 24px; margin-bottom: 15px;">
        📄 Nouvel article publié !
      </h2>
      <p>Nous avons le plaisir de vous informer de la publication d'un nouvel article sur notre site.</p>
      <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #1a5af5;">
        <h3 style="color: #1a5af5; margin: 0 0 10px 0;">${articleTitle}</h3>
        <p style="margin: 0; color: #666;">${articleExcerpt}</p>
      </div>
      <p>
        <a href="${articleUrl}" class="cta-button">Lire l'article complet</a>
      </p>
    `;
        return this.getBaseTemplate(content);
    },

    /**
     * Template pour les annonces
     */
    getAnnouncementTemplate(title, message) {
        const content = `
      <h2 style="color: #1a1a1a; font-size: 24px; margin-bottom: 15px;">
        📢 ${title}
      </h2>
      <p>${message}</p>
      <p style="margin-top: 30px;">
        <a href="https://magazinerdc.com" class="cta-button">Visiter notre site</a>
      </p>
    `;
        return this.getBaseTemplate(content);
    }
};

export default newsletterService;
