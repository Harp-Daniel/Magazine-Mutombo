<template>
  <div class="privacy-page">
    <div class="container py-0">
      
      <!-- En-tête -->
      <div class="page-header text-center mb-5">
        <h1 class="page-title">Politique de Confidentialité</h1>
        <p class="page-subtitle">Dernière mise à jour : {{ lastUpdated }}</p>
        <div class="title-underline mx-auto"></div>
      </div>

      <!-- Contenu de la politique -->
      <div class="privacy-content">
        
        <!-- Introduction -->
        <section class="privacy-section">
          <div class="section-icon">
            <Shield :size="28" />
          </div>
          <h2 class="section-title">Introduction</h2>
          <p class="section-text">
            Bienvenue sur Magazine Infrastructure et Développement. Nous nous engageons à protéger votre vie privée et vos données personnelles. 
            Cette politique de confidentialité décrit comment nous collectons, utilisons, partageons et protégeons vos informations 
            lorsque vous utilisez notre site web et nos services.
          </p>
        </section>

        <!-- Collecte des données -->
        <section class="privacy-section">
          <div class="section-icon">
            <Database :size="28" />
          </div>
          <h2 class="section-title">1. Collecte des Données</h2>
          <h3 class="subsection-title">1.1 Informations que nous collectons</h3>
          <p class="section-text">Nous pouvons collecter les types d'informations suivants :</p>
          <ul class="info-list">
            <li><strong>Informations personnelles :</strong> nom, adresse e-mail, numéro de téléphone lorsque vous remplissez un formulaire de contact</li>
            <li><strong>Données de navigation :</strong> adresse IP, type de navigateur, pages visitées, temps passé sur le site</li>
            <li><strong>Cookies et technologies similaires :</strong> pour améliorer votre expérience utilisateur</li>
            <li><strong>Commentaires et interactions :</strong> informations fournies lors de vos interactions avec nos articles et contenus</li>
          </ul>

          <h3 class="subsection-title">1.2 Méthodes de collecte</h3>
          <p class="section-text">Nous collectons ces informations de différentes manières :</p>
          <ul class="info-list">
            <li>Directement auprès de vous (formulaires de contact, inscriptions, commentaires)</li>
            <li>Automatiquement via des technologies de suivi (cookies, analytics)</li>
            <li>Via des services tiers intégrés à notre site</li>
          </ul>
        </section>

        <!-- Utilisation des données -->
        <section class="privacy-section">
          <div class="section-icon">
            <Settings :size="28" />
          </div>
          <h2 class="section-title">2. Utilisation des Données</h2>
          <p class="section-text">Nous utilisons vos données pour :</p>
          <ul class="info-list">
            <li>Répondre à vos demandes et questions via le formulaire de contact</li>
            <li>Améliorer notre contenu et nos services</li>
            <li>Personnaliser votre expérience de navigation</li>
            <li>Analyser les tendances d'utilisation de notre site</li>
            <li>Envoyer des newsletters ou communications (avec votre consentement)</li>
            <li>Assurer la sécurité et prévenir les fraudes</li>
            <li>Respecter nos obligations légales</li>
          </ul>
        </section>

        <!-- Partage des données -->
        <section class="privacy-section">
          <div class="section-icon">
            <Share2 :size="28" />
          </div>
          <h2 class="section-title">3. Partage des Données</h2>
          <p class="section-text">
            Nous ne vendons jamais vos données personnelles. Nous pouvons partager vos informations uniquement dans les cas suivants :
          </p>
          <ul class="info-list">
            <li><strong>Prestataires de services :</strong> partenaires qui nous aident à exploiter notre site (hébergement, analytics)</li>
            <li><strong>Obligations légales :</strong> lorsque la loi l'exige ou pour protéger nos droits</li>
            <li><strong>Transferts d'activité :</strong> en cas de fusion, acquisition ou vente d'actifs</li>
          </ul>
          <p class="section-text">
            Tous nos partenaires sont tenus de respecter la confidentialité de vos données.
          </p>
        </section>

        <!-- Protection des données -->
        <section class="privacy-section">
          <div class="section-icon">
            <Lock :size="28" />
          </div>
          <h2 class="section-title">4. Protection des Données</h2>
          <p class="section-text">
            Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger vos données contre 
            l'accès non autorisé, la modification, la divulgation ou la destruction :
          </p>
          <ul class="info-list">
            <li>Chiffrement SSL/TLS pour les transmissions de données</li>
            <li>Accès restreint aux données personnelles</li>
            <li>Systèmes de surveillance et de détection d'intrusion</li>
            <li>Sauvegardes régulières et sécurisées</li>
            <li>Formation du personnel sur la protection des données</li>
          </ul>
        </section>

        <!-- Vos droits -->
        <section class="privacy-section">
          <div class="section-icon">
            <UserCheck :size="28" />
          </div>
          <h2 class="section-title">5. Vos Droits</h2>
          <p class="section-text">Conformément aux lois sur la protection des données, vous disposez des droits suivants :</p>
          <ul class="info-list">
            <li><strong>Droit d'accès :</strong> obtenir une copie de vos données personnelles</li>
            <li><strong>Droit de rectification :</strong> corriger des données inexactes ou incomplètes</li>
            <li><strong>Droit à l'effacement :</strong> demander la suppression de vos données</li>
            <li><strong>Droit à la limitation :</strong> restreindre le traitement de vos données</li>
            <li><strong>Droit à la portabilité :</strong> recevoir vos données dans un format structuré</li>
            <li><strong>Droit d'opposition :</strong> vous opposer au traitement de vos données</li>
            <li><strong>Droit de retrait du consentement :</strong> retirer votre consentement à tout moment</li>
          </ul>
          <p class="section-text">
            Pour exercer ces droits, contactez-nous à : <a href="mailto:privacy@magazinerdc.com" class="email-link">privacy@magazinerdc.com</a>
          </p>
        </section>

        <!-- Cookies -->
        <section class="privacy-section">
          <div class="section-icon">
            <Cookie :size="28" />
          </div>
          <h2 class="section-title">6. Cookies et Technologies de Suivi</h2>
          <p class="section-text">
            Nous utilisons des cookies et technologies similaires pour améliorer votre expérience. Les types de cookies que nous utilisons incluent :
          </p>
          <ul class="info-list">
            <li><strong>Cookies essentiels :</strong> nécessaires au fonctionnement du site</li>
            <li><strong>Cookies de performance :</strong> pour analyser l'utilisation du site</li>
            <li><strong>Cookies de fonctionnalité :</strong> pour mémoriser vos préférences</li>
            <li><strong>Cookies publicitaires :</strong> pour afficher des publicités pertinentes</li>
          </ul>
          <p class="section-text">
            Vous pouvez gérer vos préférences de cookies via les paramètres de votre navigateur.
          </p>
        </section>

        <!-- Conservation des données -->
        <section class="privacy-section">
          <div class="section-icon">
            <Clock :size="28" />
          </div>
          <h2 class="section-title">7. Conservation des Données</h2>
          <p class="section-text">
            Nous conservons vos données personnelles uniquement pendant la durée nécessaire aux finalités pour lesquelles elles ont été collectées, 
            ou conformément aux obligations légales. Les périodes de conservation varient selon le type de données :
          </p>
          <ul class="info-list">
            <li>Données de contact : tant que vous utilisez nos services</li>
            <li>Données de navigation : généralement 12 à 24 mois</li>
            <li>Données de commentaires : tant que le contenu est publié</li>
          </ul>
        </section>

        <!-- Modifications -->
        <section class="privacy-section">
          <div class="section-icon">
            <FileText :size="28" />
          </div>
          <h2 class="section-title">8. Modifications de cette Politique</h2>
          <p class="section-text">
            Nous pouvons mettre à jour cette politique de confidentialité périodiquement pour refléter les changements dans nos pratiques 
            ou pour d'autres raisons opérationnelles, légales ou réglementaires. La date de la dernière mise à jour est indiquée en haut de cette page.
          </p>
          <p class="section-text">
            Nous vous encourageons à consulter régulièrement cette page pour rester informé de la manière dont nous protégeons vos informations.
          </p>
        </section>

        <!-- Contact -->
        <section class="privacy-section highlighted">
          <div class="section-icon">
            <Mail :size="28" />
          </div>
          <h2 class="section-title">9. Nous Contacter</h2>
          <p class="section-text">
            Si vous avez des questions, préoccupations ou demandes concernant cette politique de confidentialité ou le traitement de vos données personnelles, 
            n'hésitez pas à nous contacter :
          </p>
          <div class="contact-info">
            <p><strong>Email :</strong> <a href="mailto:privacy@magazinerdc.com" class="email-link">privacy@magazinerdc.com</a></p>
            <p><strong>Adresse :</strong> Kinshasa, République Démocratique du Congo</p>
            <p><strong>Téléphone :</strong> +243 000 000 000</p>
          </div>
        </section>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Shield, Database, Settings, Share2, Lock, UserCheck, Cookie, Clock, FileText, Mail } from 'lucide-vue-next';

