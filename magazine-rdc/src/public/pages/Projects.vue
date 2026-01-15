<template>
  <div class="projects-page">
    <!-- <div class="page-header mb-4">
      <div class="container">
        <h1 class="page-title">Nos Projets</h1>
        <p class="page-subtitle">Découvrez nos réalisations et initiatives en cours de développement</p>
      </div>
    </div> -->

    <!-- Category Filter Section -->
    <div class="container filter-section">
      <div class="filter-bar">
        <button 
          v-for="cat in categories" 
          :key="cat.slug"
          class="filter-btn"
          :class="{ active: activeCategory === cat.slug }"
          @click="filterByCategory(cat.slug)"
        >
          {{ cat.name }}
        </button>
      </div>
    </div>

    <div class="container content-section">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else-if="error" class="error-state">
        {{ error }}
      </div>

      <div v-else class="projects-grid">
        <div 
          v-for="project in displayedProjects" 
          :key="project.id" 
          class="project-poster"
          @click="goToProject(project.id)"
        >
          <!-- Thumbnail/Poster Image -->
          <div class="poster-image">
            <img 
              v-if="project.type === 'youtube'" 
              :src="getYouTubeThumbnail(project.content_url)" 
              class="thumbnail"
              loading="lazy"
            />
            <video 
              v-else 
              :src="project.content_url" 
              class="thumbnail"
              preload="metadata"
              muted
              playsinline
            ></video>
          </div>
          
          <!-- Project Info (Below Image) -->
          <div class="poster-details">
            <h3 class="poster-title">{{ project.title }}</h3>
            <div class="poster-meta">
              <span class="status-badge" :class="project.status">
                {{ project.status === 'active' ? 'En cours' : 'Terminé' }}
              </span>
              <span class="poster-date">{{ formatDate(project.project_date) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && projects.length === 0" class="empty-state">
        Aucun projet publié pour le moment.
      </div>

      <!-- Pagination Section -->
      <div v-if="!loading && totalPages > 1" class="pagination-container">
        <button 
          class="pag-btn" 
          :disabled="currentPage === 1" 
          @click="prevPage"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div class="page-numbers">
          <button 
            v-for="page in totalPages" 
            :key="page"
            class="page-num"
            :class="{ active: currentPage === page }"
            @click="changePage(page)"
          >
            {{ page }}
          </button>
        </div>

        <button 
          class="pag-btn" 
          :disabled="currentPage === totalPages" 
          @click="nextPage"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>


  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../services/api';
import { categoriesAPI } from '../../services/api';

const router = useRouter();
const projects = ref([]);
const categories = ref([]);
const activeCategory = ref('all');
const loading = ref(true);
const error = ref(null);

// Pagination Logic
const currentPage = ref(1);
const itemsPerPage = ref(16);

const totalPages = computed(() => {
  return Math.ceil(projects.value.length / itemsPerPage.value);
});

const displayedProjects = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return projects.value.slice(start, end);
});

// Load categories
const loadCategories = async () => {
  try {
    const response = await categoriesAPI.getAll();
    categories.value = [{ name: 'Tous', slug: 'all' }, ...response.data.categories];
  } catch (e) {
    console.error('Erreur chargement catégories', e);
  }
};

// Fetch projects with optional category filter
const fetchProjects = async () => {
  loading.value = true;
  try {
    const params = {};
    if (activeCategory.value !== 'all') {
      params.category = activeCategory.value;
    }
    const response = await api.get('/projects', { params });
    projects.value = response.data.projects;
    currentPage.value = 1; // Reset to first page
  } catch (err) {
    error.value = "Impossible de charger les projets.";
    console.error(err);
  } finally {
    loading.value = false;
  }
};

// Filter by category
const filterByCategory = (slug) => {
  activeCategory.value = slug;
  currentPage.value = 1;
  fetchProjects();
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const nextPage = () => changePage(currentPage.value + 1);
const prevPage = () => changePage(currentPage.value - 1);

onMounted(async () => {
  await loadCategories();
  await fetchProjects();
});

onUnmounted(() => {
  // Logic clean
});

const goToProject = (projectId) => {
  router.push({ name: 'ProjectDetail', params: { id: projectId } });
};

const getYouTubeThumbnail = (url) => {
  if (!url) return '/images/default-video.jpg';
  let videoId = '';
  if (url.includes('youtube.com')) {
    videoId = url.split('v=')[1]?.split('&')[0];
  } else if (url.includes('youtu.be')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0];
  }
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '/images/default-video.jpg';
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};
</script>

<style scoped>
.projects-page {
  background-color: #ffffffff;
  min-height: 100vh;
}



.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.page-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
}

