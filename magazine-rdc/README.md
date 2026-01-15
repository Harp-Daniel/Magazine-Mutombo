# 🎉 Système de Newsletter Complet - Magazine RDC

## ✨ Fonctionnalités

### Pour les Visiteurs (Frontend)
✅ Bouton "Abonnez-vous" dans le Header  
✅ Formulaire d'inscription avec validation  
✅ Sauvegarde automatique dans la base de données  
✅ Confirmation visuelle après inscription  

### Pour l'Administrateur (Admin Panel)
✅ Liste complète des abonnés  
✅ Recherche et filtrage (actifs/désabonnés)  
✅ Sélection individuelle ou en masse  
✅ Composition de newsletters avec templates  
✅ Envoi par email en temps réel via SMTP  
✅ Statistiques d'envoi  
✅ Gestion des abonnés (activer/désactiver/supprimer)  

---

## 🚀 Démarrage Rapide

### 1️⃣ Configuration SMTP

Éditez le fichier `.env` à la racine du projet :

```bash
# Email SMTP
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-app-password
```

> **Important** : Pour Gmail, créez un "App Password" sur https://myaccount.google.com/apppasswords

### 2️⃣ Démarrer l'Application

```bash
npm run dev:all
```

Cette commande démarre **3 serveurs** :
- ✅ **Frontend Vite** (port 5173) - Interface publique et admin
- ✅ **API Server** (port 5000) - Gestion des abonnés
- ✅ **Email Server** (port 3001) - Envoi SMTP

### 3️⃣ Accéder à l'Application

**Interface Publique :**  
http://localhost:5173

**Panel Admin :**  
http://localhost:5173/admin/login

---

## 📝 Flux d'Utilisation Complet

### 1. Inscription d'un Visiteur

1. Le visiteur clique sur **"Abonnez-vous"** dans le Header
2. Une modal s'ouvre avec le formulaire
3. Il remplit :
   - Nom complet (requis)
   - Email (requis)
   - Téléphone (optionnel)
   - Profession (optionnel)
4. Il accepte la politique de confidentialité
5. Il clique sur **"S'abonner maintenant"**
6. ✅ Ses données sont **sauvegardées dans `server/data/subscribers.json`**
7. ✅ Un message de succès s'affiche
8. ✅ Il est **automatiquement visible dans l'admin**

### 2. Gestion Admin

L'administrateur accède à **Admin > Abonnés** et peut :

#### Voir tous les abonnés
- Liste complète avec avatar, nom, email, téléphone, profession
- Statistiques : Total, Actifs, Désabonnés, Récents (7j)
- Barre de recherche par nom ou email
- Filtres : Tous / Actifs / Désabonnés

#### Sélectionner des abonnés
- ✅ Cases à cocher individuelles
- ✅ Sélection totale via case en-tête
- ✅ Barre bleue affiche le nombre sélectionné

#### Envoyer une Newsletter

**Option A - À tous les abonnés actifs :**
1. Cliquer sur **"Envoyer Newsletter"** (bouton violet)
2. Sélectionner **"Tous les abonnés"**
3. Composer le message

**Option B - À une sélection :**
1. Cocher les abonnés souhaités
2. Cliquer sur **"Envoyer à la sélection"** (barre bleue)
3. Composer le message

**Composition :**
- Choisir un template (Annonce / Nouvel article / Événement)
- Écrire le sujet
- Rédiger le contenu (supporte HTML : `<b>`, `<i>`, `<a>`)
- Personnaliser avec `{{name}}` → remplacé par le nom de l'abonné
- Prévisualiser le rendu
- Envoyer un test à votre email
- Envoyer la newsletter

**Résultat :**
- ✅ Emails envoyés en temps réel via SMTP
- ✅ Statistiques : X envoyés / Y échoués
- ✅ Design HTML professionnel
- ✅ Personnalisation automatique

---

## 📂 Architecture du Système

```
magazine-rdc/
├── server/
│   ├── apiServer.js          # API REST pour abonnés (port 5000)
│   ├── emailServer.js         # Serveur SMTP pour emails (port 3001)
│   └── data/
│       └── subscribers.json   # Base de données locale
├── src/
│   ├── public/
│   │   ├── layout/
│   │   │   └── Header.vue     # Bouton "Abonnez-vous"
│   │   └── components/
│   │       └── NewsletterModal.vue  # Formulaire d'inscription
│   ├── admin/
│   │   ├── pages/
│   │   │   └── Subscribers.vue      # Page de gestion
│   │   └── components/
│   │       └── ComposeNewsletter.vue # Modal d'envoi
│   ├── services/
│   │   └── newsletterService.js     # Service email + templates
│   └── store/
│       └── subscribers.js           # Store Pinia
└── .env                      # Configuration SMTP
```

---

## 🔌 APIs Disponibles

### API Abonnés (port 5000)

#### GET /api/subscribers
Récupère tous les abonnés
```javascript
// Réponse
[
  {
    "id": 1670000000000,
    "full_name": "Jean Mukendi",
    "email": "jean@example.com",
    "phone": "+243 999 123 456",
    "profession": "Ingénieur Civil",
    "active": true,
    "subscribed_at": "2024-12-12T10:00:00Z"
  }
]
```

