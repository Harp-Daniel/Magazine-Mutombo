const { query } = require('./database');

const videoUpdates = {
    "Construction de l'Hôpital Provincial de Goma": "https://www.youtube.com/embed/S908n_k6CqY",
    "Modernisation du Port de Matadi": "https://www.youtube.com/embed/fW_O8C6vL2M",
    "Parc Solaire de Kolwezi": "https://www.youtube.com/embed/Y_9Y6p6n9fI",
    "Rénovation de l'Aéroport d'Inongo": "https://www.youtube.com/embed/9Bv_9SgM3k8",
    "Programme 'Écoles Vertes' à Kinshasa": "https://www.youtube.com/embed/O-Lh_tO4y8E",
    "Digitalisation du Registre du Commerce": "https://www.youtube.com/embed/M9B_O5G_MJU",
    "Pont de la Lualaba": "https://www.youtube.com/embed/S_8qK2qL2gE",
    "Usine de Traitement d'Eau de Binza": "https://www.youtube.com/embed/uN2R49D_YvA",
    "Hub Agro-Industriel de Bukanga Lonzo": "https://www.youtube.com/embed/q_2Y_K8f7L0",
    "Centre de Formation Numérique de Lumbumbashi": "https://www.youtube.com/embed/kJz_K8P5n2Q",
    "Protection des Érosions à Kananga": "https://www.youtube.com/embed/ScMzIvxBSi4",
    "Extension du Réseau Électrique de Bandundu": "https://www.youtube.com/embed/hT_nvWreIhg",
    "Réhabilitation du Stade de la Concorde": "https://www.youtube.com/embed/z5X5zhCE6mI",
    "Laboratoire de Recherche Médicale de Bukavu": "https://www.youtube.com/embed/f7Xp9MTo4Cg",
    "Projet de Reforestation du Bassin du Congo": "https://www.youtube.com/embed/qreHAn2vMEY",
    "Modernisation des Postes de Douane de Kasumbalesa": "https://www.youtube.com/embed/k9zTzfXmByU",
    "E-Santé : Carnet de Vaccination Numérique": "https://www.youtube.com/embed/6_b7RDuLwcI",
    "Inauguration du Musée d'Art Contemporain": "https://www.youtube.com/embed/7VnS68U5D_k",
    "Connexion Fibre Optique Kinshasa-Boma": "https://www.youtube.com/embed/rPzL19R6S8k",
    "Protection de la Faune au Parc de la Garamba": "https://www.youtube.com/embed/9XU_5i6X3H0"
};

async function updateVideos() {
    try {
        console.log('--- MISE À JOUR DES VIDÉOS DE PROJETS ---');

        for (const [title, url] of Object.entries(videoUpdates)) {
            const result = await query(
                `UPDATE projects SET content_url = ? WHERE title = ?`,
                [url, title]
            );
            if (result.affectedRows > 0) {
                console.log(`✅ Vidéo mise à jour pour : ${title}`);
            } else {
                console.log(`⚠️ Projet non trouvé : ${title}`);
            }
        }

        console.log('\n🚀 Mise à jour terminée !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la mise à jour:', error);
        process.exit(1);
    }
}

updateVideos();
