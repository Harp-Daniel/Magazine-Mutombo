<template>
  <div class="admin-create-project">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <h2 class="page-title">{{ isEditing ? 'Modifier le projet' : 'Nouveau Projet' }}</h2>
      </div>
      <div class="header-actions">
        <button type="button" class="btn-secondary" @click="goBack">
          Annuler
        </button>
        <button type="button" class="btn-primary" @click="handleSubmit" :disabled="projectStore.loading">
          <Save :size="20" v-if="!projectStore.loading" />
          <span>{{ projectStore.loading ? 'Chargement...' : (isEditing ? 'Mettre à jour' : 'Créer le projet') }}</span>
        </button>
      </div>
    </div>

    <div class="form-container">
      <form @submit.prevent="handleSubmit" class="project-form">
        <div class="form-main">
          <!-- Section Contenu -->
          <div class="form-section">
            <div class="form-group">
              <label>Titre du projet *</label>
              <input 
                v-model="formData.title" 
                type="text" 
                class="form-control title-input" 
                placeholder="Ex: Route Nationale N°1"
                required
              >
            </div>

             <div class="form-group quill-container" :class="{ 'full-screen': isFullScreen }">
              <div class="label-row">
                <label>Description du projet</label>
              </div>
              <button type="button" class="btn-fullscreen" @click="toggleFullScreen" :title="isFullScreen ? 'Quitter plein écran' : 'Plein écran'">
                <Maximize v-if="!isFullScreen" :size="18" />
                <Minimize v-else :size="18" />
              </button>
               <QuillEditor 
                v-if="!loading"
                v-model:content="formData.description"
                contentType="html"
                theme="snow"
                :toolbar="toolbarOptions"
                class="content-editor"
                placeholder="Description du projet..."
              />
              <div v-else class="editor-loading">
                Chargement de l'éditeur...
              </div>
            </div>

            <div class="form-group">
              <label>Type de contenu *</label>
              <div class="type-toggle">
                <button type="button" :class="{ active: formData.type === 'youtube' }" @click="formData.type = 'youtube'">
                  <Youtube :size="20" /> YouTube
                </button>
                <button type="button" :class="{ active: formData.type === 'video' }" @click="formData.type = 'video'">
                  <Video :size="20" /> Import Vidéo
                </button>
              </div>
            </div>

            <div class="form-group" v-if="formData.type === 'youtube'">
              <label>Lien YouTube (Embed) *</label>
              <input 
                v-model="formData.content_url" 
                type="url" 
                class="form-control" 
                placeholder="https://www.youtube.com/watch?v=..." 
                required
              >
              <small>Collez le lien de la vidéo YouTube</small>
            </div>

            <div class="form-group" v-if="formData.type === 'video'">
              <label>Fichier Vidéo (Max 100MB) *</label>
              <div class="file-upload">
                <input type="file" ref="fileInput" accept="video/mp4,video/webm,video/ogg" @change="handleFileChange" :required="!isEditing">
                <div class="upload-placeholder">
                  <UploadCloud :size="48" />
                  <span v-if="selectedFileName">{{ selectedFileName }}</span>
                  <span v-else>Cliquez pour sélectionner une vidéo</span>
                </div>
              </div>
              <div v-if="isEditing && formData.content_url && !selectedFileName" class="current-file">
                <small>Vidéo actuelle : {{ formData.content_url.split('/').pop() }}</small>
              </div>
            </div>
          </div>
        </div>

        <div class="form-sidebar">
          <!-- Section Organisation -->
          <div class="form-panel">
            <h3>Organisation</h3>
            <div class="form-group">
              <label>Catégorie</label>
              <select v-model="formData.category_id" class="form-control">
                <option value="">Aucune catégorie</option>
                <option v-for="cat in categoriesList" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Date du projet *</label>
              <input v-model="formData.project_date" type="date" class="form-control" required>
            </div>

            <div class="form-group">
              <label>Statut *</label>
              <select v-model="formData.status" class="form-control" required>
                <option value="active">En cours</option>
                <option value="completed">Terminé</option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="formData.is_featured">
                <span>Marquer en vedette</span>
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  ArrowLeft, Save, Youtube, Video, UploadCloud, X, Maximize, Minimize 
} from 'lucide-vue-next';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { projectsAPI, categoriesAPI } from '../../services/api';
import { useProjectStore } from '../../store/projects';

const router = useRouter();
const route = useRoute();
const projectStore = useProjectStore();

const isEditing = computed(() => !!route.params.id);
const loading = ref(true);
const categoriesList = ref([]);
const fileInput = ref(null);
const selectedFileName = ref('');
const isFullScreen = ref(false);

const toolbarOptions = [
  ['bold', 'italic', 'underline', 'strike'],
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  ['link'],
  [{ 'header': 1 }, { 'header': 2 }, { 'header': [1, 2, 3, 4, 5, 6, false] }],
  ['blockquote', 'code-block'],
  [{ 'size': ['small', false, 'large', 'huge'] }],
  [{ 'color': [] }, { 'background': [] }],
  [{ 'font': [] }],
  [{ 'align': [] }],
  ['clean']
];

const toggleFullScreen = () => {
  isFullScreen.value = !isFullScreen.value;
  if (isFullScreen.value) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
};

const formData = ref({
  title: '',
  description: '',
  project_date: new Date().toISOString().split('T')[0],
  status: 'active',
  type: 'youtube',
  content_url: '',
  videoFile: null,
  category_id: '',
  is_featured: false
});

// Charger les catégories
const loadCategories = async () => {
    try {
        const response = await categoriesAPI.getAll();
        categoriesList.value = response.data.categories;
    } catch (e) {
        console.error('Erreur chargement catégories:', e);
    }
};

