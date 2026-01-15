<template>
  <div class="admin-create-interview">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <h2 class="page-title">{{ isEditing ? 'Modifier l\'interview' : 'Nouvelle Interview' }}</h2>
      </div>
      <div class="header-actions">
        <button type="button" class="btn-secondary" @click="goBack">
          Annuler
        </button>
        <button type="button" class="btn-primary" @click="handleSubmit" :disabled="interviewStore.loading">
          <Save :size="20" v-if="!interviewStore.loading" />
          <span>{{ interviewStore.loading ? 'Chargement...' : (isEditing ? 'Mettre à jour' : 'Publier l\'interview') }}</span>
        </button>
      </div>
    </div>

    <div class="form-container">
      <form @submit.prevent="handleSubmit" class="interview-form">
        <div class="form-main">
          <!-- Section Contenu -->
          <div class="form-section">
            <div class="form-group">
              <label>Titre de l'interview *</label>
              <input 
                v-model="form.title" 
                type="text" 
                class="form-control title-input" 
                placeholder="Entrez le titre principal ici..."
                required
              >
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Nom de l'invité *</label>
                <input v-model="form.guest_name" type="text" class="form-control" placeholder="Ex: Dr. Jean Mukendi" required>
              </div>
              <div class="form-group">
                <label>Fonction / Rôle</label>
                <input v-model="form.guest_role" type="text" class="form-control" placeholder="Ex: Ministre des Infrastructures">
              </div>
            </div>

            <div class="form-group">
              <label>Introduction (Extrait)</label>
              <textarea 
                v-model="form.excerpt" 
                class="form-control" 
                rows="3"
                placeholder="Brève introduction..."
              ></textarea>
            </div>

            <!-- Média -->
            <div class="form-panel-inline">
              <h3>Configuration Média</h3>
              <div class="media-toggle">
                <button type="button" :class="{ active: form.media_type === 'audio' }" @click="form.media_type = 'audio'; form.source_type = 'file'">
                  <Mic :size="20" /> Audio (Podcast)
                </button>
                <button type="button" :class="{ active: form.media_type === 'video' }" @click="form.media_type = 'video'">
                  <Video :size="20" /> Vidéo
                </button>
              </div>
              
              <div v-if="form.media_type === 'video'" class="source-toggle">
                <button type="button" :class="{ active: form.source_type === 'youtube' }" @click="form.source_type = 'youtube'">
                  <Youtube :size="20" /> YouTube
                </button>
                <button type="button" :class="{ active: form.source_type === 'file' }" @click="form.source_type = 'file'">
                  <UploadCloud :size="20" /> Import Fichier
                </button>
              </div>

              <div v-if="form.media_type === 'video' && form.source_type === 'youtube'" class="form-group">
                <label>Lien YouTube *</label>
                <input v-model="form.youtube_url" type="url" class="form-control" placeholder="https://www.youtube.com/watch?v=..." required>
              </div>
              
              <div v-if="form.media_type === 'audio' || (form.media_type === 'video' && form.source_type === 'file')" class="form-group">
                <label>{{ form.media_type === 'audio' ? 'Fichier Audio' : 'Fichier Vidéo' }} *</label>
                <div class="file-upload">
                  <input type="file" :accept="form.media_type === 'audio' ? 'audio/*' : 'video/*'" @change="handleMediaChange" :required="!isEditing && !form.mediaFile">
                  <div class="upload-placeholder">
                    <UploadCloud :size="48" />
                    <span v-if="selectedMediaName">{{ selectedMediaName }}</span>
                    <span v-else>Cliquez pour uploader le média</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Q&A Builder -->
            <div class="form-panel-inline">
              <div class="panel-header">
                <h3>Questions / Réponses</h3>
                <button type="button" class="btn-add" @click="addQA">
                  <Plus :size="18" /> Ajouter
                </button>
              </div>
              
              <div class="qa-list">
                <div v-for="(qa, index) in form.qa_pairs" :key="index" class="qa-item">
                  <div class="qa-header">
                    <span>Question {{ index + 1 }}</span>
                    <button type="button" class="btn-remove" @click="removeQA(index)">
                      <Trash2 :size="16" />
                    </button>
                  </div>
                  <input v-model="qa.question" placeholder="Question..." class="form-control qa-input-q">
                  <textarea v-model="qa.answer" placeholder="Réponse..." rows="3" class="form-control qa-input-a"></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-sidebar">
          <!-- Organisation -->
          <div class="form-panel">
            <h3>Organisation</h3>
            <div class="form-group">
              <label>Catégorie</label>
              <select v-model="form.category_id" class="form-control">
                <option value="">Aucune catégorie</option>
                <option v-for="cat in categoriesList" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="form.is_featured">
                <span>Marquer en vedette</span>
              </label>
            </div>
          </div>

          <!-- Photo Invité -->
          <div class="form-panel">
            <h3>Photo de l'invité</h3>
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
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useInterviewStore } from '../../store/interviews';
import { categoriesAPI } from '../../services/api';
import { 
  ArrowLeft, Save, Youtube, Video, Mic, UploadCloud, X, Trash2, Plus, User 
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const interviewStore = useInterviewStore();

const isEditing = computed(() => !!route.params.id);
const categoriesList = ref([]);
const photoInput = ref(null);
const photoPreview = ref(null);
const selectedMediaName = ref('');

const form = ref({
  guest_name: '',
  guest_role: '',
  title: '',
  excerpt: '',
  media_type: 'audio',
  source_type: 'file',
  youtube_url: '',
  qa_pairs: [{ question: '', answer: '' }],
  photoFile: null,
  mediaFile: null,
  category_id: '',
  is_featured: false
});

const loadCategories = async () => {
    try {
        const response = await categoriesAPI.getAll();
        categoriesList.value = response.data.categories;
    } catch (e) {
        console.error('Erreur chargement catégories:', e);
    }
};

const loadInterview = async () => {
  if (!isEditing.value) return;
  
  try {
    let interview = interviewStore.interviews.find(i => i.id == route.params.id);
    if (!interview) {
        await interviewStore.fetchInterviews();
        interview = interviewStore.interviews.find(i => i.id == route.params.id);
    }

    if (interview) {
        let qa_pairs = [];
        try {
            if (typeof interview.qa_pairs === 'string') {
                qa_pairs = JSON.parse(interview.qa_pairs);
            } else if (Array.isArray(interview.qa_pairs)) {
                qa_pairs = interview.qa_pairs;
            } else if (interview.qa_pairs) {
                qa_pairs = [interview.qa_pairs];
            }
        } catch (e) {
            console.error('Erreur parsing qa_pairs:', e);
            qa_pairs = [{ question: '', answer: '' }];
        }

        form.value = {
            id: interview.id,
            guest_name: interview.guest_name,
            guest_role: interview.guest_role || '',
            title: interview.title,
            excerpt: interview.excerpt || '',
            media_type: interview.media_type,
            source_type: interview.source_type || (interview.media_url?.includes('youtube.com') || interview.media_url?.includes('youtu.be') ? 'youtube' : 'file'),
            youtube_url: interview.media_url || '',
            qa_pairs: qa_pairs.length > 0 ? qa_pairs : [{ question: '', answer: '' }],
            photoFile: null,
            mediaFile: null,
            category_id: interview.category_id || '',
            is_featured: !!interview.is_featured
        };
        photoPreview.value = interview.guest_photo;
    }
  } catch (error) {
    console.error('Erreur chargement interview:', error);
    alert('Impossible de charger l\'interview');
    router.push('/admin/interviews');
  }
};

onMounted(async () => {
  await loadCategories();
  await loadInterview();
});

const goBack = () => {
  router.push('/admin/interviews');
};

const triggerPhotoInput = () => {
  photoInput.value.click();
};

const handlePhotoChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    form.value.photoFile = file;
    photoPreview.value = URL.createObjectURL(file);
  }
};

