<template>
  <div class="articles-page">
    <!-- Category Filter Section -->
    <div class="container filter-section px-1">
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

      <div v-else class="articles-grid">
        <div 
          v-for="article in displayedArticles" 
          :key="article.id" 
          class="article-poster"
          @click="$router.push({ name: 'ArticleDetail', params: { id: article.slug || article.id } })"
        >
          <!-- Thumbnail/Poster Image -->
          <div class="poster-image">
            <img 
              :src="article.featured_image || '/images/default-article.jpg'" 
              :alt="article.title" 
              class="thumbnail"
            >
          </div>
          
          <!-- Article Info (Below Image) -->
          <div class="poster-details">
            <h3 class="poster-title">{{ article.title }}</h3>
            <div class="poster-meta">
              <span class="status-badge" :class="getCategoryClass(article.category_name)">
                {{ article.category_name }}
              </span>
              <span class="poster-date">{{ formatDate(article.published_at || article.created_at) }}</span>
            </div>
          </div>
        </div>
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

      <div v-if="!loading && articles.length === 0" class="empty-state">
        Aucun article publié pour le moment.
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { Clock, User, ThumbsUp, Heart, MessageCircle, Send, TrendingUp } from 'lucide-vue-next';
import { articlesAPI, categoriesAPI, commentsAPI, reactionsAPI } from '../../services/api';

const categories = ref([]);
const activeCategory = ref('all');
const articles = ref([]);
const loading = ref(false);
const error = ref(null);
const userIdentifier = getUserIdentifier();

// Pagination Logic
const currentPage = ref(1);
const itemsPerPage = ref(16);

const totalPages = computed(() => {
  return Math.ceil(articles.value.length / itemsPerPage.value);
});

const displayedArticles = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return articles.value.slice(start, end);
});

function getUserIdentifier() {
  let id = localStorage.getItem('user_identifier');
  if (!id) {
    id = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('user_identifier', id);
  }
  return id;
}

// 1. Charger les catégories
const loadCategories = async () => {
    try {
        const response = await categoriesAPI.getAll();
        categories.value = [{ name: 'Tous', slug: 'all' }, ...response.data.categories];
    } catch (e) { console.error('Erreur chargement catégories', e); }
};

// 2. Charger les articles
const loadArticles = async () => {
  loading.value = true;
  try {
    const params = {};
    if (activeCategory.value !== 'all') params.category = activeCategory.value;
    
    const response = await articlesAPI.getAll(params); 
    let fetchedArticles = response.data.articles || [];

    for (let article of fetchedArticles) {
        article.showComments = false;
        article.newComment = '';
        article.userReaction = null;
        article.showReactionPicker = false;
        
        try {
            const reactRes = await reactionsAPI.getByArticle(article.id, { user_identifier: userIdentifier });
            article.reactions = reactRes.data.reactions;
            article.userReaction = reactRes.data.user_reaction; 
        } catch(e) { article.reactions = { like: 0, love: 0 }; }

        try {
            const commRes = await commentsAPI.getByArticle(article.id);
            article.commentsList = commRes.data.comments;
            article.comments_count = article.commentsList.length;
        } catch(e) { article.commentsList = []; article.comments_count = 0; }
    }
    articles.value = fetchedArticles;
    currentPage.value = 1; // Reset to first page
  } catch (err) {
    error.value = "Impossible de charger les articles.";
    console.error(err);
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
    await loadCategories();
    await loadArticles();
});

const filterByCategory = (slug) => {
    activeCategory.value = slug;
    currentPage.value = 1;
    loadArticles();
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const nextPage = () => changePage(currentPage.value + 1);
const prevPage = () => changePage(currentPage.value - 1);

const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
};

const getCategoryClass = (name) => {
    if (!name) return 'bg-gray';
    const n = name.toLowerCase();
    if (n.includes('tech')) return 'bg-blue';
    if (n.includes('sant')) return 'bg-green';
    if (n.includes('business') || n.includes('entr')) return 'bg-red';
    if (n.includes('impact')) return 'bg-purple';
    return 'bg-dark';
};

</script>

<style scoped>
.articles-page {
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

/* Articles Grid - Video Platform Style */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem 1.5rem;
  padding-bottom: 4rem;
}

/* Responsive grid */
@media (min-width: 1920px) {
  .articles-grid {
    grid-template-columns: repeat(6, 1fr);
  }
}

@media (max-width: 1200px) {
  .articles-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .articles-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem 1rem;
  }
}

@media (max-width: 480px) {
  .articles-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}

.article-poster {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.article-poster:hover {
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

.article-poster:hover .thumbnail {
  transform: scale(1.05);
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
  color: white;
}

/* Category Colors */
.bg-blue { background-color: #3b82f6; }
.bg-green { background-color: #10b981; }
.bg-red { background-color: #ef4444; }
.bg-purple { background-color: #8b5cf6; }
.bg-dark { background-color: #1f2937; }
.bg-gray { background-color: #6b7280; }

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
