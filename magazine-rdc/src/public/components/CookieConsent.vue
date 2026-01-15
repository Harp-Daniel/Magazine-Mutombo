<template>
  <Transition name="cookie-fade">
    <div v-if="showBanner" class="cookie-consent-overlay">
      <div class="cookie-consent-banner">
        <div class="cookie-icon">
          <Cookie :size="40" />
        </div>
        
        <div class="cookie-content">
          <h3 class="cookie-title">🍪 Nous utilisons des cookies</h3>
          <p class="cookie-text">
            Nous utilisons des cookies pour améliorer votre expérience sur notre site, analyser le trafic et personnaliser le contenu. 
            En cliquant sur "Accepter", vous consentez à l'utilisation de tous les cookies.
          </p>
          <p class="cookie-text-small">
            Pour plus d'informations, consultez notre 
            <router-link to="/confidentialite" class="cookie-link" @click="closeBanner">Politique de Confidentialité</router-link>.
          </p>
        </div>

        <div class="cookie-actions">
          <button @click="acceptCookies" class="cookie-btn cookie-btn-accept">
            <Check :size="18" />
            Accepter
          </button>
          <button @click="rejectCookies" class="cookie-btn cookie-btn-reject">
            <X :size="18" />
            Refuser
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Cookie, Check, X } from 'lucide-vue-next';
import { getCookieConsent, setCookieConsent } from '../../utils/cookies';

const showBanner = ref(false);

onMounted(() => {
  // Vérifier si l'utilisateur a déjà fait un choix
  const consent = getCookieConsent();
  if (consent === null) {
    // Afficher la bannière après un petit délai pour une meilleure UX
    setTimeout(() => {
      showBanner.value = true;
    }, 1000);
  }
});

const acceptCookies = () => {
  setCookieConsent(true);
  showBanner.value = false;
  // Ici, vous pouvez activer les cookies analytiques, publicitaires, etc.
  console.log('Cookies acceptés');
};

const rejectCookies = () => {
  setCookieConsent(false);
  showBanner.value = false;
  // Désactiver les cookies non essentiels
  console.log('Cookies refusés');
};

const closeBanner = () => {
  // Ne pas fermer la bannière sans faire un choix
  // mais permettre de naviguer vers la politique de confidentialité
};
</script>

<style scoped>
.cookie-consent-overlay {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  padding: 1.5rem;
  pointer-events: none;
  display: flex;
  justify-content: center;
  align-items: flex-end;
}

.cookie-consent-banner {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 20px;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  border: 2px solid rgba(26, 90, 245, 0.1);
  position: relative;
  overflow: hidden;
}

.cookie-consent-banner::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1a5af5 0%, #3b82f6 50%, #1a5af5 100%);
}

.cookie-icon {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #fff5e6 0%, #ffe6cc 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff9800;
  animation: cookie-bounce 2s ease-in-out infinite;
}

@keyframes cookie-bounce {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(10deg);
  }
}

.cookie-content {
  padding-right: 70px;
}

.cookie-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 0.75rem;
  font-family: 'Poppins', sans-serif;
}

.cookie-text {
  font-size: 0.95rem;
  color: #555;
  line-height: 1.6;
  margin-bottom: 0.75rem;
  font-family: 'Poppins', sans-serif;
}

.cookie-text-small {
  font-size: 0.875rem;
  color: #666;
  margin-bottom: 0;
  font-family: 'Poppins', sans-serif;
}

.cookie-link {
  color: #1a5af5;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.cookie-link:hover {
  color: #1548c7;
  text-decoration: underline;
}

.cookie-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.cookie-btn {
  flex: 1;
  min-width: 140px;
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.cookie-btn-accept {
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.cookie-btn-accept:hover {
  background: linear-gradient(135deg, #1548c7 0%, #2563eb 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.4);
}

.cookie-btn-reject {
  background: #f5f5f5;
  color: #333;
  border: 2px solid #e0e0e0;
}

.cookie-btn-reject:hover {
  background: #e8e8e8;
  border-color: #ccc;
  transform: translateY(-2px);
}

/* Transitions */
.cookie-fade-enter-active,
.cookie-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.cookie-fade-enter-from {
  opacity: 0;
  transform: translateY(100px) scale(0.9);
}

.cookie-fade-leave-to {
  opacity: 0;
  transform: translateY(100px) scale(0.9);
}

/* Responsive */
@media (max-width: 768px) {
  .cookie-consent-overlay {
    padding: 1rem;
  }

  .cookie-consent-banner {
    padding: 1.5rem;
    gap: 1.25rem;
  }

  .cookie-icon {
    width: 50px;
    height: 50px;
    top: 1rem;
    right: 1rem;
  }

  .cookie-icon :deep(svg) {
    width: 30px;
    height: 30px;
  }

  .cookie-content {
    padding-right: 60px;
  }

  .cookie-title {
    font-size: 1.1rem;
  }

  .cookie-text {
    font-size: 0.9rem;
  }

  .cookie-text-small {
    font-size: 0.8rem;
  }

  .cookie-actions {
    flex-direction: column;
  }

  .cookie-btn {
    min-width: 100%;
  }
}

@media (max-width: 480px) {
  .cookie-consent-banner {
    padding: 1.25rem;
    border-radius: 16px;
  }

  .cookie-icon {
    width: 45px;
    height: 45px;
  }

  .cookie-icon :deep(svg) {
    width: 26px;
    height: 26px;
  }

  .cookie-title {
    font-size: 1rem;
  }

  .cookie-btn {
    padding: 0.75rem 1.25rem;
    font-size: 0.95rem;
  }
}
</style>
