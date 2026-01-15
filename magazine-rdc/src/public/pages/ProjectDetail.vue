<template>
  <div class="project-detail-page">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="$router.push({ name: 'Projects' })" class="btn-primary">
        Retour aux projets
      </button>
    </div>

    <div v-else-if="project" class="project-page-container">
      <!-- Breadcrumbs at the top -->
      <nav class="breadcrumbs">
        <router-link to="/">Accueil</router-link>
        <ChevronRight :size="12" />
        <router-link :to="{ name: 'Projects' }">Projets</router-link>
        <ChevronRight :size="12" />
        <span class="current">{{ project.category_name || 'Détail' }}</span>
      </nav>

      <div class="project-horizontal-layout">
        <!-- Left Column: Media -->
        <div class="column-media">
          <div class="featured-media">
            <div v-if="project.type === 'youtube'" class="video-wrapper">
              <iframe 
                :src="getYouTubeEmbedUrl(project.content_url)"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            </div>
            <div v-else-if="project.type === 'video'" class="video-wrapper">
              <video :src="project.content_url" controls></video>
            </div>
            <div v-else class="image-wrapper">
               <img :src="project.image_url || project.content_url" :alt="project.title" />
            </div>
          </div>
        </div>

        <!-- Right Column: Details -->
        <div class="column-details">
          <header class="project-header">
            <span class="category-tag">{{ project.category_name || 'Général' }}</span>
            <h1 class="project-title">{{ project.title }}</h1>
            <div class="project-meta-top">
              <span class="meta-date">{{ formatDate(project.project_date) }}</span>
              <span class="status-indicator" :class="'status-' + project.status">
                {{ project.status === 'active' ? 'En cours' : 'Terminé' }}
              </span>
            </div>
          </header>

          <article class="project-body">
            <div 
              v-if="project.description" 
              class="description-container ql-snow"
            >
              <div class="ql-editor" v-html="project.description"></div>
            </div>
            <div v-if="project.content" class="rich-content ql-snow">
              <div class="ql-editor" v-html="project.content"></div>
            </div>
          </article>

          <footer class="project-actions">
            <div class="share-box">
              <span class="share-label">Partager :</span>
              <div class="share-icons">
                <button class="share-icon-btn"><Facebook :size="16"/></button>
                <button class="share-icon-btn"><Twitter :size="16"/></button>
                <button class="share-icon-btn"><MessageCircle :size="16"/></button>
              </div>
            </div>
            
            <button @click="goBack" class="btn-back-link">
               <ArrowLeft :size="18" />
               <span>Tous les projets</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  ChevronRight, 
  ArrowLeft, 
  Facebook, 
  Twitter, 
  MessageCircle
} from 'lucide-vue-next';
import { projectsAPI } from '../../services/api';
import '@vueup/vue-quill/dist/vue-quill.snow.css';

const route = useRoute();
const router = useRouter();
const project = ref(null);
const loading = ref(true);
const error = ref(null);

const loadProject = async (id) => {
  if (!id) return;
  try {
    loading.value = true;
    const response = await projectsAPI.getById(id);
    project.value = response.data.project;
  } catch (err) {
    console.error('Erreur lors du chargement du projet:', err);
    error.value = 'Projet non trouvé';
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push({ name: 'Projects' });
};

const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const id = (match && match[2].length === 11) ? match[2] : null;
  return id ? `https://www.youtube.com/embed/${id}` : url;
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};

onMounted(() => {
  loadProject(route.params.id);
});

watch(() => route.params.id, (newId) => {
  if (newId) loadProject(newId);
});
</script>

<style scoped>
.project-detail-page {
  background-color: #fff;
  min-height: calc(100vh - 90px);
  color: #1a1a1a;
  font-family: 'Inter', sans-serif;
  padding-left: 2rem;
  padding-right: 2rem;
  margin: 0;
}

.project-page-container {
  width: 100%;
  padding: 2rem 3rem;  /* Reduced vertical padding */
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #999;
  margin-bottom: 1.5rem;
}

.breadcrumbs a {
  text-decoration: none;
  color: #999;
  transition: color 0.2s;
}

.breadcrumbs a:hover {
  color: #d32f2f;
}

.breadcrumbs .current {
  color: #1a1a1a;
  font-weight: 700;
}

/* Horizontal Layout */
.project-horizontal-layout {
  display: grid;
  grid-template-columns: 1.2fr 1fr; /* Video takes more space */
  gap: 3rem;
  align-items: start;
}

.column-media {
  min-width: 0;
}

.featured-media {
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.7);
  background: #000;
}

.video-wrapper {
  position: relative;
  padding-bottom: 56.25%;
  height: 0;
}

.video-wrapper iframe,
.video-wrapper video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.image-wrapper img {
  width: 100%;
  display: block;
}

/* Details Column */
.column-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.category-tag {
  display: inline-block;
  color: #d32f2f;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
  letter-spacing: 0.1em;
}

.project-title {
  font-family: "Playfair Display", serif;
  font-size: 2.2rem;
  line-height: 1.2;
  font-weight: 800;
  margin: 0;
  color: #111;
}

.project-meta-top {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-top: 0.5rem;
}

.meta-date {
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.status-indicator {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
}

.status-active { background: #e8f5e9; color: #2e7d32; border: 1px solid #c8e6c9; }
.status-completed { background: #f5f5f5; color: #616161; border: 1px solid #e0e0e0; }

.project-body {
  font-size: 1.05rem;
  line-height: 1.6;
  color: #444;
}

.description-container {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0;
  margin-bottom: 2rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.description-container :deep(.ql-editor) {
  padding: 1.5rem;
  font-size: 1.05rem;
  line-height: 1.7;
  color: #333;
}

:deep(.ql-editor p) {
  margin-bottom: 1.25rem;
}

:deep(.ql-editor ul), 
:deep(.ql-editor ol) {
  margin-bottom: 1.25rem;
  padding-left: 1.5rem;
}

:deep(.ql-editor li) {
  margin-bottom: 0.5rem;
}

:deep(.ql-editor strong) {
  font-weight: 700;
  color: #111;
}

:deep(.ql-editor blockquote) {
  border-left: 4px solid #d32f2f;
  padding-left: 1rem;
  font-style: italic;
  color: #666;
  margin: 1.5rem 0;
}

.project-actions {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  border-top: 1px solid #eee;
  padding-top: 1.5rem;
}

.share-box {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.share-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #999;
}

.share-icons {
  display: flex;
  gap: 0.5rem;
}

.share-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #eee;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #555;
}

.share-icon-btn:hover {
  border-color: #d32f2f;
  color: #d32f2f;
  transform: translateY(-2px);
}

.btn-back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #1a5af5;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 0;
  width: fit-content;
  transition: color 0.2s;
}

.btn-back-link:hover {
  color: #d32f2f;
  text-decoration: underline;
}

/* States */
.loading-state {
  height: 40vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #eee;
  border-top-color: #d32f2f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Responsiveness */
@media (max-width: 992px) {
  .project-horizontal-layout {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

@media (max-width: 576px) {
  .project-title {
    font-size: 1.8rem;
  }
}
</style>
