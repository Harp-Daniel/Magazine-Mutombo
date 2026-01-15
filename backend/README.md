# Backend Magazine RDC

API REST pour le site Magazine RDC, construite avec Node.js, Express et MySQL.

## 📋 Prérequis

- Node.js (v14 ou supérieur)
- MySQL (v5.7 ou supérieur)
- npm ou yarn

## 🚀 Installation

1. **Installer les dépendances** :
```bash
npm install
```

2. **Configurer la base de données** :
   - Créez une base de données MySQL nommée `magazine_rdc`
   - Ou modifiez le nom dans le fichier `.env`

3. **Configurer les variables d'environnement** :
   - Ouvrez le fichier `.env`
   - Modifiez les paramètres selon votre configuration :
     - `DB_USER` : votre utilisateur MySQL
     - `DB_PASSWORD` : votre mot de passe MySQL
     - `DB_NAME` : nom de la base de données
     - `JWT_SECRET` : changez cette clé secrète en production !

4. **Démarrer le serveur** :
```bash
# Mode développement (avec auto-reload)
npm run dev

# Mode production
npm start
```

Le serveur démarrera sur `http://localhost:5000`

## 📊 Structure de la base de données

Les tables suivantes seront créées automatiquement au premier démarrage :

- **admins** : Utilisateurs administrateurs
- **categories** : Catégories d'articles
- **articles** : Articles du magazine
- **comments** : Commentaires sur les articles
- **reactions** : Réactions (like, love, wow, sad, angry)
- **tags** : Tags pour les articles
- **article_tags** : Liaison articles-tags

## 🔐 Créer le premier administrateur

Après le premier démarrage, vous devez créer manuellement le premier super admin dans la base de données :

```sql
-- Connectez-vous à MySQL et exécutez :
USE magazine_rdc;

-- Le mot de passe sera "admin123" (à changer après la première connexion)
INSERT INTO admins (username, email, password, full_name, role) 
VALUES (
  'admin',
  'admin@magazine-rdc.com',
  '$2a$10$YourHashedPasswordHere',
  'Super Administrateur',
  'super_admin'
);
```

Pour générer le hash du mot de passe, vous pouvez utiliser ce script Node.js :

```javascript
const bcrypt = require('bcryptjs');
const password = 'admin123'; // Changez ce mot de passe
bcrypt.hash(password, 10).then(hash => console.log(hash));
```

## 🌐 Routes API

### Authentification

- **POST** `/api/auth/login` - Connexion admin
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```

- **POST** `/api/auth/register` - Créer un admin (protégé, super_admin uniquement)

### Articles

- **GET** `/api/articles` - Liste des articles
  - Query params : `status`, `limit`, `offset`, `category`
  
- **GET** `/api/articles/:slug` - Détails d'un article

- **POST** `/api/articles` - Créer un article (protégé)

### Commentaires

- **GET** `/api/articles/:articleId/comments` - Commentaires d'un article

- **POST** `/api/articles/:articleId/comments` - Ajouter un commentaire

### Réactions

- **GET** `/api/articles/:articleId/reactions` - Statistiques des réactions

- **POST** `/api/articles/:articleId/reactions` - Ajouter/modifier une réaction

### Catégories

- **GET** `/api/categories` - Liste des catégories

### Santé

- **GET** `/api/health` - Vérifier l'état du serveur

## 🔒 Authentification

Les routes protégées nécessitent un token JWT dans le header :

```
Authorization: Bearer <votre_token_jwt>
```

Le token est obtenu lors de la connexion via `/api/auth/login`.

## 🛠️ Scripts disponibles

- `npm start` - Démarrer le serveur en mode production
- `npm run dev` - Démarrer le serveur en mode développement avec nodemon

## 📝 Notes importantes

1. **Sécurité** :
   - Changez `JWT_SECRET` dans `.env` avant de déployer en production
   - N'utilisez jamais le mot de passe par défaut en production
   - Le fichier `.env` ne doit JAMAIS être commité dans Git

2. **CORS** :
   - Par défaut, seul `http://localhost:5173` est autorisé
   - Modifiez `CORS_ORIGIN` dans `.env` pour votre domaine en production

3. **Base de données** :
   - Les tables sont créées automatiquement au démarrage
   - Assurez-vous que MySQL est démarré avant de lancer le serveur

## 🐛 Dépannage

**Erreur de connexion MySQL** :
- Vérifiez que MySQL est démarré
- Vérifiez les identifiants dans `.env`
- Vérifiez que la base de données existe

**Port déjà utilisé** :
- Changez le `PORT` dans `.env`
- Ou arrêtez le processus utilisant le port 5000

## 📄 Licence

ISC
