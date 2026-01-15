<template>
  <div class="terms-page">
    <div class="container py-0">
      
      <!-- En-tête -->
      <div class="page-header text-center mb-5">
        <h1 class="page-title">Conditions d'Utilisation</h1>
        <p class="page-subtitle">Dernière mise à jour : {{ lastUpdated }}</p>
        <div class="title-underline mx-auto"></div>
      </div>

      <!-- Contenu des conditions -->
      <div class="terms-content">
        
        <!-- Introduction -->
        <section class="terms-section">
          <div class="section-icon">
            <FileText :size="28" />
          </div>
          <h2 class="section-title">Introduction</h2>
          <p class="section-text">
            Bienvenue sur Magazine Infrastructure et Développement. En accédant et en utilisant ce site web, vous acceptez d'être lié par les présentes 
            conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre site.
          </p>
          <p class="section-text">
            Ces conditions régissent votre accès et votre utilisation de tous les contenus, fonctionnalités et services 
            proposés sur notre plateforme.
          </p>
        </section>

        <!-- Acceptation des conditions -->
        <section class="terms-section">
          <div class="section-icon">
            <CheckCircle :size="28" />
          </div>
          <h2 class="section-title">1. Acceptation des Conditions</h2>
          <p class="section-text">
            En utilisant Magazine RDC, vous reconnaissez avoir lu, compris et accepté les présentes conditions d'utilisation 
            ainsi que notre Politique de Confidentialité. Si vous utilisez notre site au nom d'une organisation, vous déclarez 
            avoir l'autorité nécessaire pour engager cette organisation.
          </p>
          <p class="section-text">
            Nous nous réservons le droit de modifier ces conditions à tout moment. Votre utilisation continue du site après 
            de telles modifications constitue votre acceptation des nouvelles conditions.
          </p>
        </section>

        <!-- Utilisation du site -->
        <section class="terms-section">
          <div class="section-icon">
            <Monitor :size="28" />
          </div>
          <h2 class="section-title">2. Utilisation du Site</h2>
          <h3 class="subsection-title">2.1 Licence d'utilisation</h3>
          <p class="section-text">
            Nous vous accordons une licence limitée, non exclusive, non transférable et révocable pour accéder et utiliser 
            notre site à des fins personnelles et non commerciales.
          </p>

          <h3 class="subsection-title">2.2 Restrictions d'utilisation</h3>
          <p class="section-text">Vous vous engagez à ne pas :</p>
          <ul class="info-list">
            <li>Utiliser le site à des fins illégales ou non autorisées</li>
            <li>Tenter d'accéder de manière non autorisée aux systèmes ou réseaux du site</li>
            <li>Copier, reproduire ou distribuer le contenu sans autorisation</li>
            <li>Utiliser des robots, scrapers ou autres moyens automatisés pour accéder au site</li>
            <li>Publier du contenu diffamatoire, obscène, menaçant ou discriminatoire</li>
            <li>Usurper l'identité d'une autre personne ou entité</li>
            <li>Interférer avec le bon fonctionnement du site</li>
          </ul>
        </section>

        <!-- Propriété intellectuelle -->
        <section class="terms-section">
          <div class="section-icon">
            <Copyright :size="28" />
          </div>
          <h2 class="section-title">3. Propriété Intellectuelle</h2>
          <p class="section-text">
            Tous les contenus présents sur Magazine RDC, incluant mais sans s'y limiter : textes, images, logos, vidéos, 
            graphiques, icônes, code source et design, sont la propriété exclusive de Magazine RDC ou de ses partenaires 
            et sont protégés par les lois sur la propriété intellectuelle.
          </p>
          <h3 class="subsection-title">3.1 Utilisation du contenu</h3>
          <ul class="info-list">
            <li>Vous pouvez consulter et télécharger le contenu pour un usage personnel uniquement</li>
            <li>Toute reproduction à des fins commerciales est strictement interdite sans autorisation écrite</li>
            <li>Vous devez créditer Magazine RDC lors de toute citation ou référence à notre contenu</li>
            <li>Les marques commerciales ne peuvent être utilisées sans notre consentement préalable</li>
          </ul>
        </section>

        <!-- Contenu utilisateur -->
        <section class="terms-section">
          <div class="section-icon">
            <MessageSquare :size="28" />
          </div>
          <h2 class="section-title">4. Contenu Utilisateur</h2>
          <p class="section-text">
            Si vous publiez des commentaires ou d'autres contenus sur notre site, vous garantissez que :
          </p>
          <ul class="info-list">
            <li>Vous détenez tous les droits sur le contenu que vous publiez</li>
            <li>Le contenu ne viole aucun droit de tiers</li>
            <li>Le contenu ne contient pas de matériel illégal, diffamatoire ou nuisible</li>
            <li>Vous accordez à Magazine RDC une licence mondiale, perpétuelle et gratuite d'utiliser, modifier et afficher ce contenu</li>
          </ul>
          <p class="section-text">
            Nous nous réservons le droit de supprimer tout contenu que nous jugeons inapproprié, sans préavis.
          </p>
        </section>

        <!-- Liens externes -->
        <section class="terms-section">
          <div class="section-icon">
            <ExternalLink :size="28" />
          </div>
          <h2 class="section-title">5. Liens Externes</h2>
          <p class="section-text">
            Notre site peut contenir des liens vers des sites web tiers. Ces liens sont fournis uniquement pour votre commodité. 
            Nous n'avons aucun contrôle sur le contenu de ces sites et n'assumons aucune responsabilité quant à leur contenu ou 
            leurs pratiques en matière de confidentialité.
          </p>
          <p class="section-text">
            L'inclusion de tout lien n'implique pas notre approbation du site lié.
          </p>
        </section>

        <!-- Limitation de responsabilité -->
        <section class="terms-section">
          <div class="section-icon">
            <AlertTriangle :size="28" />
          </div>
          <h2 class="section-title">6. Limitation de Responsabilité</h2>
          <p class="section-text">
            Magazine RDC s'efforce de fournir des informations exactes et à jour. Cependant :
          </p>
          <ul class="info-list">
            <li>Le site et son contenu sont fournis "tels quels" sans garantie d'aucune sorte</li>
            <li>Nous ne garantissons pas que le site sera toujours disponible ou exempt d'erreurs</li>
            <li>Nous ne sommes pas responsables des dommages directs, indirects ou consécutifs résultant de l'utilisation du site</li>
            <li>Nous ne sommes pas responsables des pertes de données ou de profits liées à l'utilisation du site</li>
            <li>Nous ne sommes pas responsables des erreurs ou omissions dans le contenu</li>
          </ul>
          <p class="section-text">
            Certaines juridictions ne permettent pas l'exclusion de certaines garanties, donc certaines des exclusions 
            ci-dessus peuvent ne pas s'appliquer à vous.
          </p>
        </section>

        <!-- Indemnisation -->
        <section class="terms-section">
          <div class="section-icon">
            <Shield :size="28" />
          </div>
          <h2 class="section-title">7. Indemnisation</h2>
          <p class="section-text">
            Vous acceptez d'indemniser et de dégager Magazine RDC, ses dirigeants, employés et partenaires de toute 
            responsabilité découlant de :
          </p>
          <ul class="info-list">
            <li>Votre utilisation du site</li>
            <li>Votre violation de ces conditions d'utilisation</li>
            <li>Votre violation des droits de tiers, y compris les droits de propriété intellectuelle</li>
            <li>Tout contenu que vous publiez sur le site</li>
          </ul>
        </section>

        <!-- Résiliation -->
        <section class="terms-section">
          <div class="section-icon">
            <XCircle :size="28" />
          </div>
          <h2 class="section-title">8. Résiliation</h2>
          <p class="section-text">
            Nous nous réservons le droit, à notre seule discrétion, de :
          </p>
          <ul class="info-list">
            <li>Suspendre ou résilier votre accès au site à tout moment, sans préavis</li>
            <li>Supprimer tout contenu que vous avez publié</li>
            <li>Modifier ou interrompre tout ou partie du site</li>
          </ul>
          <p class="section-text">
            Vous pouvez cesser d'utiliser le site à tout moment. Les dispositions de ces conditions qui, par leur nature, 
            devraient survivre à la résiliation resteront en vigueur.
          </p>
        </section>

        <!-- Droit applicable -->
        <section class="terms-section">
          <div class="section-icon">
            <Scale :size="28" />
          </div>
          <h2 class="section-title">9. Droit Applicable et Juridiction</h2>
          <p class="section-text">
            Ces conditions d'utilisation sont régies et interprétées conformément aux lois de la République Démocratique du Congo. 
            Tout litige découlant de ces conditions sera soumis à la juridiction exclusive des tribunaux de Kinshasa, RDC.
          </p>
          <p class="section-text">
            Si une disposition de ces conditions est jugée invalide ou inapplicable, les autres dispositions resteront 
            pleinement en vigueur.
          </p>
        </section>

        <!-- Modifications -->
        <section class="terms-section">
          <div class="section-icon">
            <RefreshCw :size="28" />
          </div>
          <h2 class="section-title">10. Modifications des Conditions</h2>
          <p class="section-text">
            Nous nous réservons le droit de modifier ces conditions d'utilisation à tout moment. Les modifications 
            entreront en vigueur dès leur publication sur le site. La date de dernière mise à jour sera indiquée en 
            haut de cette page.
          </p>
          <p class="section-text">
            Il est de votre responsabilité de consulter régulièrement ces conditions. Votre utilisation continue du 
            site après la publication de modifications constitue votre acceptation de ces changements.
          </p>
        </section>

        <!-- Contact -->
        <section class="terms-section highlighted">
          <div class="section-icon">
            <Mail :size="28" />
          </div>
          <h2 class="section-title">11. Nous Contacter</h2>
          <p class="section-text">
            Pour toute question concernant ces conditions d'utilisation, veuillez nous contacter :
          </p>
          <div class="contact-info">
            <p><strong>Email :</strong> <a href="mailto:legal@magazinerdc.com" class="email-link">legal@magazinerdc.com</a></p>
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
import { 
  FileText, CheckCircle, Monitor, Copyright, MessageSquare, 
  ExternalLink, AlertTriangle, Shield, XCircle, Scale, 
  RefreshCw, Mail 
} from 'lucide-vue-next';

const lastUpdated = ref('12 Décembre 2024');
</script>

<style scoped>
.terms-page {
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
.terms-content {
  max-width: 900px;
  margin: 0 auto;
}

.terms-section {
  background-color: #ffffff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
  position: relative;
  border-left: 4px solid #1a5af5;
  transition: all 0.3s ease;
}

.terms-section:hover {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.terms-section.highlighted {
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
  .terms-section {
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
  .terms-section {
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

  .terms-section {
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