const removePhoto = () => {
  form.value.photoFile = null;
  photoPreview.value = null;
};

const handleMediaChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 100 * 1024 * 1024) {
      alert('Fichier trop lourd (Max 100MB)');
      return;
    }
    form.value.mediaFile = file;
    selectedMediaName.value = file.name;
  }
};

const addQA = () => {
  form.value.qa_pairs.push({ question: '', answer: '' });
};

const removeQA = (index) => {
  form.value.qa_pairs.splice(index, 1);
};

const handleSubmit = async () => {
  if (!form.value.title || !form.value.guest_name) {
    alert('Veuillez remplir les champs obligatoires (*)');
    return;
  }

  const validQA = form.value.qa_pairs.filter(qa => qa.question && qa.answer);
  
  const formData = new FormData();
  formData.append('guest_name', form.value.guest_name);
  formData.append('guest_role', form.value.guest_role || '');
  formData.append('title', form.value.title);
  formData.append('excerpt', form.value.excerpt || '');
  formData.append('media_type', form.value.media_type);
  formData.append('source_type', form.value.source_type);
  formData.append('qa_pairs', JSON.stringify(validQA));
  formData.append('category_id', form.value.category_id || '');
  formData.append('is_featured', form.value.is_featured || false);
  
  if (form.value.photoFile) {
    formData.append('photo', form.value.photoFile);
  } else if (isEditing.value && photoPreview.value) {
    // Envoyer le chemin de la photo actuelle pour la conserver
    formData.append('existing_photo', photoPreview.value);
  }
  
  if (form.value.media_type === 'video' && form.value.source_type === 'youtube') {
    formData.append('media_url', form.value.youtube_url);
  } else if (form.value.mediaFile) {
    formData.append('media', form.value.mediaFile);
  } else if (isEditing.value) {
    // Garder l'URL média existante (peut être un lien YouTube ou un chemin de fichier)
    formData.append('media_url', form.value.youtube_url);
  }

  let result;
  if (isEditing.value) {
    result = await interviewStore.updateInterview(form.value.id, formData);
  } else {
    result = await interviewStore.createInterview(formData);
  }
  
  if (result.success) {
    router.push('/admin/interviews');
  } else {
    alert(result.error);
  }
};
</script>

