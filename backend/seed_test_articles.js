const { query, pool } = require('./database');

const slugify = (text) => {
    if (!text) return '';
    return text
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
};

const articles = [
    {
        title: "L'essor de la Fintech en RDC",
        excerpt: "Comment les nouvelles technologies financières transforment l'économie congolaise.",
        content: "<p>La Fintech en République Démocratique du Congo connaît une croissance exponentielle. Avec l'augmentation de la pénétration mobile, les solutions de paiement numérique deviennent la norme.</p><p>De Kinshasa à Lubumbashi, les startups locales innovent pour offrir des services financiers accessibles à tous.</p>",
        category_id: 2,
        is_featured: true,
        image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800"
    },
    {
        title: "Énergies Renouvelables : Le Grand Inga",
        excerpt: "Le projet hydroélectrique du Grand Inga pourrait alimenter toute l'Afrique.",
        content: "<p>Le Grand Inga est l'un des plus grands projets énergétiques au monde. Situé sur le fleuve Congo, il dispose d'un potentiel immense pour transformer le paysage énergétique du continent.</p>",
        category_id: 1,
        is_featured: true,
        image: "https://images.unsplash.com/photo-1466611653911-954ff2131404?w=800"
    },
    {
        title: "Santé Numérique : Télémédecine à Goma",
        excerpt: "La technologie au service de la santé dans l'Est de la RDC.",
        content: "<p>Grâce à la télémédecine, les patients des zones reculées peuvent désormais consulter des spécialistes basés à Kinshasa ou à l'étranger.</p>",
        category_id: 3,
        is_featured: true,
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800"
    },
    {
        title: "Mode Congolaise : Le Sapeur Contemporain",
        excerpt: "L'évolution de la SAPE entre tradition et modernité.",
        content: "<p>La Société des Ambianceurs et des Personnes Élégantes (SAPE) continue d'influencer la mode mondiale avec une touche moderne et audacieuse.</p>",
        category_id: 5,
        is_featured: true,
        image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800"
    },
    {
        title: "Agriculture 2.0 : Drones dans le Kwilu",
        excerpt: "L'utilisation des drones pour optimiser les récoltes de maïs.",
        content: "<p>Les agriculteurs congolais adoptent de plus en plus des technologies de pointe pour surveiller leurs champs et améliorer les rendements.</p>",
        category_id: 2,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1473960130265-55d6c32dddd1?w=800"
    },
    {
        title: "L'Innovation dans les Mines de Cobalt",
        excerpt: "Comment la RDC sécurise sa position de leader mondial.",
        content: "<p>Le cobalt est essentiel pour les batteries des véhicules électriques. La RDC met en place des normes plus strictes pour une extraction responsable.</p>",
        category_id: 4,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1518349619113-03114f06ac3a?w=800"
    },
    {
        title: "Éducation : Le Codage à l'École",
        excerpt: "De nouvelles initiatives pour apprendre la programmation dès le plus jeune âge.",
        content: "<p>Des hubs technologiques ouvrent leurs portes pour former la prochaine génération de développeurs congolais.</p>",
        category_id: 2,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800"
    },
    {
        title: "Conservation : Les Gorilles des Plaines",
        excerpt: "Nouveaux succès pour la protection de l'habitat naturel des gorilles.",
        content: "<p>Le parc de Kahuzi-Biega rapporte une augmentation de la population de gorilles grâce aux efforts conjoints des communautés locales.</p>",
        category_id: 1,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1541414779316-956a5084c0d4?w=800"
    },
    {
        title: "Transports Urbains : Le Train Express de Kin",
        excerpt: "Modernisation des infrastructures ferroviaires dans la capitale.",
        content: "<p>Le projet de métro-léger vise à désengorger le trafic intense de la ville de Kinshasa.</p>",
        category_id: 4,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1474487585632-70d2858102e1?w=800"
    },
    {
        title: "Cuisine Congolaise : Fusion Moderne",
        excerpt: "Quand les chefs revisitent le Liboke avec des techniques modernes.",
        content: "<p>La gastronomie congolaise s'exporte et se réinvente dans les cuisines des grands hôtels.</p>",
        category_id: 5,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
    },
    {
        title: "Startups : Lever de fonds record",
        excerpt: "Une startup de logistique basée à Goma lève 5 millions de dollars.",
        content: "<p>L'écosystème entrepreneurial congolais attire de plus en plus d'investisseurs internationaux.</p>",
        category_id: 4,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800"
    },
    {
        title: "Sport : L'essor du Basketball",
        excerpt: "La ligue nationale attire de nouveaux talents et sponsors.",
        content: "<p>Le basket devient le deuxième sport le plus suivi en RDC après le football.</p>",
        category_id: 5,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800"
    },
    {
        title: "Intelligence Artificielle au Congo",
        excerpt: "Applications pratiques de l'IA pour la gestion forestière.",
        content: "<p>Des chercheurs utilisent l'IA pour surveiller la déforestation en temps réel dans le bassin du Congo.</p>",
        category_id: 2,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800"
    },
    {
        title: "Tourisme : Découvrir le Lac Kivu",
        excerpt: "Le Kivu devient une destination prisée pour le tourisme de luxe.",
        content: "<p>De nouveaux complexes hôteliers offrent des expériences uniques au bord du lac.</p>",
        category_id: 5,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=800"
    },
    {
        title: "Lutte contre Ebola : Succès de la Vaccination",
        excerpt: "Bilan positif de la dernière campagne de vaccination.",
        content: "<p>Grâce aux nouveaux vaccins, la RDC maîtrise mieux les épidémies recurrentes.</p>",
        category_id: 3,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800"
    },
    {
        title: "Musique : L'influence de l'Afrobeats",
        excerpt: "Comment les artistes congolais collaborent avec le Nigéria.",
        content: "<p>La rumba congolaise se mélange aux rythmes Afrobeats pour dominer les charts africains.</p>",
        category_id: 5,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800"
    },
    {
        title: "Pétrole : Nouveaux blocs dans le Graben",
        excerpt: "Exploration des ressources pétrolières dans le respect de l'environnement.",
        content: "<p>Le gouvernement lance de nouveaux appels d'offres pour l'exploration pétrolière.</p>",
        category_id: 4,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"
    },
    {
        title: "Droits des Femmes dans l'Entrepreneuriat",
        excerpt: "Portrait de femmes leaders qui changent le visage du business.",
        content: "<p>De plus en plus de femmes occupent des postes de direction dans les grandes entreprises congolaises.</p>",
        category_id: 4,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800"
    },
    {
        title: "Urbanisme : Kinshasa la verte",
        excerpt: "Projets de reforestation urbaine pour lutter contre la chaleur.",
        content: "<p>La ville lance un vaste programme de plantation d'arbres dans les quartiers populaires.</p>",
        category_id: 1,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=800"
    },
    {
        title: "Crypto-monnaies en RDC : Un refuge ?",
        excerpt: "Pourquoi de plus en plus de jeunes investissent dans le Bitcoin.",
        content: "<p>Face à l'inflation, les crypto-monnaies apparaissent comme une alternative pour épargner.</p>",
        category_id: 2,
        is_featured: false,
        image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800"
    }
];

async function seedArticles() {
    try {
        console.log('--- DÉBUT DU SEEDING DES ARTICLES ---');

        // Récupérer un ID auteur valide
        const admins = await query('SELECT id FROM admins LIMIT 1');
        if (admins.length === 0) {
            console.error('Aucun administrateur trouvé. Veuillez d\'abord créer un compte admin.');
            return;
        }
        const author_id = admins[0].id;

        for (const article of articles) {
            const slug = slugify(article.title);
            const published_at = new Date();

            await query(
                `INSERT INTO articles (title, slug, content, excerpt, featured_image, category_id, author_id, status, is_featured, published_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
                [
                    article.title,
                    slug,
                    article.content,
                    article.excerpt,
                    article.image,
                    article.category_id,
                    author_id,
                    article.is_featured ? 1 : 0,
                    published_at
                ]
            );
            console.log(`✅ Article ajouté : ${article.title}`);
        }

        console.log('\n🚀 Seeding terminé avec succès !');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors du seeding:', error);
        process.exit(1);
    }
}

seedArticles();
