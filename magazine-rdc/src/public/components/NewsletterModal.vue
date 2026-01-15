<template>
  <Transition name="modal-fade">
    <div v-if="modelValue" class="modal-overlay" @click="closeModal">
      <div class="newsletter-modal floating-animation" @click.stop>
        <!-- Bouton fermer -->
        <button class="close-btn" @click="closeModal">
          <X :size="20" />
        </button>

        <!-- Icône newsletter -->
        <div class="newsletter-icon">
          <Mail :size="48" />
        </div>

        <!-- Contenu -->
        <div class="newsletter-content">
          <h2 class="newsletter-title">📬 Abonnez-vous à notre Newsletter</h2>
          <p class="newsletter-description">
            Restez informé des dernières actualités sur l'infrastructure et le développement en RDC. 
            Recevez nos articles, projets et interviews directement dans votre boîte mail !
          </p>

          <!-- Formulaire -->
          <form @submit.prevent="handleSubmit" class="newsletter-form">
            <!-- Nom complet -->
            <div class="form-group">
              <label for="fullName" class="form-label">
                <User :size="18" />
                Nom complet <span class="required">*</span>
              </label>
              <input
                type="text"
                id="fullName"
                v-model="formData.fullName"
                class="form-input"
                placeholder="Votre nom complet"
                required
              />
            </div>

            <!-- Email -->
            <div class="form-group">
              <label for="email" class="form-label">
                <Mail :size="18" />
                Email <span class="required">*</span>
              </label>
              <input
                type="email"
                id="email"
                v-model="formData.email"
                class="form-input"
                placeholder="votre@email.com"
                required
              />
            </div>

            <!-- Téléphone (optionnel) -->
            <div class="form-group">
              <label for="phone" class="form-label">
                <Phone :size="18" />
                Téléphone (optionnel)
              </label>
              <input
                type="tel"
                id="phone"
                v-model="formData.phone"
                class="form-input"
                placeholder="+243 XXX XXX XXX"
              />
            </div>

            <!-- Profession (optionnel) -->
            <div class="form-group">
              <label for="profession" class="form-label">
                <Briefcase :size="18" />
                Profession (optionnel)
              </label>
              <input
                type="text"
                id="profession"
                v-model="formData.profession"
                class="form-input"
                placeholder="Votre profession"
              />
            </div>

            <!-- Consentement -->
            <div class="consent-group">
              <label class="consent-label">
                <input
                  type="checkbox"
                  v-model="formData.consent"
                  required
                />
                <span>
                  J'accepte de recevoir la newsletter et j'ai lu la 
                  <router-link to="/confidentialite" target="_blank" class="privacy-link">
                    Politique de Confidentialité
                  </router-link>
                </span>
              </label>
            </div>

            <!-- Message d'erreur -->
            <div v-if="error" class="error-message">
              <AlertCircle :size="18" />
              <span>{{ error }}</span>
            </div>

            <!-- Message de succès -->
            <div v-if="success" class="success-message">
              <CheckCircle :size="18" />
              <span>{{ success }}</span>
            </div>

            <!-- Bouton de soumission -->
            <button type="submit" class="submit-btn" :disabled="loading">
              <Send v-if="!loading" :size="20" />
              <div v-else class="spinner"></div>
              {{ loading ? 'Envoi en cours...' : "S'abonner maintenant" }}
            </button>
          </form>

          <!-- Avantages -->
          <div class="benefits">
            <h4 class="benefits-title">Pourquoi s'abonner ?</h4>
            <ul class="benefits-list">
              <li>
                <CheckCircle :size="16" />
                <span>Articles exclusifs sur le développement</span>
              </li>
              <li>
                <CheckCircle :size="16" />
                <span>Accès prioritaire aux nouveaux contenus</span>
              </li>
              <li>
                <CheckCircle :size="16" />
                <span>Interviews et reportages uniques</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch } from 'vue';
import { X, Mail, User, Phone, Briefcase, Send, CheckCircle, AlertCircle } from 'lucide-vue-next';
import { useSubscriberStore } from '../../store/subscribers';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  }
});

const emit = defineEmits(['update:modelValue']);

const subscriberStore = useSubscriberStore();

const formData = ref({
  fullName: '',
  email: '',
  phone: '',
  profession: '',
  consent: false
});

const loading = ref(false);
const error = ref('');
const success = ref('');

const closeModal = () => {
  emit('update:modelValue', false);
};

const resetForm = () => {
  formData.value = {
    fullName: '',
    email: '',
    phone: '',
    profession: '',
    consent: false
  };
  error.value = '';
  success.value = '';
};

