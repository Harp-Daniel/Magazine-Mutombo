-- Script pour ajouter les colonnes manquantes à la table projects
-- Exécutez ce fichier avec MySQL ou via un client de base de données

USE magazine_db;

-- Ajouter la colonne category_id si elle n'existe pas
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS category_id INT,
ADD CONSTRAINT fk_projects_category 
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Ajouter la colonne is_featured si elle n'existe pas  
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;

-- Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(is_featured);

-- Afficher la structure de la table pour vérification
DESCRIBE projects;

SELECT 'Colonnes ajoutées avec succès à la table projects !' AS Message;
