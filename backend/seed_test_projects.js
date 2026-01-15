const { query, pool } = require('./database');

const projects = [
    {
        title: "Construction de l'Hôpital Provincial de Goma",
        description: "Un projet majeur pour renforcer les infrastructures de santé dans le Nord-Kivu. Cet hôpital disposera de 500 lits et d'équipements de pointe.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        status: "active",
        project_date: "2024-03-15",
        category_id: 3,
        is_featured: true
    },
    {
        title: "Modernisation du Port de Matadi",
        description: "Extension des quais et installation de nouveaux portiques pour augmenter la capacité de traitement du fret maritime.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/9bZkp7q19f0",
        status: "active",
        project_date: "2023-11-20",
        category_id: 4,
        is_featured: true
    },
    {
        title: "Parc Solaire de Kolwezi",
        description: "Transition énergétique avec la mise en service d'un parc de 100 000 panneaux solaires pour alimenter les industries minières.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/kJQP7kiw5Fk",
        status: "completed",
        project_date: "2024-01-10",
        category_id: 2,
        is_featured: true
    },
    {
        title: "Rénovation de l'Aéroport d'Inongo",
        description: "Bitumage de la piste et rénovation du terminal passager pour désenclaver la province de Maï-Ndombe.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/l59E79Uf_90",
        status: "active",
        project_date: "2024-05-02",
        category_id: 1,
        is_featured: true
    },
    {
        title: "Programme 'Écoles Vertes' à Kinshasa",
        description: "Installation de systèmes de récupération d'eau de pluie et de potagers scolaires dans 50 écoles de la capitale.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/fWNaR-rxAic",
        status: "active",
        project_date: "2024-02-14",
        category_id: 1,
        is_featured: false
    },
    {
        title: "Digitalisation du Registre du Commerce",
        description: "Mise en place d'une plateforme en ligne pour faciliter la création d'entreprises en moins de 24 heures.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/M7lc1UVf-VE",
        status: "completed",
        project_date: "2023-12-05",
        category_id: 2,
        is_featured: false
    },
    {
        title: "Pont de la Lualaba",
        description: "Construction d'un nouveau pont suspendu pour faciliter les échanges entre le Katanga et le Kasaï.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/8itYp5tO9pQ",
        status: "active",
        project_date: "2024-06-15",
        category_id: 4,
        is_featured: false
    },
    {
        title: "Usine de Traitement d'Eau de Binza",
        description: "Amélioration de la desserte en eau potable pour les quartiers ouest de Kinshasa.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/XqZsoesa55w",
        status: "active",
        project_date: "2024-01-20",
        category_id: 3,
        is_featured: false
    },
    {
        title: "Hub Agro-Industriel de Bukanga Lonzo",
        description: "Relance des activités agricoles à grande échelle pour assurer la sécurité alimentaire.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/uN2R49D_YvA",
        status: "active",
        project_date: "2023-09-12",
        category_id: 4,
        is_featured: false
    },
    {
        title: "Centre de Formation Numérique de Lumbumbashi",
        description: "Formation de 1000 jeunes par an aux métiers du code et du design graphique.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/k85mRPqvMbE",
        status: "completed",
        project_date: "2024-04-10",
        category_id: 2,
        is_featured: false
    },
    {
        title: "Protection des Érosions à Kananga",
        description: "Travaux d'urgence pour stabiliser les sols et protéger les habitations contre les glissements de terrain.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/ScMzIvxBSi4",
        status: "active",
        project_date: "2024-03-30",
        category_id: 1,
        is_featured: false
    },
    {
        title: "Extension du Réseau Électrique de Bandundu",
        description: "Raccordement de 5000 nouveaux foyers au réseau national d'électricité.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/hT_nvWreIhg",
        status: "active",
        project_date: "2024-02-18",
        category_id: 2,
        is_featured: false
    },
    {
        title: "Réhabilitation du Stade de la Concorde",
        description: "Mise aux normes FIFA du stade pour accueillir des compétitions internationales.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/z5X5zhCE6mI",
        status: "completed",
        project_date: "2023-11-15",
        category_id: 5,
        is_featured: false
    },
    {
        title: "Laboratoire de Recherche Médicale de Bukavu",
        description: "Innovation dans la recherche sur les maladies tropicales et les virus émergents.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/f7Xp9MTo4Cg",
        status: "active",
        project_date: "2024-05-12",
        category_id: 3,
        is_featured: false
    },
    {
        title: "Projet de Reforestation du Bassin du Congo",
        description: "Plantation de 5 millions d'arbres sur 10 ans pour préserver le deuxième poumon vert du monde.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/qreHAn2vMEY",
        status: "active",
        project_date: "2024-01-05",
        category_id: 1,
        is_featured: false
    },
    {
        title: "Modernisation des Postes de Douane de Kasumbalesa",
        description: "Installation de scanners haute performance pour fluidifier le passage des camions.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/k9zTzfXmByU",
        status: "active",
        project_date: "2024-04-20",
        category_id: 4,
        is_featured: false
    },
    {
        title: "E-Santé : Carnet de Vaccination Numérique",
        description: "Déploiement national d'une application de suivi vaccinal pour les enfants de 0 à 5 ans.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/6_b7RDuLwcI",
        status: "completed",
        project_date: "2023-10-18",
        category_id: 3,
        is_featured: false
    },
    {
        title: "Inauguration du Musée d'Art Contemporain",
        description: "Espace dédié aux artistes locaux pour promouvoir la culture congolaise à l'international.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/9XU_5i6X3H0",
        status: "completed",
        project_date: "2024-02-28",
        category_id: 5,
        is_featured: false
    },
    {
        title: "Connexion Fibre Optique Kinshasa-Boma",
        description: "Renforcement de l'infrastructure internet haut débit pour la région du Kongo-Central.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/7VnS68U5D_k",
        status: "active",
        project_date: "2024-06-01",
        category_id: 2,
        is_featured: false
    },
    {
        title: "Protection de la Faune au Parc de la Garamba",
        description: "Nouveaux équipements de surveillance par satellite pour lutter contre le braconnage.",
        type: "youtube",
        content_url: "https://www.youtube.com/embed/rPzL19R6S8k",
        status: "active",
        project_date: "2024-03-22",
        category_id: 1,
        is_featured: false
    }
];

async function seedProjects() {
    try {
        console.log('--- DÉBUT DU SEEDING DES PROJETS ---');

        for (const project of projects) {
            await query(
                `INSERT INTO projects (title, description, type, content_url, status, project_date, category_id, is_featured)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    project.title,
                    project.description,
                    project.type,
                    project.content_url,
                    project.status,
                    project.project_date,
                    project.category_id,
                    project.is_featured ? 1 : 0
                ]
            );
            console.log(`✅ Projet ajouté : ${project.title}`);
        }

        console.log('\n🚀 Seeding des projets terminé avec succès !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors du seeding des projets:', error);
        process.exit(1);
    }
}

seedProjects();