const handleSubmit = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  try {
    await subscriberStore.subscribe({
      full_name: formData.value.fullName,
      email: formData.value.email,
      phone: formData.value.phone || null,
      profession: formData.value.profession || null,
      subscribed_at: new Date().toISOString()
    });

    success.value = '✅ Félicitations ! Vous êtes maintenant abonné à notre newsletter.';
    
    setTimeout(() => {
      resetForm();
      closeModal();
    }, 2500);
  } catch (err) {
    console.error('Erreur lors de l\'inscription:', err);
    error.value = err.message || 'Une erreur est survenue. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
};

// Réinitialiser le formulaire quand la modal se ferme
watch(() => props.modelValue, (newVal) => {
  if (!newVal) {
    setTimeout(resetForm, 300);
  }
});
</script>

<style scoped>
/* Overlay de la modale */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
  padding: 20px;
  overflow-y: auto;
}

/* Modale newsletter */
.newsletter-modal {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  border-radius: 24px;
  padding: 48px 40px;
  max-width: 540px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(26, 90, 245, 0.3);
  position: relative;
  border: 2px solid rgba(26, 90, 245, 0.1);
}

/* Animation de mouvement doux (floating) */
@keyframes floating {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.floating-animation {
  animation: floating 3s ease-in-out infinite;
}

/* Bouton fermer */
.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #666;
  z-index: 10;
}

.close-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  transform: rotate(90deg);
  color: #1a1a1a;
}

/* Icône newsletter */
.newsletter-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  border-radius: 50%;
  margin: 0 auto 24px;
  box-shadow: 0 8px 24px rgba(26, 90, 245, 0.3);
  color: white;
}

/* Contenu */
.newsletter-content {
  text-align: center;
}

.newsletter-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
  font-family: 'Poppins', sans-serif;
}

.newsletter-description {
  font-size: 1rem;
  color: #666;
  line-height: 1.6;
  margin-bottom: 32px;
  font-family: 'Poppins', sans-serif;
}

/* Formulaire */
.newsletter-form {
  text-align: left;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-family: 'Poppins', sans-serif;
}

.required {
  color: #f44336;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 0.95rem;
  font-family: 'Poppins', sans-serif;
  transition: all 0.3s ease;
  outline: none;
}

.form-input:focus {
  border-color: #1a5af5;
  box-shadow: 0 0 0 3px rgba(26, 90, 245, 0.1);
}

.form-input::placeholder {
  color: #999;
}

/* Consentement */
.consent-group {
  margin-bottom: 20px;
}

.consent-label {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: #555;
  cursor: pointer;
  font-family: 'Poppins', sans-serif;
}

.consent-label input[type="checkbox"] {
  margin-top: 3px;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.privacy-link {
  color: #1a5af5;
  text-decoration: underline;
  font-weight: 600;
}

.privacy-link:hover {
  color: #1548c7;
}

/* Messages */
.error-message,
.success-message {
  padding: 12px 16px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  font-size: 0.9rem;
  animation: slideIn 0.3s ease;
}

.error-message {
  background-color: #ffebee;
  color: #c62828;
  border: 2px solid #ef5350;
}

.success-message {
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 2px solid #66bb6a;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Bouton de soumission */
.submit-btn {
  width: 100%;
  padding: 16px 32px;
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.1rem;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  box-shadow: 0 8px 20px rgba(26, 90, 245, 0.3);
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 12px 28px rgba(26, 90, 245, 0.4);
  background: linear-gradient(135deg, #1548c7 0%, #2563eb 100%);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Spinner */
.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Avantages */
.benefits {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px dashed #e0e0e0;
}

.benefits-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 16px;
  font-family: 'Poppins', sans-serif;
}

.benefits-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.benefits-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 12px;
  font-size: 0.9rem;
  color: #555;
  font-family: 'Poppins', sans-serif;
}

.benefits-list li svg {
  color: #4caf50;
  flex-shrink: 0;
}

/* Transitions de la modale */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-active .newsletter-modal,
.modal-fade-leave-active .newsletter-modal {
  transition: all 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .newsletter-modal {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}

.modal-fade-leave-to .newsletter-modal {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 576px) {
  .newsletter-modal {
    padding: 36px 24px;
    border-radius: 20px;
  }

  .newsletter-icon {
    width: 80px;
    height: 80px;
    margin-bottom: 20px;
  }

  .newsletter-icon :deep(svg) {
    width: 40px;
    height: 40px;
  }

  .newsletter-title {
    font-size: 1.5rem;
  }

  .newsletter-description {
    font-size: 0.9rem;
    margin-bottom: 24px;
  }

  .submit-btn {
    padding: 14px 24px;
    font-size: 1rem;
  }
}
</style>
