<template>
  <div class="contact-page">
    <div class="container py-0">
      
      <div class="row g-4">
        
        <!-- Colonne gauche: Informations de contact -->
        <div class="col-lg-5">
          <div class="contact-info-section">
            <h2 class="section-title mb-4">Informations de Contact</h2>
            
            <!-- Adresse -->
            <div class="contact-item">
              <div class="contact-icon">
                <MapPin :size="24" />
              </div>
              <div class="contact-details">
                <h3 class="contact-label">Adresse</h3>
                <p class="contact-text">Kinshasa, République Démocratique du Congo</p>
              </div>
            </div>

            <!-- Téléphone -->
            <div class="contact-item">
              <div class="contact-icon">
                <Phone :size="24" />
              </div>
              <div class="contact-details">
                <h3 class="contact-label">Téléphone</h3>
                <p class="contact-text">+243 XXX XXX XXX</p>
              </div>
            </div>

            <!-- Email -->
            <div class="contact-item">
              <div class="contact-icon">
                <Mail :size="24" />
              </div>
              <div class="contact-details">
                <h3 class="contact-label">Email</h3>
                <p class="contact-text">contact@magazine-rdc.cd</p>
              </div>
            </div>

            <!-- Réseaux sociaux -->
            <div class="social-section mt-5">
              <h3 class="social-title mb-3">Suivez-nous</h3>
              <div class="social-links">
                <a href="#" class="social-link" aria-label="Facebook">
                  <Facebook :size="20" />
                </a>
                <a href="#" class="social-link" aria-label="Twitter">
                  <Twitter :size="20" />
                </a>
                <a href="#" class="social-link" aria-label="Instagram">
                  <Instagram :size="20" />
                </a>
                <a href="#" class="social-link" aria-label="LinkedIn">
                  <Linkedin :size="20" />
                </a>
              </div>
            </div>

          </div>
        </div>

        <!-- Colonne droite: Formulaire de contact -->
        <div class="col-lg-7">
          <div class="contact-form-section">
            <h2 class="section-title mb-4">Envoyez-nous un Message</h2>
            
            <form @submit.prevent="handleSubmit" class="contact-form">
              
              <!-- Nom et Email -->
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="name" class="form-label">Nom complet</label>
                  <input 
                    type="text" 
                    class="form-input" 
                    id="name" 
                    v-model="formData.name"
                    placeholder="Votre nom"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label for="email" class="form-label">Email</label>
                  <input 
                    type="email" 
                    class="form-input" 
                    id="email" 
                    v-model="formData.email"
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <!-- Téléphone et Sujet -->
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="phone" class="form-label">Téléphone</label>
                  <input 
                    type="tel" 
                    class="form-input" 
                    id="phone" 
                    v-model="formData.phone"
                    placeholder="+243 XXX XXX XXX"
                  />
                </div>
                <div class="col-md-6">
                  <label for="subject" class="form-label">Sujet</label>
                  <input 
                    type="text" 
                    class="form-input" 
                    id="subject" 
                    v-model="formData.subject"
                    placeholder="Sujet de votre message"
                    required
                  />
                </div>
              </div>

              <!-- Message -->
              <div class="mb-4">
                <label for="message" class="form-label">Message</label>
                <textarea 
                  class="form-textarea" 
                  id="message" 
                  rows="6"
                  v-model="formData.message"
                  placeholder="Écrivez votre message ici..."
                  required
                ></textarea>
              </div>

              <!-- Bouton d'envoi -->
              <button type="submit" class="submit-btn">
                <Send :size="18" class="me-2" />
                Envoyer le Message
              </button>

            </form>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { MapPin, Phone, Mail, Facebook, Twitter, Instagram, Linkedin, Send } from 'lucide-vue-next';

const formData = ref({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
});

const handleSubmit = () => {
  // Logique d'envoi du formulaire à implémenter
  console.log('Formulaire soumis:', formData.value);
  alert('Message envoyé avec succès!');
  
  // Réinitialiser le formulaire
  formData.value = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };
};
</script>

<style scoped>
.contact-page {
  background-color: #f8f9fa;
  font-family: 'Poppins', sans-serif;
  min-height: 100vh;
  padding-top: 2rem;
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
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 1rem;
}

.title-underline {
  width: 80px;
  height: 4px;
  background-color: #1a5af5;
  margin: 0 auto;
}

/* Section d'informations de contact */
.contact-info-section {
  background-color: #ffffff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  height: 100%;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.contact-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background-color: #e8f0fe;
  color: #1a5af5;
  border-radius: 12px;
  flex-shrink: 0;
}

.contact-details {
  flex: 1;
}

.contact-label {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 0.25rem;
}

.contact-text {
  font-size: 0.95rem;
  color: #666;
  margin: 0;
}

/* Réseaux sociaux */
.social-section {
  padding-top: 2rem;
  border-top: 1px solid #e0e0e0;
}

.social-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background-color: #f5f5f5;
  color: #333;
  border-radius: 50%;
  transition: all 0.3s ease;
  text-decoration: none;
}

.social-link:hover {
  background-color: #1a5af5;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

/* Section du formulaire */
.contact-form-section {
  background-color: #ffffff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.contact-form {
  width: 100%;
}

.form-label {
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 0.95rem;
  font-family: 'Poppins', sans-serif;
  transition: all 0.3s ease;
  outline: none;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #1a5af5;
  box-shadow: 0 0 0 3px rgba(26, 90, 245, 0.1);
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #999;
}

.form-textarea {
  resize: vertical;
  min-height: 150px;
}

/* Bouton d'envoi */
.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 32px;
  background-color: #1a5af5;
  color: white;
  border: none;
  border-radius: 30px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.submit-btn:hover {
  background-color: #1548c7;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.4);
}

.submit-btn:active {
  transform: translateY(0);
}

/* Responsive */
@media (max-width: 992px) {
  .contact-info-section,
  .contact-form-section {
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
  .contact-info-section,
  .contact-form-section {
    padding: 1.5rem;
  }

  .page-title {
    font-size: 1.8rem;
  }

  .contact-item {
    gap: 1rem;
  }

  .contact-icon {
    width: 44px;
    height: 44px;
  }
}

@media (max-width: 576px) {
  .page-title {
    font-size: 1.6rem;
  }

  .page-subtitle {
    font-size: 1rem;
  }

  .submit-btn {
    padding: 12px 24px;
  }
}
</style>
