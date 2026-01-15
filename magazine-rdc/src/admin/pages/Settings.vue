<template>
  <div class="settings-page">
    <div class="page-header">
      <h2 class="page-title">Paramètres du Compte</h2>
      <p class="page-subtitle">Gérez vos informations personnelles et votre sécurité</p>
    </div>

    <div class="settings-container">
      <!-- Profile Section -->
      <div class="settings-card">
        <div class="card-header">
          <User :size="24" />
          <h3>Informations du Profil</h3>
        </div>
        
        <form @submit.prevent="updateProfile" class="settings-form">
          <div class="form-group">
            <label>Nom d'utilisateur</label>
            <input 
              v-model="profileForm.username" 
              type="text" 
              class="form-control"
              required
            >
          </div>

          <div class="form-group">
            <label>Email</label>
            <input 
              v-model="profileForm.email" 
              type="email" 
              class="form-control"
              required
            >
          </div>

          <div class="form-group">
            <label>Nom complet</label>
            <input 
              v-model="profileForm.full_name" 
              type="text" 
              class="form-control"
            >
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" :disabled="profileLoading">
              <Save :size="18" />
              <span v-if="!profileLoading">Enregistrer les modifications</span>
              <span v-else>Enregistrement...</span>
            </button>
          </div>

          <div v-if="profileMessage" class="message" :class="profileMessageType">
            {{ profileMessage }}
          </div>
        </form>
      </div>

      <!-- Password Section -->
      <div class="settings-card">
        <div class="card-header">
          <Lock :size="24" />
          <h3>Changer le Mot de Passe</h3>
        </div>
        
        <form @submit.prevent="changePassword" class="settings-form">
          <div class="form-group">
            <label>Mot de passe actuel</label>
            <div class="password-input-wrapper">
              <input 
                v-model="passwordForm.currentPassword" 
                :type="showCurrentPassword ? 'text' : 'password'"
                class="form-control"
                required
              >
              <button 
                type="button" 
                class="toggle-password"
                @click="showCurrentPassword = !showCurrentPassword"
              >
                <Eye v-if="!showCurrentPassword" :size="18" />
                <EyeOff v-else :size="18" />
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Nouveau mot de passe</label>
            <div class="password-input-wrapper">
              <input 
                v-model="passwordForm.newPassword" 
                :type="showNewPassword ? 'text' : 'password'"
                class="form-control"
                required
                minlength="6"
              >
              <button 
                type="button" 
                class="toggle-password"
                @click="showNewPassword = !showNewPassword"
              >
                <Eye v-if="!showNewPassword" :size="18" />
                <EyeOff v-else :size="18" />
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Confirmer le nouveau mot de passe</label>
            <div class="password-input-wrapper">
              <input 
                v-model="passwordForm.confirmPassword" 
                :type="showConfirmPassword ? 'text' : 'password'"
                class="form-control"
                required
              >
              <button 
                type="button" 
                class="toggle-password"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <Eye v-if="!showConfirmPassword" :size="18" />
                <EyeOff v-else :size="18" />
              </button>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" :disabled="passwordLoading">
              <Shield :size="18" />
              <span v-if="!passwordLoading">Changer le mot de passe</span>
              <span v-else>Changement...</span>
            </button>
          </div>

          <div v-if="passwordMessage" class="message" :class="passwordMessageType">
            {{ passwordMessage }}
          </div>
        </form>
      </div>

      <!-- Account Info -->
      <div class="settings-card">
        <div class="card-header">
          <Info :size="24" />
          <h3>Informations du Compte</h3>
        </div>
        
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Rôle</span>
            <span class="info-value badge">{{ user?.role || 'Admin' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Compte créé</span>
            <span class="info-value">{{ formatDate(user?.created_at) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../../store/auth';
import { User, Lock, Save, Shield, Eye, EyeOff, Info } from 'lucide-vue-next';

const authStore = useAuthStore();

const user = ref(authStore.currentUser);

const profileForm = ref({
  username: '',
  email: '',
  full_name: ''
});

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

const profileLoading = ref(false);
const passwordLoading = ref(false);

const profileMessage = ref('');
const profileMessageType = ref('');
const passwordMessage = ref('');
const passwordMessageType = ref('');

// Charger les données du profil
onMounted(() => {
  if (user.value) {
    profileForm.value = {
      username: user.value.username || '',
      email: user.value.email || '',
      full_name: user.value.full_name || ''
    };
  }
});

// Mettre à jour le profil
const updateProfile = async () => {
  profileLoading.value = true;
  profileMessage.value = '';

  try {
    const result = await authStore.updateProfile(profileForm.value);
    
    if (result.success) {
      profileMessage.value = 'Profil mis à jour avec succès !';
      profileMessageType.value = 'success';
      user.value = authStore.currentUser;
    } else {
      profileMessage.value = result.error;
      profileMessageType.value = 'error';
    }
  } catch (error) {
    profileMessage.value = 'Une erreur est survenue';
    profileMessageType.value = 'error';
  } finally {
    profileLoading.value = false;
    setTimeout(() => {
      profileMessage.value = '';
    }, 5000);
  }
};

// Changer le mot de passe
const changePassword = async () => {
  passwordMessage.value = '';

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordMessage.value = 'Les mots de passe ne correspondent pas';
    passwordMessageType.value = 'error';
    return;
  }

  if (passwordForm.value.newPassword.length < 6) {
    passwordMessage.value = 'Le mot de passe doit contenir au moins 6 caractères';
    passwordMessageType.value = 'error';
    return;
  }

  passwordLoading.value = true;

  try {
    const result = await authStore.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    });
    
    if (result.success) {
      passwordMessage.value = 'Mot de passe changé avec succès !';
      passwordMessageType.value = 'success';
      // Réinitialiser le formulaire
      passwordForm.value = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      };
    } else {
      passwordMessage.value = result.error;
      passwordMessageType.value = 'error';
    }
  } catch (error) {
    passwordMessage.value = 'Une erreur est survenue';
    passwordMessageType.value = 'error';
  } finally {
    passwordLoading.value = false;
    setTimeout(() => {
      passwordMessage.value = '';
    }, 5000);
  }
};

// Formater la date
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR');
};
</script>

<style scoped>
.settings-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.page-subtitle {
  color: #6b7280;
  margin: 0;
}

.settings-container {
  display: grid;
  gap: 2rem;
}

.settings-card {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.card-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

.settings-form {
  max-width: 600px;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #374151;
}

.form-control {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #1a5af5;
}

.password-input-wrapper {
  position: relative;
}

.toggle-password {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  transition: color 0.3s;
}

.toggle-password:hover {
  color: #1a5af5;
}

.form-actions {
  margin-top: 2rem;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #1a5af5 0%, #0d47a1 100%);
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 8px;
  font-weight: 500;
}

.message.success {
  background: #d1fae5;
  color: #065f46;
}

.message.error {
  background: #fee2e2;
  color: #991b1b;
}

.info-grid {
  display: grid;
  gap: 1.5rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
}

.info-label {
  font-weight: 600;
  color: #6b7280;
}

.info-value {
  color: #111827;
  font-weight: 500;
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
}

@media (max-width: 768px) {
  .settings-page {
    padding: 1rem;
  }

  .settings-card {
    padding: 1.5rem;
  }

  .settings-form {
    max-width: 100%;
  }
}
</style>
