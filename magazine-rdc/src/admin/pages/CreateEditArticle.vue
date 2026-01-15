<template>
  <div class="admin-create-article">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <h2 class="page-title">{{ isEditing ? 'Modifier l\'article' : 'Nouvel Article' }}</h2>
      </div>
      <div class="header-actions">
        <button type="button" class="btn-secondary" @click="goBack">
          Annuler
        </button>
        <button type="button" class="btn-primary" @click="saveArticle('published')" :disabled="saving">
          <Save :size="20" v-if="!saving" />
          <span>{{ saving ? 'Chargement...' : (isEditing ? 'Mettre à jour' : 'Publier') }}</span>
        </button>
      </div>
    </div>

    <div class="form-container">
      <form @submit.prevent="saveArticle('published')" class="article-form">
        <div class="form-main">
          <!-- Section Contenu -->
          <div class="form-section">
            <div class="form-group">
              <label>Titre de l'article *</label>
              <input 
                v-model="formData.title" 
                type="text" 
                class="form-control title-input" 
                placeholder="Entrez le titre ici..."
                required
              >
            </div>

            <div class="form-group">
              <label>Extrait / Résumé</label>
              <textarea 
                v-model="formData.excerpt" 
                class="form-control" 
                rows="3"
                placeholder="Un court résumé pour les listes d'articles..."
              ></textarea>
            </div>

            <div class="form-group quill-container" :class="{ 'full-screen': isFullScreen }">
              <div class="label-row">
                <label>Contenu complet *</label>
                <button type="button" class="btn-fullscreen" @click="toggleFullScreen" :title="isFullScreen ? 'Quitter plein écran' : 'Plein écran'">
                  <Maximize v-if="!isFullScreen" :size="18" />
                  <Minimize v-else :size="18" />
                </button>
              </div>
              <QuillEditor 
                v-if="!loading"
                v-model:content="formData.content"
                contentType="html"
                theme="snow"
                :toolbar="toolbarOptions"
                class="content-editor"
                ref="quillEditor"
                placeholder="Écrivez votre article ici..."
              />
              <div v-else class="editor-loading">
                Chargement de l'éditeur...
              </div>
            </div>
          </div>
        </div>

        <div class="form-sidebar">
          <!-- Section Catégorie -->
          <div class="form-panel">
            <h3>Organisation</h3>
            <div class="form-group">
              <label>Catégorie *</label>
              <select v-model="formData.category_id" class="form-control" required>
                <option value="" disabled>-- Choisir une catégorie --</option>
                <option v-for="cat in categoriesList" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="formData.is_featured">
                <span>Article en tendance (Vedette)</span>
              </label>
            </div>
          </div>

          <!-- Section Image -->
          <div class="form-panel">
            <h3>Image de couverture</h3>
            <div class="image-upload-area">
              <div v-if="imagePreview" class="image-preview">
                <img :src="imagePreview" alt="Aperçu">
                <button type="button" class="btn-remove-image" @click="removeImage">
                  <X :size="20" />
                </button>
              </div>
              <div v-else class="upload-placeholder" @click="triggerFileInput">
                <Upload :size="40" />
                <p>Cliquez pour uploader</p>
                <small>Max 5MB</small>
              </div>
              <input 
                ref="fileInput"
                type="file" 
                accept="image/*"
                @change="handleImageUpload"
                style="display: none"
              >
            </div>
          </div>

          <!-- Section Statut Info -->
          <div class="form-panel status-panel" v-if="isEditing">
            <h3>Informations</h3>
            <div class="status-info">
              <div class="info-row">
                <span class="label">Statut actuel:</span>
                <span class="badge" :class="'badge-' + formData.status">{{ getStatusLabel(formData.status) }}</span>
              </div>
              <div class="info-row">
                <span class="label">Créé le:</span>
                <span>{{ formatDate(currentArticle?.created_at) }}</span>
              </div>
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
import { ArrowLeft, Save, Upload, X, Maximize, Minimize } from 'lucide-vue-next';
import { articlesAPI, uploadAPI, categoriesAPI } from '../../services/api';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';

const router = useRouter();
const route = useRoute();

const isEditing = computed(() => !!route.params.id);
const loading = ref(true);
const saving = ref(false);
const categoriesList = ref([]);
const currentArticle = ref(null);
const imagePreview = ref(null);
const fileInput = ref(null);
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
  content: '',
  excerpt: '',
  featured_image: '',
  category_id: '',
  status: 'draft',
  is_featured: false
});

// Charger les catégories
const loadCategories = async () => {
    try {
        const response = await categoriesAPI.getAll();
        categoriesList.value = response.data.categories;
    } catch (e) {
        console.error('Erreur chargement catégories:', e);
        // Fallback
        categoriesList.value = [
            { id: 1, name: 'Global Impact' },
            { id: 2, name: 'Technologie' },
            { id: 3, name: 'Santé' },
            { id: 4, name: 'Entreprise' },
            { id: 5, name: 'Style Life' }
        ];
    } finally {
      if (!isEditing.value) loading.value = false;
    }
};

// Charger l'article si on est en mode édition
const loadArticle = async () => {
  if (!isEditing.value) return;
  
  loading.value = true;
  try {
    const response = await articlesAPI.getById(route.params.id);
    const article = response.data.article;
    currentArticle.value = article;
    
    formData.value = {
      title: article.title,
      content: article.content,
      excerpt: article.excerpt || '',
      featured_image: article.featured_image || '',
      category_id: article.category_id || '', 
      status: article.status,
      is_featured: !!article.is_featured
    };
    
    imagePreview.value = article.featured_image;
  } catch (error) {
    console.error('Erreur chargement article:', error);
    alert('Impossible de charger l\'article');
    router.push('/admin/articles');
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await loadCategories();
  await loadArticle();
});