const lastUpdated = ref('12 Décembre 2024');
</script>

<style scoped>
.privacy-page {
  background-color: #f8f9fa;
  font-family: 'Poppins', sans-serif;
  min-height: 100vh;
  padding-top: 2rem;
  padding-bottom: 3rem;
}

/* En-tête */
.page-header {
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1rem;
  color: #666;
  margin-bottom: 1rem;
}

.title-underline {
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #1a5af5 0%, #3b82f6 100%);
  margin: 0 auto;
}

/* Contenu */
.privacy-content {
  max-width: 900px;
  margin: 0 auto;
}

.privacy-section {
  background-color: #ffffff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
  position: relative;
  border-left: 4px solid #1a5af5;
  transition: all 0.3s ease;
}

.privacy-section:hover {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.privacy-section.highlighted {
  background: linear-gradient(135deg, #f0f7ff 0%, #e8f0fe 100%);
  border-left-color: #1a5af5;
}

.section-icon {
  position: absolute;
  top: 2rem;
  right: 2rem;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 1rem;
  padding-right: 60px;
}

.subsection-title {
  font-size: 1.15rem;
  font-weight: 600;
  color: #333;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}

.section-text {
  font-size: 1rem;
  color: #555;
  line-height: 1.8;
  margin-bottom: 1rem;
}

.info-list {
  list-style: none;
  padding-left: 0;
  margin: 1rem 0;
}

.info-list li {
  padding-left: 1.5rem;
  margin-bottom: 0.75rem;
  position: relative;
  color: #555;
  line-height: 1.7;
}

.info-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #1a5af5;
  font-weight: bold;
  font-size: 1.2rem;
}

.info-list li strong {
  color: #1a1a1a;
  font-weight: 600;
}

.email-link {
  color: #1a5af5;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.email-link:hover {
  color: #1548c7;
  text-decoration: underline;
}

.contact-info {
  background-color: rgba(255, 255, 255, 0.5);
  padding: 1.5rem;
  border-radius: 12px;
  margin-top: 1rem;
}

.contact-info p {
  margin-bottom: 0.75rem;
  color: #333;
  font-size: 1rem;
}

.contact-info p:last-child {
  margin-bottom: 0;
}

/* Responsive */
@media (max-width: 992px) {
  .privacy-section {
    padding: 2rem;
  }

  .page-title {
    font-size: 2rem;
  }

  .section-title {
    font-size: 1.3rem;
  }
}

@media (max-width: 768px) {
  .privacy-section {
    padding: 1.5rem;
  }

  .page-title {
    font-size: 1.8rem;
  }

  .section-icon {
    width: 44px;
    height: 44px;
    top: 1.5rem;
    right: 1.5rem;
  }

  .section-icon :deep(svg) {
    width: 22px;
    height: 22px;
  }

  .section-title {
    font-size: 1.2rem;
    padding-right: 50px;
  }
}

@media (max-width: 576px) {
  .page-title {
    font-size: 1.6rem;
  }

  .page-subtitle {
    font-size: 0.9rem;
  }

  .privacy-section {
    padding: 1.25rem;
  }

  .section-title {
    font-size: 1.1rem;
  }

  .subsection-title {
    font-size: 1rem;
  }

  .section-text {
    font-size: 0.95rem;
  }
}
</style>