#### POST /api/subscribers
Ajoute un nouvel abonné
```javascript
// Requête
{
  "full_name": "Marie Kabila",
  "email": "marie@example.com",
  "phone": "+243 999 234 567",
  "profession": "Architecte"
}

// Réponse
{
  "id": 1670000001000,
  "full_name": "Marie Kabila",
  "email": "marie@example.com",
  "phone": "+243 999 234 567",
  "profession": "Architecte",
  "active": true,
  "subscribed_at": "2024-12-12T11:00:00Z"
}
```

#### PUT /api/subscribers/:id
Met à jour un abonné
```javascript
// Requête
{
  "active": false
}
```

#### DELETE /api/subscribers/:id
Supprime un abonné

### API Email (port 3001)

#### GET /api/smtp/status
Vérifie la connexion SMTP

#### POST /api/newsletter/test
Envoie un email de test

#### POST /api/newsletter/send-bulk
Envoie à plusieurs destinataires

---

## 🎨 Templates HTML Disponibles

### 1. Annonce
Pour les communications importantes
```javascript
Subject: "Annonce importante - Magazine RDC"
Content: Template avec icône 📢
```

### 2. Nouvel Article
Pour notifier d'une nouvelle publication
```javascript
Subject: "Nouvel article publié - Magazine RDC"
Content: Template avec icône 📄 et CTA "Lire l'article"
```

### 3. Événement
Pour inviter à un événement
```javascript
Subject: "Événement à venir - Magazine RDC"
Content: Template avec icône 🎉 et détails événement
```

---

## 💾 Stockage des Données

Les abonnés sont sauvegardés dans `server/data/subscribers.json` :

```json
[
  {
    "id": 1670000000000,
    "full_name": "Jean Mukendi",
    "email": "jean.mukendi@example.com",
    "phone": "+243 999 123 456",
    "profession": "Ingénieur Civil",
    "active": true,
    "subscribed_at": "2024-12-01T10:00:00Z"
  }
]
```

**Avantages :**
- ✅ Aucune base de données à installer
- ✅ Fichier JSON lisible et éditable
- ✅ Sauvegarde automatique
- ✅ Facile à sauvegarder/restaurer

---

## 🔒 Sécurité

### Validation côté Frontend
- Email au format valide
- Nom complet requis
- Consentement obligatoire

### Validation côté Backend
- Vérification des champs requis
- Détection des doublons d'email
- Codes erreur HTTP appropriés

### Protection SMTP
- App Passwords (pas de mots de passe bruts)
- Variables d'environnement
- Délai anti-throttling (100ms entre envois)

---

## 📊 Limites d'Envoi

| Fournisseur | Limite quotidienne |
|-------------|-------------------|
| Gmail       | 500 emails/jour   |
| Outlook     | 300 emails/jour   |
| Yahoo       | 500 emails/jour   |

Le système ajoute automatiquement un délai de 100ms entre chaque envoi.

---

## 🐛 Dépannage

### Problème : "Cannot GET /api/subscribers"
**Solution :** Le serveur API n'est pas démarré
```bash
npm run api-server
```

### Problème : "Configuration SMTP non configurée"
**Solution :** Vérifiez votre fichier `.env`
```bash
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-app-password  # 16 caractères sans espaces
```

### Problème : Les abonnés ne s'affichent pas
**Solution :** Rafraîchir la page ou vérifier `server/data/subscribers.json`

### Problème : Emails non reçus
**Solutions :**
1. Vérifier le dossier Spam
2. Tester avec "Envoyer un test"
3. Vérifier les logs du serveur email

---

## 📚 Documentation Complète

- [SMTP_SETUP.md](SMTP_SETUP.md) - Configuration SMTP détaillée
- [QUICKSTART.md](QUICKSTART.md) - Guide de démarrage rapide
- [walkthrough.md](walkthrough.md) - Documentation technique

---

## ✅ Checklist de Fonctionnement

### Frontend
- [ ] Bouton "Abonnez-vous" visible dans Header
- [ ] Modal newsletter s'ouvre au clic
- [ ] Formulaire fonctionne
- [ ] Message de succès s'affiche après inscription

### Backend API
- [ ] Serveur API démarré (port 5000)
- [ ] GET /api/subscribers retourne les données
- [ ] POST /api/subscribers ajoute un abonné
- [ ] Fichier subscribers.json créé dans server/data/

### Admin
- [ ] Page Abonnés accessible
- [ ] Liste des abonnés visible
- [ ] Sélection fonctionne
- [ ] Bouton "Envoyer Newsletter" présent

### Email
- [ ] Serveur email démarré (port 3001)
- [ ] Statut SMTP vert dans le modal
- [ ] Email de test reçu
- [ ] Newsletter envoyée avec succès

---

## 🎉 Résultat Final

✅ **Système complet de bout en bout :**

1. **Visiteur s'inscrit** → Données sauvegardées
2. **Admin voit l'abonné** → Interface de gestion
3. **Admin compose** → Templates et personnalisation
4. **Admin envoie** → Email SMTP en temps réel
5. **Abonné reçoit** → Email professionnel avec son nom

**Tout est automatique et fonctionne en temps réel !** 🚀