const goBack = () => {
  router.push('/admin/articles');
};

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleImageUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    imagePreview.value = URL.createObjectURL(file);
    const response = await uploadAPI.uploadImage(file);
    formData.value.featured_image = response.data.imageUrl;
  } catch (error) {
    console.error('Erreur upload:', error);
    alert('Erreur lors de l\'upload de l\'image');
  }
};

const removeImage = () => {
  formData.value.featured_image = '';
  imagePreview.value = null;
  if (fileInput.value) fileInput.value.value = '';
};

const saveArticle = async (status) => {
  if (!formData.value.title || !formData.value.category_id || !formData.value.content) {
    alert('Veuillez remplir les champs obligatoires (*)');
    return;
  }
  
  saving.value = true;
  formData.value.status = status;
  
  try {
    if (isEditing.value) {
      await articlesAPI.update(route.params.id, formData.value);
    } else {
      await articlesAPI.create(formData.value);
    }
    router.push('/admin/articles');
  } catch (error) {
    console.error('Erreur sauvegarde:', error);
    alert('Erreur lors de la sauvegarde: ' + (error.response?.data?.error || error.message));
  } finally {
    saving.value = false;
  }
};

const getStatusLabel = (status) => {
  const labels = { 'draft': 'Brouillon', 'published': 'Publié', 'archived': 'Archivé' };
  return labels[status] || status;
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>

<style scoped>
.admin-create-article { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 1.5rem 3rem; }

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
  background: #1a5af5; 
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

.btn-outline { 
  background: #fff; 
  color: #1a5af5; 
  border: 1px solid #1a5af5; 
  padding: 0.75rem 1.5rem; 
  border-radius: 8px; 
  font-weight: 600;
  cursor: pointer;
}

.form-container { display: flex; }
.article-form { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; width: 100%; }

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

.form-control:focus { outline: none; border-color: #1a5af5; box-shadow: 0 0 0 3px rgba(26, 90, 245, 0.1); }

/* Quill Editor Styles */
.quill-container {
  display: flex;
  flex-direction: column;
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.btn-fullscreen {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-fullscreen:hover {
  background: #f3f4f6;
  color: #1a5af5;
}

:deep(.ql-toolbar.ql-snow) {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  border-color: #d1d5db;
  background: #f9fafb;
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  white-space: nowrap;
  padding: 8px;
}

:deep(.ql-toolbar.ql-snow::-webkit-scrollbar) {
  height: 4px;
}

:deep(.ql-toolbar.ql-snow::-webkit-scrollbar-thumb) {
  background: #d1d5db;
  border-radius: 4px;
}

:deep(.ql-container.ql-snow) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  border-color: #d1d5db;
  min-height: 300px;
  font-size: 1rem;
}

:deep(.ql-editor) {
  min-height: 300px;
  cursor: text !important;
  -webkit-user-select: text !important;
  user-select: text !important;
  pointer-events: auto !important;
}

:deep(.ql-editor.ql-blank::before) {
  pointer-events: none;
}

.editor-loading {
  height: 300px;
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

/* Full Screen Mode */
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

/* Responsiveness for all screens */
@media (max-width: 768px) {
  .quill-container.full-screen {
    padding: 0.75rem;
  }
  :deep(.ql-container.ql-snow) {
    min-height: 250px;
  }
  :deep(.ql-editor) {
    min-height: 250px;
  }
}

@media (min-width: 1920px) {
  /* TV / Ultra Wide screens */
  .quill-container.full-screen :deep(.ql-editor) {
    font-size: 1.1rem;
    padding: 2rem 10%;
  }
}

.image-upload-area { 
  border: 2px dashed #d1d5db; 
  border-radius: 12px; 
  min-height: 200px; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer;
  overflow: hidden;
  position: relative;
  background: #f9fafb;
}
.image-upload-area:hover { border-color: #1a5af5; background: #f3f4f6; }

.upload-placeholder { text-align: center; color: #6b7280; }
.upload-placeholder p { margin: 0.5rem 0 0; font-weight: 500; }
.upload-placeholder small { font-size: 0.75rem; }

.image-preview { position: relative; width: 100%; height: 100%; }
.image-preview img { width: 100%; height: 200px; object-fit: cover; }
.btn-remove-image { 
  position: absolute; 
  top: 0.5rem; 
  right: 0.5rem; 
  background: rgba(255, 255, 255, 0.9); 
  border: none; 
  border-radius: 50%; 
  width: 32px; 
  height: 32px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.checkbox-label { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; font-weight: 500; color: #374151; }
.checkbox-label input { width: 18px; height: 18px; cursor: pointer; }

.status-info { display: flex; flex-direction: column; gap: 0.75rem; }
.info-row { display: flex; justify-content: space-between; font-size: 0.875rem; }
.info-row .label { color: #6b7280; }
.badge { padding: 0.25rem 0.625rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
.badge-published { background: #dcfce7; color: #166534; }
.badge-draft { background: #fef9c3; color: #854d0e; }

@media (max-width: 1024px) {
  .article-form { grid-template-columns: 1fr; }
  .form-sidebar { order: -1; }
}
</style>