<style scoped>
.admin-create-interview { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 1.5rem 3rem; }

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
}
.btn-back:hover { background: #e5e7eb; }

.btn-primary { 
  background: #f59e0b; 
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
.interview-form { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; width: 100%; }

.form-section { 
  background: white; 
  padding: 2rem; 
  border-radius: 12px; 
  box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
}

.form-panel, .form-panel-inline { 
  background: white; 
  padding: 1.5rem; 
  border-radius: 12px; 
  box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
  margin-bottom: 1.5rem;
}

.form-panel-inline { margin-top: 1.5rem; padding: 2rem; }

.form-panel h3, .form-panel-inline h3 { font-size: 1rem; font-weight: 600; margin-bottom: 1.25rem; color: #111827; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.75rem; }

.form-group { margin-bottom: 1.5rem; }
.form-group:last-child { margin-bottom: 0; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: #4b5563; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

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
.form-control:focus { outline: none; border-color: #f59e0b; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1); }

.media-toggle, .source-toggle { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
.media-toggle button, .source-toggle button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.2s;
}
.media-toggle button.active, .source-toggle button.active {
  border-color: #f59e0b;
  background: #fffbeb;
  color: #d97706;
}

.file-upload {
  position: relative;
  height: 200px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  background: #f9fafb;
}
.file-upload:hover { border-color: #f59e0b; background: #fffbeb; }
.file-upload input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.upload-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; color: #6b7280; text-align: center; }

.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.75rem; }
.panel-header h3 { border: none; margin: 0; padding: 0; }
.btn-add { background: #eef2ff; color: #4f46e5; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.25rem; }

.qa-list { display: flex; flex-direction: column; gap: 1.5rem; }
.qa-item { background: #f9fafb; padding: 1.5rem; border-radius: 12px; border: 1px solid #e5e7eb; }
.qa-header { display: flex; justify-content: space-between; margin-bottom: 1rem; font-weight: 600; color: #374151; }
.btn-remove { background: #fee2e2; color: #ef4444; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.qa-input-q { margin-bottom: 0.75rem; text-align: left; text-align-last: left; }
.qa-input-a { text-align: left; text-align-last: left; }

.image-upload-area { border: 2px dashed #d1d5db; border-radius: 12px; height: 200px; display: flex; align-items: center; justify-content: center; cursor: pointer; background: #f9fafb; position: relative; overflow: hidden; }
.image-preview { width: 100%; height: 100%; }
.image-preview img { width: 100%; height: 100%; object-fit: cover; }
.btn-remove-image { position: absolute; top: 0.5rem; right: 0.5rem; background: white; border: none; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }

.checkbox-label { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; font-weight: 500; }
.checkbox-label input { width: 18px; height: 18px; }

@media (max-width: 1024px) {
  .interview-form { grid-template-columns: 1fr; }
  .form-sidebar { order: -1; }
}
</style>
