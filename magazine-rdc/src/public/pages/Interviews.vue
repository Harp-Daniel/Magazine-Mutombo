<template>
  <div class="interviews-page">
    <!-- <div class="page-header mb-4">
      <div class="container">
        <h1 class="page-title">Interviews & Reportages</h1>
        <p class="page-subtitle">Grandes voix, grandes idées : au cœur de l'actualité</p>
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

      <div v-else class="interviews-grid">
        <div 
          v-for="interview in displayedInterviews" 
          :key="interview.id" 
          class="interview-poster"
          @click="$router.push({ name: 'InterviewDetail', params: { id: interview.id } })"
        >
          <!-- Thumbnail/Poster Image -->
          <div class="poster-image">
            <img 
              v-if="interview.media_type === 'video' && isYouTubeUrl(interview.media_url)" 
              :src="getYouTubeThumbnail(interview.media_url)" 
              class="thumbnail"
              loading="lazy"
            />
            <video 
              v-else-if="interview.media_type === 'video'" 
              :src="interview.media_url" 
              class="thumbnail"
              preload="metadata"
              muted
              playsinline
            ></video>
            <div v-else class="audio-poster">
              <span class="audio-icon">🎧</span>
            </div>
          </div>
          
          <!-- Interview Info (Below Image) -->
          <div class="poster-details">
            <h3 class="poster-title">{{ interview.title }}</h3>
            <div class="poster-meta">
              <span class="status-badge" :class="interview.media_type">
                {{ interview.media_type === 'video' ? 'Vidéo' : 'Audio' }}
              </span>
              <span class="poster-date">{{ formatDate(interview.created_at) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && interviews.length === 0" class="empty-state">
        Aucune interview publiée pour le moment.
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
import api from '../../services/api';
import { categoriesAPI } from '../../services/api';

const interviews = ref([]);
const categories = ref([]);
const activeCategory = ref('all');
const loading = ref(true);
const error = ref(null);

// Pagination Logic
const currentPage = ref(1);
const itemsPerPage = ref(16);

const totalPages = computed(() => {
  return Math.ceil(interviews.value.length / itemsPerPage.value);
});

const displayedInterviews = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return interviews.value.slice(start, end);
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

// Fetch interviews with optional category filter
const fetchInterviews = async () => {
  loading.value = true;
  try {
    const params = {};
    if (activeCategory.value !== 'all') {
      params.category = activeCategory.value;
    }
    const response = await api.get('/interviews', { params });
    interviews.value = response.data.interviews;
    currentPage.value = 1; // Reset to first page
  } catch (err) {
    error.value = "Impossible de charger les interviews.";
    console.error(err);
  } finally {
    loading.value = false;
  }
};

// Filter by category
const filterByCategory = (slug) => {
  activeCategory.value = slug;
  currentPage.value = 1;
  fetchInterviews();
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
  await fetchInterviews();
});




// YouTube utility functions
const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getYouTubeThumbnail = (url) => {
  const id = getYouTubeVideoId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
};

const getYouTubeEmbedUrl = (url) => {
  const id = getYouTubeVideoId(url);
  return id ? `https://www.youtube.com/embed/${id}` : '';
};

const getInitials = (name) => {
  if (!name) return 'GP';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};
</script>

<style scoped>
.interviews-page {
  background-color: #ffffff;
  min-height: 100vh;
}

.container {
  max-width: 2560px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.content-section {
  padding: 1rem 1.5rem 3rem;
}

/* Category Filter Bar */
.filter-section {
  padding: 1.5rem 0 0.5rem;
  margin-top: 0.5rem;
  margin-bottom: 0;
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

/* Interviews Grid - Video Platform Style */
.interviews-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem 1.5rem;
  padding-bottom: 4rem;
}

/* Responsive grid */
@media (min-width: 1920px) {
  .interviews-grid {
    grid-template-columns: repeat(6, 1fr);
  }
}

@media (max-width: 1200px) {
  .interviews-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .interviews-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem 1rem;
  }
}

@media (max-width: 480px) {
  .interviews-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}

.interview-poster {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.interview-poster:hover {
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

.interview-poster:hover .thumbnail {
  transform: scale(1.05);
}

/* Zoom YouTube */
img.thumbnail {
  transform: scale(1.35);
  min-width: 101%;
  min-height: 101%;
}

.interview-poster:hover img.thumbnail {
  transform: scale(1.45);
}

/* Zoom Local Videos */
video.thumbnail {
  transform: scale(1.15);
  min-width: 101%;
  min-height: 101%;
}

.interview-poster:hover video.thumbnail {
  transform: scale(1.25);
}

.audio-poster {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f2937, #111827);
}

.audio-icon {
  font-size: 3rem;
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

.status-badge.video {
  background-color: #ef4444; /* Red for video */
  color: white;
}

.status-badge.audio {
  background-color: #3b82f6; /* Blue for audio */
  color: white;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 4rem 0;
  color: #9ca3af;
  font-size: 1.1rem;
}

.spinner {
  border: 4px solid #374151;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto;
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
</style>
