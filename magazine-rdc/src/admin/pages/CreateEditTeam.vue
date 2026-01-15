<template>
  <div class="admin-create-team">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <h2 class="page-title">{{ isEditing ? 'Modifier le membre' : 'Ajouter un membre' }}</h2>
      </div>
      <div class="header-actions">
        <button type="button" class="btn-secondary" @click="goBack">
          Annuler
        </button>
        <button type="button" class="btn-primary" @click="handleSubmit" :disabled="saving">
          <Save :size="20" v-if="!saving" />
          <span>{{ saving ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Enregistrer') }}</span>
        </button>
      </div>
    </div>

    <div class="form-container">
      <form @submit.prevent="handleSubmit" class="team-form">
        <div class="form-main">
          <!-- Section Infos -->
          <div class="form-section">
            <div class="form-group">
              <label>Nom complet *</label>
              <input 
                v-model="form.name" 
                type="text" 
                class="form-control title-input" 
                placeholder="Ex: Jean Mukendi"
                required
              >
            </div>

            <div class="form-group">
              <label>Rôle / Poste *</label>
              <input 
                v-model="form.role" 
                type="text" 
                class="form-control" 
                placeholder="Ex: Rédacteur en Chef"
                required
              >
            </div>

            <div class="form-group">
              <label>Bio (optionnel)</label>
              <textarea 
                v-model="form.bio" 
                class="form-control" 
                rows="8"
                placeholder="Décrivez brièvement le parcours ou le rôle du membre..."
              ></textarea>
            </div>
          </div>
        </div>

        <div class="form-sidebar">
          <!-- Photo -->
          <div class="form-panel">
            <h3>Photo du membre</h3>
            <div class="image-upload-area">
              <div v-if="photoPreview" class="image-preview">
                <img :src="photoPreview" alt="Aperçu">
                <button type="button" class="btn-remove-image" @click="removePhoto">
                  <X :size="20" />
                </button>
              </div>
              <div v-else class="upload-placeholder" @click="triggerPhotoInput">
                <User :size="60" />
                <p>Uploader une photo</p>
                <small>Format carré recommandé</small>
              </div>
              <input 
                ref="photoInput"
                type="file" 
                accept="image/*"
                @change="handlePhotoChange"
                style="display: none"
              >
            </div>
          </div>

          <!-- Aide -->
          <div class="form-panel help-panel">
            <h3>Aide</h3>
            <p>Remplissez le nom et le rôle pour identifier le membre de l'équipe. La photo sera affichée sur la page "À propos" du site.</p>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Save, X, User } from 'lucide-vue-next';
import { teamAPI } from '../../services/api';

const router = useRouter();
const route = useRoute();

const isEditing = computed(() => !!route.params.id);
const saving = ref(false);
const photoInput = ref(null);
const photoPreview = ref(null);

const form = ref({
  name: '',
  role: '',
  bio: '',
  photo: null
});

const loadMember = async () => {
  if (!isEditing.value) return;
  
  try {
    const response = await teamAPI.getAll();
    const members = response.data.members;
    const member = members.find(m => m.id == route.params.id);
    
    if (member) {
      form.value = {
        name: member.name,
        role: member.role,
        bio: member.bio || '',
        photo: null
      };
      photoPreview.value = member.photo_url;
    } else {
      router.push('/admin/team');
    }
  } catch (error) {
    console.error('Erreur chargement membre:', error);
    alert('Impossible de charger les données du membre');
    router.push('/admin/team');
  }
};

onMounted(loadMember);

const goBack = () => {
  router.push('/admin/team');
};

const triggerPhotoInput = () => {
  photoInput.value.click();
};

const handlePhotoChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    form.value.photo = file;
    photoPreview.value = URL.createObjectURL(file);
  }
};

const removePhoto = () => {
  form.value.photo = null;
  photoPreview.value = null;
};

