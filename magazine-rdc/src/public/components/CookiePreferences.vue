<template>
  <div class="cookie-preferences">
    <div class="preferences-header">
      <Settings :size="24" />
      <h3>Préférences des Cookies</h3>
    </div>
    
    <div class="current-status">
      <div class="status-badge" :class="consentStatus">
        <CheckCircle v-if="hasConsent" :size="18" />
        <XCircle v-else-if="hasConsent === false" :size="18" />
        <AlertCircle v-else :size="18" />
        <span>{{ statusText }}</span>
      </div>
    </div>

    <div class="preferences-actions">
      <button @click="updateConsent(true)" class="pref-btn pref-btn-accept">
        <Check :size="18" />
        Accepter les cookies
      </button>
      <button @click="updateConsent(false)" class="pref-btn pref-btn-reject">
        <X :size="18" />
        Refuser les cookies
      </button>
      <button @click="clearConsent" class="pref-btn pref-btn-reset">
        <RotateCcw :size="18" />
        Réinitialiser
      </button>
    </div>

    <div v-if="showMessage" class="success-message">
      <CheckCircle :size="18" />
      <span>Vos préférences ont été mises à jour avec succès !</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Settings, CheckCircle, XCircle, AlertCircle, Check, X, RotateCcw } from 'lucide-vue-next';
import { getCookieConsent, setCookieConsent, deleteCookie } from '../../utils/cookies';

const hasConsent = ref(null);
const showMessage = ref(false);

onMounted(() => {
  hasConsent.value = getCookieConsent();
});

const consentStatus = computed(() => {
  if (hasConsent.value === true) return 'status-accepted';
  if (hasConsent.value === false) return 'status-rejected';
  return 'status-none';
});

const statusText = computed(() => {
  if (hasConsent.value === true) return 'Cookies acceptés';
  if (hasConsent.value === false) return 'Cookies refusés';
  return 'Aucune préférence enregistrée';
});

const updateConsent = (accepted) => {
  setCookieConsent(accepted);
  hasConsent.value = accepted;
  displayMessage();
};

const clearConsent = () => {
  deleteCookie('cookie_consent');
  hasConsent.value = null;
  displayMessage();
};

const displayMessage = () => {
  showMessage.value = true;
  setTimeout(() => {
    showMessage.value = false;
  }, 3000);
};
</script>

<style scoped>
.cookie-preferences {
  background-color: #ffffff;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #1a5af5;
}

.preferences-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  color: #1a5af5;
}

.preferences-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.current-status {
  margin-bottom: 1.5rem;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.95rem;
}

.status-accepted {
  background-color: #d4edda;
  color: #155724;
  border: 2px solid #c3e6cb;
}

.status-rejected {
  background-color: #f8d7da;
  color: #721c24;
  border: 2px solid #f5c6cb;
}

.status-none {
  background-color: #fff3cd;
  color: #856404;
  border: 2px solid #ffeeba;
}

.preferences-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.pref-btn {
  flex: 1;
  min-width: 140px;
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.pref-btn-accept {
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.pref-btn-accept:hover {
  background: linear-gradient(135deg, #1548c7 0%, #2563eb 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.4);
}

.pref-btn-reject {
  background: #f44336;
  color: white;
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3);
}

.pref-btn-reject:hover {
  background: #d32f2f;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(244, 67, 54, 0.4);
}

.pref-btn-reset {
  background: #f5f5f5;
  color: #333;
  border: 2px solid #e0e0e0;
}

.pref-btn-reset:hover {
  background: #e8e8e8;
  border-color: #ccc;
  transform: translateY(-2px);
}

.success-message {
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: #d4edda;
  color: #155724;
  border: 2px solid #c3e6cb;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  animation: slideIn 0.3s ease;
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

/* Responsive */
@media (max-width: 768px) {
  .cookie-preferences {
    padding: 1.5rem;
  }

  .preferences-actions {
    flex-direction: column;
  }

  .pref-btn {
    min-width: 100%;
  }
}
</style>
