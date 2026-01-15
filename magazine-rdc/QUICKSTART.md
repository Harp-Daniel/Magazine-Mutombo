# 🚀 Démarrage Rapide - Newsletter SMTP

## Configuration en 3 étapes

### 1️⃣ Configurer le SMTP

Éditez `.env` :
```bash
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-app-password
```

> 💡 **Gmail** : Créez un App Password sur https://myaccount.google.com/apppasswords

### 2️⃣ Installer les dépendances (Déjà fait ✅)

```bash
npm install
```

### 3️⃣ Démarrer l'application

```bash
npm run dev:all
```

## 📧 Utilisation

1. Ouvrez http://localhost:5173
2. Allez dans **Admin > Abonnés**
3. Cliquez sur **"Envoyer Newsletter"**
4. Composez et envoyez !

## ✅ Vérification Rapide

| Étape | Statut |
|-------|--------|
| Variables SMTP configurées | ⏳ À faire |
| Serveurs démarrés | ⏳ À faire |
| Statut SMTP vert dans le modal | ⏳ À faire |
| Email de test reçu | ⏳ À faire |

## 📖 Documentation Complète

- [SMTP_SETUP.md](file:///c:/Site-magazine/magazine-rdc/SMTP_SETUP.md) - Guide détaillé
- [walkthrough.md](file:///C:/Users/IR%20KATENDE/.gemini/antigravity/brain/741f619b-18c0-470f-85c4-d241f4c84189/walkthrough.md) - Documentation complète

## 🆘 Problèmes ?

**Erreur de connexion ?**
→ Vérifiez `SMTP_USER` et `SMTP_PASS` dans `.env`

**Emails non reçus ?**
→ Vérifiez le dossier Spam

**Serveur ne démarre pas ?**
→ Vérifiez que le port 3001 est libre