const handleSubmit = async () => {
  if (!form.value.name || !form.value.role) {
    alert('Le nom et le rôle sont obligatoires');
    return;
  }

  saving.value = true;
  try {
    const formData = new FormData();
    formData.append('name', form.value.name);
    formData.append('role', form.value.role);
    formData.append('bio', form.value.bio);
    if (form.value.photo) {
      formData.append('photo', form.value.photo);
    }

    if (isEditing.value) {
      await teamAPI.update(route.params.id, formData);
    } else {
      await teamAPI.create(formData);
    }

    router.push('/admin/team');
  } catch (error) {
    console.error('Erreur sauvegarde:', error);
    alert('Erreur lors de l\'enregistrement');
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.admin-create-team { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 1.5rem 3rem; }

.page-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin: 1.5rem 0 2rem;
  background: white;
  padding: 1.25rem 2rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  position: sticky;
  top: 1rem;
  z-index: 10;
}

.header-left { display: flex; align-items: center; gap: 1rem; }
.header-actions { display: flex; gap: 0.75rem; }

.page-title { font-size: 1.5rem; font-weight: 700; color: #111827; margin: 0; }

.btn-back { 
  background: #f3f4f6; 
  border: none; 
  border-radius: 50%; 
  width: 40px; 
  height: 40px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer;
  transition: background 0.2s;
}
.btn-back:hover { background: #e5e7eb; }

.btn-primary { 
  background: #8b5cf6; 
  color: white; 
  border: none; 
  padding: 0.75rem 1.5rem; 
  border-radius: 8px; 
  display: flex; 
  align-items: center; 
  gap: 0.5rem; 
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

.btn-secondary { 
  background: #fff; 
  color: #374151; 
  border: 1px solid #d1d5db; 
  padding: 0.75rem 1.5rem; 
  border-radius: 8px; 
  font-weight: 600;
  cursor: pointer;
}

.form-container { display: flex; }
.team-form { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; width: 100%; }

.form-section { 
  background: white; 
  padding: 2.5rem; 
  border-radius: 12px; 
  box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
}

.form-panel { 
  background: white; 
  padding: 1.5rem; 
  border-radius: 12px; 
  box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
  margin-bottom: 1.5rem;
}
.form-panel h3 { font-size: 1rem; font-weight: 600; margin-bottom: 1.25rem; color: #111827; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.75rem; }

.form-group { margin-bottom: 1.5rem; }
.form-group:last-child { margin-bottom: 0; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: #4b5563; }

.title-input { font-size: 1.25rem; font-weight: 600; padding: 1rem; }

.form-control { 
  width: 100%; 
  padding: 1rem 1rem; 
  border: 1px solid #d1d5db; 
  border-radius: 8px; 
  font-size: 1rem;
  line-height: 1.5;
  min-height: 54px;
  transition: border-color 0.2s, box-shadow 0.2s;
  text-align: center;
  text-align-last: center;
}

.form-control:focus { outline: none; border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1); }

textarea.form-control { text-align: left; text-align-last: left; }

.image-upload-area { 
  border: 2px dashed #d1d5db; 
  border-radius: 12px; 
  height: 250px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer;
  background: #f9fafb;
  position: relative;
  overflow: hidden;
}
.image-upload-area:hover { border-color: #8b5cf6; background: #f5f3ff; }

.upload-placeholder { text-align: center; color: #6b7280; }
.upload-placeholder p { margin: 0.5rem 0 0; font-weight: 500; }
.upload-placeholder small { font-size: 0.75rem; }

.image-preview { width: 100%; height: 100%; }
.image-preview img { width: 100%; height: 100%; object-fit: cover; }

.btn-remove-image { 
  position: absolute; 
  top: 0.5rem; 
  right: 0.5rem; 
  background: white; 
  border: none; 
  border-radius: 50%; 
  width: 32px; 
  height: 32px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  color: #ef4444;
}

.help-panel p { font-size: 0.875rem; color: #6b7280; line-height: 1.6; }

@media (max-width: 1024px) {
  .team-form { grid-template-columns: 1fr; }
  .form-sidebar { order: -1; }
}
</style>