.container {
  max-width: 2560px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.content-section {
  padding: 1rem 1.5rem 3rem; /* Reduced top padding from 3rem to 1rem */
}

/* Category Filter Bar */
.filter-section {
  padding: 1.5rem 0 0.5rem; /* Reduced padding */
  margin-top: 0.5rem;
  margin-bottom: 0; /* Removed margin bottom */
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.filter-btn {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 0.5rem 1.25rem;
  border-radius: 9999px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  background: #f9fafb;
  border-color: #d1d5db;
  color: #374151;
}

.filter-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* Projects Grid - Poster Style */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1.5rem;
  padding-bottom: 4rem;
}

/* Responsive grid - TV & Large Screens (ascending) */
@media (min-width: 3840px) {
  .projects-grid {
    grid-template-columns: repeat(12, 1fr);
    gap: 2.5rem;
  }
  
  .container {
    max-width: 3600px;
    padding: 0 4rem;
  }
  
  .filter-btn {
    font-size: 1.25rem;
    padding: 0.75rem 2rem;
  }
  
  .project-poster {
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6), 0 0 0 2px rgba(0, 0, 0, 0.3);
  }
  
  .play-icon {
    width: 100px;
    height: 100px;
  }
}

@media (min-width: 2560px) and (max-width: 3839px) {
  .projects-grid {
    grid-template-columns: repeat(10, 1fr);
    gap: 2rem;
  }
  
  .container {
    max-width: 2400px;
    padding: 0 3rem;
  }
  
  .filter-btn {
    font-size: 1.1rem;
    padding: 0.625rem 1.75rem;
  }
  
  .play-icon {
    width: 80px;
    height: 80px;
  }
}

/* Interviews Grid - Video Platform Style */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem 1.5rem;
  padding-bottom: 4rem;
}

/* Responsive grid */
@media (min-width: 1920px) {
  .projects-grid {
    grid-template-columns: repeat(6, 1fr);
  }
}

@media (max-width: 1200px) {
  .projects-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .projects-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem 1rem;
  }
}

@media (max-width: 480px) {
  .projects-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}

.project-poster {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.project-poster:hover {
  transform: translateY(-5px);
}

.poster-image {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  background: #1a1a1a;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
  transform-origin: center;
}

.project-poster:hover .thumbnail {
  transform: scale(1.05);
}

/* Zoom YouTube */
img.thumbnail {
  transform: scale(1.35);
  min-width: 101%;
  min-height: 101%;
}

.project-poster:hover img.thumbnail {
  transform: scale(1.45);
}

/* Zoom Local Videos (to hide black bars) */
video.thumbnail {
  transform: scale(1.15); /* Zoom initial pour masquer les bandes d'encodage */
  min-width: 101%;
  min-height: 101%;
}

.project-poster:hover video.thumbnail {
  transform: scale(1.25); /* Accentuer le zoom au survol */
}

.poster-details {
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.poster-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

.poster-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.poster-date {
  font-size: 0.75rem;
  color: #666;
}

.status-badge {
  font-size: 0.65rem;
  font-weight: 800;
  padding: 0.2rem 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  line-height: 1;
}

.status-badge.active {
  background-color: #ef4444; /* Rouge type live/video */
  color: white;
}

.status-badge.completed {
  background-color: #3b82f6; 
  color: white;
}



@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Pagination Styles */
.pagination-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 3rem 0;
}

.pag-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.pag-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.pag-btn:not(:disabled):hover {
  background: #f59e0b; /* Orange accent */
}

.pag-btn svg {
  width: 24px;
  height: 24px;
}

.page-numbers {
  display: flex;
  gap: 0.5rem;
}

.page-num {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.page-num:hover {
  background: #333;
}

.page-num.active {
  background: #f59e0b;
  color: white;
}

/* Voir Plus Button */
.voir-plus-container {
  display: flex;
  justify-content: center;
  padding: 2rem 0 3rem;
}

.voir-plus-btn {
  padding: 0.875rem 2.5rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  text-transform: capitalize;
}

.voir-plus-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
}

.voir-plus-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

/* ===== TV & LARGE SCREENS RESPONSIVE ===== */

/* 4K TV (3840px+) */
@media (min-width: 3840px) {
  .page-title {
    font-size: 4rem;
  }
  
  .page-subtitle {
    font-size: 1.6rem;
  }
}

/* 2K/QHD TV (2560px - 3839px) */
@media (min-width: 2560px) and (max-width: 3839px) {
  .page-title {
    font-size: 3.25rem;
  }
  
  .page-subtitle {
    font-size: 1.4rem;
  }
}



/* Tablet and Mobile adjustments */
@media (max-width: 768px) {
  .page-title {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }
}

</style>
