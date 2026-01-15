# 📧 Guide de Configuration SMTP - Magazine RDC

Ce guide vous aide à configurer le système de newsletter pour envoyer des emails aux abonnés.

## 📋 Prérequis

- Un compte email (Gmail, Outlook, ou autre fournisseur SMTP)
- Node.js installé
- Accès au fichier `.env` du projet

## 🔧 Configuration Rapide

### 1. Copier le fichier d'exemple

```bash
copy .env.example .env
```

### 2. Configurer les variables SMTP

Ouvrez le fichier `.env` et modifiez les variables selon votre fournisseur email.

---

## 🌐 Configuration par Fournisseur

### Gmail (Recommandé)

#### Étape 1 : Créer un App Password

1. Allez sur https://myaccount.google.com/apppasswords
2. Connectez-vous avec votre compte Gmail
3. Sélectionnez "Autre (nom personnalisé)"
4. Nommez-le "Magazine RDC Newsletter"
5. Cliquez sur "Générer"
6. **Copiez le mot de passe de 16 caractères** généré

#### Étape 2 : Configuration .env

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre-email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx  # Le mot de passe d'application (sans espaces)
```

> **⚠️ Important** : Utilisez le mot de passe d'application, PAS votre mot de passe Gmail normal.

---

### Outlook / Hotmail

#### Étape 1 : Créer un App Password

1. Allez sur https://account.live.com/proofs/AppPassword
2. Connectez-vous avec votre compte Microsoft
3. Créez un nouveau mot de passe d'application
4. Nommez-le "Magazine RDC Newsletter"
5. **Copiez le mot de passe** généré

#### Étape 2 : Configuration .env

```bash
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre-email@outlook.com
SMTP_PASS=votre-mot-de-passe-application
```

---

### Autres Fournisseurs SMTP

#### Yahoo Mail

```bash
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre-email@yahoo.com
SMTP_PASS=votre-mot-de-passe-application
```

#### Serveur SMTP Personnalisé

```bash
SMTP_HOST=smtp.votre-domaine.com
SMTP_PORT=587  # ou 465 pour SSL
SMTP_SECURE=false  # true si port 465
SMTP_USER=votre-email@votre-domaine.com
SMTP_PASS=votre-mot-de-passe
```

---

## 🚀 Démarrage du Système

### Option 1 : Démarrer tout en une commande

```bash
npm run dev:all
```

Cette commande démarre :
- Le serveur frontend Vite (port 5173)
- Le serveur email SMTP (port 3001)

### Option 2 : Démarrer séparément

**Terminal 1 - Frontend :**
```bash
npm run dev
```

**Terminal 2 - Serveur Email :**
```bash
npm run email-server
```

---

## ✅ Vérification de la Configuration

### 1. Démarrer les serveurs

```bash
npm run dev:all
```

### 2. Accéder à l'interface admin

1. Ouvrez votre navigateur : http://localhost:5173
2. Allez dans la section **Admin > Abonnés**

### 3. Vérifier le statut SMTP

Cliquez sur le bouton **"Envoyer Newsletter"**. Dans le modal qui s'ouvre :
- ✅ **Vert** : "Connexion SMTP réussie" → Tout fonctionne !
- ❌ **Rouge** : "Configuration SMTP non configurée" → Vérifiez vos variables .env

### 4. Envoyer un email de test

1. Dans le modal de composition, remplissez :
   - Objet : "Test Newsletter"
   - Contenu : "Ceci est un test"
2. Cliquez sur **"Envoyer un test"**
3. Entrez votre email personnel
4. Vérifiez votre boîte de réception

---

## 🎯 Utilisation

### Envoyer à tous les abonnés

1. Cliquez sur **"Envoyer Newsletter"**
2. Sélectionnez **"Tous les abonnés"**
3. Rédigez votre message
4. Cliquez sur **"Envoyer la newsletter"**

### Envoyer à une sélection

1. Cochez les abonnés souhaités dans le tableau
2. Cliquez sur **"Envoyer Newsletter"** (ou le bouton dans la barre de sélection)
3. Sélectionnez **"Sélection"**
4. Rédigez et envoyez

### Personnalisation

Utilisez `{{name}}` dans votre message pour personnaliser avec le nom de l'abonné :

```
Bonjour {{name}},

Nous avons une nouvelle publication pour vous !
```

Ce texte deviendra :
```
Bonjour Jean Dupont,

Nous avons une nouvelle publication pour vous !
```

---

## 📊 Limites d'Envoi

Chaque fournisseur a des limites quotidiennes :

| Fournisseur | Limite quotidienne |
|-------------|-------------------|
| Gmail | 500 emails/jour |
| Outlook | 300 emails/jour |
| Yahoo | 500 emails/jour |

> **💡 Astuce** : Le système ajoute automatiquement un délai de 100ms entre chaque envoi pour éviter les blocages.

---

## 🔍 Dépannage

### Erreur : "Configuration SMTP non configurée"

**Solution** :
1. Vérifiez que le fichier `.env` existe
2. Vérifiez que `SMTP_USER` et `SMTP_PASS` sont renseignés
3. Redémarrez le serveur email

### Erreur : "Authentification invalide"

**Solution** :
1. Vérifiez que vous utilisez un "App Password", pas votre mot de passe principal
2. Vérifiez que l'email est correct
3. Pour Gmail, activez "Accès moins sécurisé" si nécessaire

### Erreur : "Connexion refusée"

**Solution** :
1. Vérifiez le `SMTP_HOST` et `SMTP_PORT`
2. Vérifiez votre connexion Internet
3. Vérifiez que le serveur email est démarré (port 3001)

### Les emails ne sont pas reçus

**Vérifications** :
1. Vérifiez le dossier **Spam/Courrier indésirable**
2. Vérifiez que l'email de l'abonné est correct
3. Consultez les logs du serveur email (terminal)

---

## 📝 Templates HTML

Le système inclut 3 templates prédéfinis :
- 📢 **Annonce** : Pour les communications importantes
- 📄 **Nouvel article** : Pour notifier d'une nouvelle publication
- 🎉 **Événement** : Pour inviter à un événement

Vous pouvez les personnaliser dans `src/services/newsletterService.js`

---

## 🔒 Sécurité

> **⚠️ IMPORTANT** : Ne partagez JAMAIS votre fichier `.env` !

- Ajoutez `.env` à votre `.gitignore`
- Utilisez toujours des App Passwords
- Changez régulièrement vos mots de passe d'application
- Ne commitez jamais les informations sensibles

---

## 📞 Support

Pour toute question ou problème :
1. Vérifiez les logs dans le terminal du serveur email
2. Consultez la documentation de votre fournisseur SMTP
3. Testez avec un email de test avant d'envoyer à tous les abonnés

---

## 🎉 Prêt !

Votre système de newsletter est maintenant configuré et prêt à l'emploi !

**Prochaines étapes** :
1. ✅ Configurez votre SMTP dans `.env`
2. ✅ Démarrez les serveurs avec `npm run dev:all`
3. ✅ Envoyez un email de test
4. ✅ Commencez à communiquer avec vos abonnés !
