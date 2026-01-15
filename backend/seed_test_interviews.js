const { query } = require('./database');

const interviews = [
    {
        title: "L'avenir de la Tech en RDC : Interview avec un Expert",
        excerpt: "Découvrez comment l'intelligence artificielle et la blockchain peuvent transformer l'économie congolaise.",
        guest_name: "Jean-Pierre Kabangu",
        guest_role: "Directeur Innovation Tech",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/S908n_k6CqY",
        qa_pairs: JSON.stringify([
            { q: "Quel est le plus grand défi pour les startups en RDC ?", a: "L'accès au financement et l'infrastructure énergétique restent les principaux obstacles." },
            { q: "Où voyez-vous la RDC dans 10 ans ?", a: "Comme un hub technologique majeur pour l'Afrique Centrale." }
        ]),
        category_id: 2,
        is_featured: true
    },
    {
        title: "La Rumba Congolaise au Patrimoine de l'UNESCO",
        excerpt: "Une discussion passionnée sur l'impact culturel de la rumba et son héritage mondial.",
        guest_name: "Yvonne Bakandza",
        guest_role: "Musicologue",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/fW_O8C6vL2M",
        qa_pairs: JSON.stringify([
            { q: "Pourquoi la rumba est-elle si importante ?", a: "C'est l'âme de notre peuple, elle raconte notre histoire et nos émotions." }
        ]),
        category_id: 5,
        is_featured: true
    },
    {
        title: "Santé pour tous : Les défis de la couverture universelle",
        excerpt: "Le Ministre de la Santé explique les réformes en cours pour rendre les soins accessibles.",
        guest_name: "Dr. Samuel Mwamba",
        guest_role: "Conseiller au Ministère de la Santé",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/Y_9Y6p6n9fI",
        qa_pairs: JSON.stringify([
            { q: "Comment améliorer l'accès aux soins en milieu rural ?", a: "Grâce à la décentralisation et à la formation de relais communautaires." }
        ]),
        category_id: 3,
        is_featured: true
    },
    {
        title: "Entreprenariat Féminin : Réussir dans un monde d'hommes",
        excerpt: "Trois femmes leaders partagent leurs secrets de réussite dans le secteur minier.",
        guest_name: "Espérance Mbuyi",
        guest_role: "CEO Minérale Plus",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/9Bv_9SgM3k8",
        qa_pairs: JSON.stringify([
            { q: "Quel conseil donneriez-vous aux jeunes femmes ?", a: "N'ayez pas peur d'oser et de prendre votre place à la table des décisions." }
        ]),
        category_id: 4,
        is_featured: true
    },
    {
        title: "Les Gorilles de Montagne : Un trésor à protéger",
        excerpt: "Entretien avec le conservateur du parc des Virunga sur les efforts de protection.",
        guest_name: "Alain Ngoy",
        guest_role: "Eco-garde Forestier",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/O-Lh_tO4y8E",
        qa_pairs: JSON.stringify([
            { q: "Quel est l'état actuel de la population ?", a: "Elle augmente lentement grâce à la surveillance accrue." }
        ]),
        category_id: 1,
        is_featured: false
    },
    {
        title: "Investir en RDC : Opportunités et Risques",
        excerpt: "Un analyste financier décortique le climat des affaires en Afrique Centrale.",
        guest_name: "Marcelle Lufuta",
        guest_role: "Analyste chez InvestRDC",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/M9B_O5G_MJU",
        qa_pairs: JSON.stringify([
            { q: "Quels secteurs sont les plus prometteurs ?", a: "L'agro-industrie et les énergies renouvelables." }
        ]),
        category_id: 4,
        is_featured: false
    },
    {
        title: "Les enjeux du numérique dans l'éducation",
        excerpt: "Comment intégrer les outils digitaux dans les écoles Congolaises ?",
        guest_name: "Professeur Kalala",
        guest_role: "Expert en Éducation Numérique",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/S_8qK2qL2gE",
        qa_pairs: JSON.stringify([
            { q: "Peut-on apprendre sans connexion fibre ?", a: "Oui, avec des contenus hors-ligne et des serveurs locaux." }
        ]),
        category_id: 2,
        is_featured: false
    },
    {
        title: "La mode éthique : Le pari du textile local",
        excerpt: "Une créatrice de mode utilise uniquement des tissus produits en RDC.",
        guest_name: "Bijou Katende",
        guest_role: "Styliste Designer",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/uN2R49D_YvA",
        qa_pairs: JSON.stringify([
            { q: "Pourquoi choisir le local ?", a: "Pour soutenir nos artisans et réduire notre empreinte carbone." }
        ]),
        category_id: 5,
        is_featured: false
    },
    {
        title: "La lutte contre le réchauffement climatique",
        excerpt: "La RDC, pays solution ? Analyse d'un expert climat.",
        guest_name: "Thérèse Kapia",
        guest_role: "Climatologue",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/q_2Y_K8f7L0",
        qa_pairs: JSON.stringify([
            { q: "Qu'est-ce que le 'pays solution' ?", a: "C'est grâce à nos forêts qui captent des milliards de tonnes de CO2." }
        ]),
        category_id: 1,
        is_featured: false
    },
    {
        title: "L'évolution du secteur minier",
        excerpt: "Nouveaux codes miniers et impact sur les communautés locales.",
        guest_name: "Patrick Tshimanga",
        guest_role: "Consultant Géologue",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/kJz_K8P5n2Q",
        qa_pairs: JSON.stringify([
            { q: "La population en profite-t-elle ?", a: "Le nouveau code impose des redevances directes aux communautés." }
        ]),
        category_id: 4,
        is_featured: false
    },
    {
        title: "Les bénéfices du Mobile Money",
        excerpt: "Comment l'argent mobile a inclus les non-bancarisés en RDC.",
        guest_name: "Eric Malu",
        guest_role: "Responsable Stratégie Mobile",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/kJQP7kiw5Fk",
        qa_pairs: JSON.stringify([
            { q: "Est-ce sécurisé ?", a: "Plus sécurisé que le transport de cash, grâce au cryptage mobile." }
        ]),
        category_id: 2,
        is_featured: false
    },
    {
        title: "La cuisine Congolaise sur la scène mondiale",
        excerpt: "Un chef étoilé partage sa vision de la gastronomie moderne.",
        guest_name: "Chef Christian",
        guest_role: "Chef Exécutif",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/f7Xp9MTo4Cg",
        qa_pairs: JSON.stringify([
            { q: "Quel est votre plat préféré à revisiter ?", a: "Le Liboke de poisson avec des techniques de basse température." }
        ]),
        category_id: 5,
        is_featured: false
    },
    {
        title: "Sport et Jeunesse : Le basketball en plein essor",
        excerpt: "Comment la NBA Africa inspire les jeunes de Kinshasa.",
        guest_name: "Serge Kibambe",
        guest_role: "Coach de Basketball",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/5D_K8P5n2Qc",
        qa_pairs: JSON.stringify([
            { q: "Y a-t-il du talent ?", a: "C'est un réservoir naturel immense, on a besoin de plus de terrains." }
        ]),
        category_id: 5,
        is_featured: false
    },
    {
        title: "La cyber-sécurité pour les PME",
        excerpt: "Comment protéger son entreprise contre les attaques en ligne.",
        guest_name: "Anatole Bokassa",
        guest_role: "Expert Cyber-sécurité",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/M7lc1UVf-VE",
        qa_pairs: JSON.stringify([
            { q: "Quelle est la première erreur ?", a: "Utiliser des mots de passe simples et ne pas faire de sauvegardes." }
        ]),
        category_id: 2,
        is_featured: false
    },
    {
        title: "Les vertus des plantes médicinales",
        excerpt: "Redécouverte des remèdes traditionnels validés par la science.",
        guest_name: "Maman Marie",
        guest_role: "Herboriste Chercheuse",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/fWNaR-rxAic",
        qa_pairs: JSON.stringify([
            { q: "La science approuve-t-elle ?", a: "De plus en plus, après des tests rigoureux en laboratoire." }
        ]),
        category_id: 3,
        is_featured: false
    },
    {
        title: "L'urbanisation galopante de Kinshasa",
        excerpt: "Défis de logement et solutions d'aménagement urbain.",
        guest_name: "Architecte Michel",
        guest_role: "Urbaniste",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/8itYp5tO9pQ",
        qa_pairs: JSON.stringify([
            { q: "Faut-il construire en hauteur ?", a: "C'est une nécessité pour optimiser l'espace au centre-ville." }
        ]),
        category_id: 1,
        is_featured: false
    },
    {
        title: "L'art de la photographie en RDC",
        excerpt: "Capturer l'instant et raconter la vie quotidienne à Goma.",
        guest_name: "Sarah Muteba",
        guest_role: "Photographe de Presse",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/uN2R49D_YvA",
        qa_pairs: JSON.stringify([
            { q: "Qu'est-ce qu'une bonne photo ?", a: "Celle qui raconte une histoire sans dire un seul mot." }
        ]),
        category_id: 5,
        is_featured: false
    },
    {
        title: "La logistique en zone de conflit",
        excerpt: "Comment acheminer l'aide humanitaire malgré les obstacles.",
        guest_name: "Robert Kabila",
        guest_role: "Responsable Logistique ONG",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/XqZsoesa55w",
        qa_pairs: JSON.stringify([
            { q: "Quel est le plus dur ?", a: "L'imprévisibilité et l'état des routes pendant la saison des pluies." }
        ]),
        category_id: 4,
        is_featured: false
    },
    {
        title: "Le futur de la radio au Congo",
        excerpt: "Malgré internet, la radio reste le premier média d'information.",
        guest_name: "Papa Simon",
        guest_role: "Animateur Radio Senior",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/kJz_K8P5n2Q",
        qa_pairs: JSON.stringify([
            { q: "Pourquoi ce succès ?", a: "Parce qu'elle est gratuite, accessible partout et parle les langues locales." }
        ]),
        category_id: 5,
        is_featured: false
    },
    {
        title: "La protection des données personnelles",
        excerpt: "Comprendre les nouveaux cadres légaux en RDC.",
        guest_name: "Maître Luc",
        guest_role: "Avocat Conseil",
        media_type: "video",
        media_url: "https://www.youtube.com/embed/9XU_5i6X3H0",
        qa_pairs: JSON.stringify([
            { q: "Mes données sont-elles vraiment privées ?", a: "Aujourd'hui, il y a des lois fortes pour punir les abus." }
        ]),
        category_id: 2,
        is_featured: false
    }
];

async function seedInterviews() {
    try {
        console.log('--- DÉBUT DU SEEDING DES INTERVIEWS ---');

        for (const interview of interviews) {
            await query(
                `INSERT INTO interviews (title, excerpt, guest_name, guest_role, media_type, media_url, qa_pairs, category_id, is_featured, status, published_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', NOW())`,
                [
                    interview.title,
                    interview.excerpt,
                    interview.guest_name,
                    interview.guest_role,
                    interview.media_type,
                    interview.media_url,
                    interview.qa_pairs,
                    interview.category_id,
                    interview.is_featured ? 1 : 0
                ]
            );
            console.log(`✅ Interview ajoutée : ${interview.title}`);
        }

        console.log('\n🚀 Seeding des interviews terminé avec succès !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors du seeding des interviews:', error);
        process.exit(1);
    }
}

seedInterviews();
