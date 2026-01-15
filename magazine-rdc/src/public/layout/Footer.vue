<template>
  <footer class="site-footer">
    <div class="footer-gradient-overlay"></div>
    <div class="footer-container">
      <div class="footer-content">
        <!-- À propos -->
        <div class="footer-section about">
          
          <h3>Magazine RDC</h3>
          <p class="footer-description">Le média de référence pour l'infrastructure et le développement en République Démocratique du Congo.</p>
        </div>

        <!-- Liens Rapides -->
        <div class="footer-section">
          <h4>Liens Rapides</h4>
          <ul class="footer-links">
            <li><router-link to="/a-propos">À Propos</router-link></li>
            <li><router-link to="/equipe">Équipe</router-link></li>
            <li><router-link to="/contact">Contact</router-link></li>
          </ul>
        </div>

        <!-- Contact -->
        <div class="footer-section">
          <h4>Contactez-nous</h4>
          <ul class="footer-contact">
            <li>
              <Mail :size="18" class="contact-icon" />
              <a href="mailto:info@magazinerdc.com">info@magazinerdc.com</a>
            </li>
            <li>
              <Phone :size="18" class="contact-icon" />
              <a href="tel:+243000000000">+243 000 000 000</a>
            </li>
            <li>
              <MapPin :size="18" class="contact-icon" />
              <span>Kinshasa, RDC</span>
            </li>
          </ul>
        </div>

        <!-- Réseaux Sociaux -->
        <div class="footer-section">
          <h4>Suivez-nous</h4>
          <p class="social-description">Restez connectés avec nous sur les réseaux sociaux</p>
          <div class="social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="social-icon-link facebook" aria-label="Facebook">
              <Facebook :size="20" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" class="social-icon-link youtube" aria-label="YouTube">
              <Youtube :size="20" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="social-icon-link instagram" aria-label="Instagram">
              <Instagram :size="20" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" class="social-icon-link twitter" aria-label="X (Twitter)">
              <Twitter :size="20" />
            </a>
          </div>
        </div>
      </div>

      <!-- Footer Bottom -->
      <div class="footer-bottom">
        <div class="footer-divider"></div>
        <div class="footer-bottom-content">
          <p class="copyright">&copy; {{ new Date().getFullYear() }} Magazine RDC. Tous droits réservés.</p>
          <div class="footer-bottom-links">
            <router-link to="/confidentialite">Politique de confidentialité</router-link>
            <span class="separator">|</span>
            <router-link to="/conditions">Conditions d'utilisation</router-link>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { Facebook, Youtube, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-vue-next';
</script>

<style scoped>
.site-footer {
  position: relative;
  background: linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%);
  color: #fff;
  padding: 1.25rem 0 0; /* Réduit pour égaliser l'espace avec le haut (20px) */
  margin-top: auto;
  margin-bottom: 0;
  overflow: hidden;
  font-family: 'Poppins', sans-serif;
 
 
}

.footer-gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1a5af5 0%, #3b82f6 50%, #1a5af5 100%);
}

.footer-container {
  width: 100% !important;
  max-width: 100% !important;
  padding-left: 3rem !important;
  padding-right: 1rem !important;
  margin: 0 !important;
  position: relative;
  z-index: 1;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 3rem;
  margin-bottom: 3rem;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }
}

/* Section À propos */
.footer-section.about {
  max-width: 300px;
}

.footer-logo {
  margin-bottom: 1rem;
}

.footer-logo-img {
  height: 200px;
  width: 200px;
  padding: 3px 12px;
  
  object-fit: contain;
  object-position: center;
  transition: all 0.3s ease;
}

.footer-logo-img:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.5);
}

.footer-section h3 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #fff;
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.footer-description {
  color: #b0b0c0;
  line-height: 1.6;
  font-size: 0.95rem;
}

/* Section Headers */
.footer-section h4 {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: #fff;
  position: relative;
  padding-bottom: 0.5rem;
}