// Charger le projet si on est en mode édition
const loadProject = async () => {
  if (!isEditing.value) return;
  
  try {
    const response = await projectsAPI.getById(route.params.id);
    const project = response.data.project;

    if (project) {
        formData.value = {
            id: project.id,
            title: project.title,
            description: project.description || '',
            project_date: project.project_date,
            status: project.status,
            type: project.type,
            content_url: project.content_url,
            videoFile: null,
            category_id: project.category_id || '',
            is_featured: !!project.is_featured
        };
    }
  } catch (error) {
    console.error('Erreur chargement projet:', error);
    alert('Impossible de charger le projet');
    router.push('/admin/projects');
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    await Promise.all([loadCategories(), loadProject()]);
  } finally {
    loading.value = false;
  }
  
  // Attendre le rendu du DOM après loading = false
  await nextTick();
});

const goBack = () => {
  router.push('/admin/projects');
};

const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    if (file.size > 100 * 1024 * 1024) {
      alert('La taille du fichier ne doit pas dépasser 100MB');
      event.target.value = '';
      return;
    }
    formData.value.videoFile = file;
    selectedFileName.value = file.name;
  }
};

const handleSubmit = async () => {
  if (!formData.value.title || !formData.value.project_date) {
    alert('Veuillez remplir les champs obligatoires (*)');
    return;
  }

  const data = new FormData();
  data.append('title', formData.value.title);
  data.append('description', formData.value.description || '');
  data.append('project_date', formData.value.project_date);
  data.append('status', formData.value.status);
  data.append('type', formData.value.type);
  data.append('category_id', formData.value.category_id || '');
  data.append('is_featured', formData.value.is_featured || false);

  if (formData.value.type === 'youtube') {
    data.append('content_url', formData.value.content_url);
  } else {
    if (formData.value.videoFile) {
      data.append('video', formData.value.videoFile);
    } else if (isEditing.value) {
      data.append('content_url', formData.value.content_url);
    }
  }

  let result;
  if (isEditing.value) {
    result = await projectStore.updateProject(formData.value.id, data);
  } else {
    result = await projectStore.createProject(data);
  }
  
  if (result.success) {
    router.push('/admin/projects');
  } else {
    alert(result.error);
  }
};
</script>

<style scoped>
.admin-create-project { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 1.5rem 3rem; }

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
  background: #10b981; 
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
.project-form { display: grid; grid-template-columns: minmax(0, 1fr) 350px; gap: 2rem; width: 100%; }

.form-section { 
  background: white; 
  padding: 2rem; 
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
}

.form-control:focus { outline: none; border-color: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1); }

.content-editor {
  min-height: 250px;
  background: white;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  border: 1px solid #e2e8f0;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05); /* Blurred border effect */
  transition: all 0.3s ease;
}

.content-editor:focus-within {
  box-shadow: 0 20px 25px -5px rgba(16, 185, 129, 0.1), 0 8px 10px -6px rgba(16, 185, 129, 0.1);
  border-color: #10b981;
}

.btn-fullscreen {
  position: absolute;
  top: 38px; /* Aligned with Quill tools */
  right: 10px;
  background: transparent;
  border: none;
  color: #4b5563;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
  z-index: 1000;
}

.btn-fullscreen:hover {
  background: #f3f4f6;
  color: #10b981;
}

:deep(.ql-toolbar) {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  border-color: #e2e8f0;
  background: #f8fafc;
  padding-right: 40px; /* Space for the fullscreen button */
}

:deep(.ql-container) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  border-color: #e2e8f0;
}

:deep(.ql-editor) {
  min-height: 250px;
  cursor: text !important;
  -webkit-user-select: text !important;
  user-select: text !important;
  pointer-events: auto !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

:deep(.ql-container.ql-snow) {
  border: none;
}

:deep(.ql-editor.ql-blank::before) {
  pointer-events: none;
}

.editor-loading {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #6b7280;
}

/* Dynamic Toolbar: Hide advanced tools unless full screen */
.quill-container:not(.full-screen) :deep(.ql-toolbar .ql-formats:nth-child(n+4)) {
  display: none;
}

/* Full Screen Mode Adjustments */
.full-screen .btn-fullscreen {
  top: 25px;
  right: 25px;
  background: #f3f4f6;
}

.quill-container.full-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  background: white;
  margin: 0;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.quill-container.full-screen .label-row {
  margin-bottom: 1rem;
}

.quill-container.full-screen :deep(.ql-container) {
  flex: 1;
  overflow-y: auto;
  border-radius: 0;
}

.quill-container.full-screen :deep(.ql-toolbar) {
  flex-wrap: wrap;
  overflow-x: visible;
  border-radius: 0;
}

.quill-container.full-screen :deep(.ql-editor) {
  min-height: calc(100vh - 160px);
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .quill-container.full-screen {
    padding: 0.75rem;
  }
}

.type-toggle { display: flex; gap: 1rem; }
.type-toggle button {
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
.type-toggle button.active {
  border-color: #10b981;
  background: #ecfdf5;
  color: #059669;
}

.file-upload {
  position: relative;
  height: 200px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s;
  background: #f9fafb;
}
.file-upload:hover { border-color: #10b981; background: #f3f4f6; }
.file-upload input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.upload-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; color: #6b7280; }

.checkbox-label { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; font-weight: 500; color: #374151; }
.checkbox-label input { width: 18px; height: 18px; cursor: pointer; }

@media (max-width: 1024px) {
  .project-form { grid-template-columns: 1fr; }
  .form-sidebar { order: -1; }
}
</style>
