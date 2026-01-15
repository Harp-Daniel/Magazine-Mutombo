-- Script d'initialisation de la base de données
-- Exécutez ce fichier avec : mysql -u root -p < init-db.sql

CREATE DATABASE IF NOT EXISTS magazine_rdc CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE magazine_rdc;

-- Afficher un message de confirmation
SELECT 'Base de données magazine_rdc créée avec succès !' AS Message;