.footer-section h4::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #1a5af5 0%, transparent 100%);
}

/* Liens Rapides */
.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li {
  margin-bottom: 0.75rem;
}

.footer-links a {
  color: #b0b0c0;
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  display: inline-block;
  position: relative;
}

.footer-links a::before {
  content: '→';
  position: absolute;
  left: -20px;
  opacity: 0;
  transition: all 0.3s ease;
  color: #1a5af5;
}

.footer-links a:hover {
  color: #fff;
  padding-left: 20px;
  transform: translateX(5px);
}

.footer-links a:hover::before {
  opacity: 1;
  left: 0;
}

/* Contact */
.footer-contact {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-contact li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  color: #b0b0c0;
  font-size: 0.95rem;
}

.contact-icon {
  color: #1a5af5;
  flex-shrink: 0;
}

.footer-contact a {
  color: #b0b0c0;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-contact a:hover {
  color: #fff;
}

/* Réseaux Sociaux */
.social-description {
  color: #b0b0c0;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.social-icons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.social-icon-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  color: #b0b0c0;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

.social-icon-link::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.4s ease, height 0.4s ease;
  z-index: 0;
}

.social-icon-link :deep(svg) {
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease;
}

.social-icon-link:hover {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
  border-color: transparent;
}

.social-icon-link:hover :deep(svg) {
  transform: scale(1.1);
}

.social-icon-link:hover::before {
  width: 100%;
  height: 100%;
}

/* Couleurs spécifiques pour chaque réseau social */
.social-icon-link.facebook:hover {
  background: linear-gradient(135deg, #1877f2 0%, #0c5cdb 100%);
  color: white;
}

.social-icon-link.facebook:hover::before {
  background: #1877f2;
}

.social-icon-link.youtube:hover {
  background: linear-gradient(135deg, #ff0000 0%, #cc0000 100%);
  color: white;
}

.social-icon-link.youtube:hover::before {
  background: #ff0000;
}

.social-icon-link.instagram:hover {
  background: linear-gradient(135deg, #e4405f 0%, #f77737 50%, #c13584 100%);
  color: white;
}

.social-icon-link.instagram:hover::before {
  background: linear-gradient(135deg, #e4405f, #f77737, #c13584);
}

.social-icon-link.twitter:hover {
  background: linear-gradient(135deg, #000000 0%, #333333 100%);
  color: white;
}

.social-icon-link.twitter:hover::before {
  background: #000000;
}

.footer-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%);
  margin-bottom: 2rem;
  margin-top: 0;
}

.footer-bottom {
  padding-bottom: 1.5rem;
}

.footer-bottom-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

@media (max-width: 576px) {
  .footer-bottom-content {
    flex-direction: column;
    text-align: center;
  }
}

.copyright {
  color: #7a7a8c;
  font-size: 0.9rem;
  margin: 0;
}

.footer-bottom-links {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.footer-bottom-links a,
.footer-bottom-links router-link,
.footer-bottom-links :deep(a) {
  color: #7a7a8c;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.3s ease;
}

.footer-bottom-links a:hover,
.footer-bottom-links router-link:hover,
.footer-bottom-links :deep(a):hover {
  color: #1a5af5;
}

.separator {
  color: #4a4a5c;
}

/* Responsive adjustments */
@media (max-width: 992px) {
  .site-footer {
    padding: 4rem 0 2rem;
  }
  
  .footer-content {
    gap: 2.5rem;
  }
}

@media (max-width: 576px) {
  .site-footer {
    padding: 3rem 0 1.5rem;
  }
  
  .footer-section.about {
    max-width: 100%;
  }
  
  .footer-logo-img {
    height: 50px;
    width: 85px;
  }
  
  .social-icons {
    justify-content: flex-start;
  }
  
  .social-icon-link {
    width: 40px;
    height: 40px;
  }
}
</style>
