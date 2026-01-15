<template>
  <div class="home-page">
    <div class="container-fluid">
      <div class="row g-3">
        <!-- Hero Article Principal (Left) -->
        <div class="col-lg-6">
          <div 
            class="hero-article-card position-relative" 
            v-if="pinnedArticles.length > 0"
            @click="goToArticle(pinnedArticles[0])"
          >
            <img 
              :src="pinnedArticles[0].featured_image || '/images/default-article.jpg'" 
              :alt="pinnedArticles[0].title" 
              class="hero-card-image"
            >
            <div class="hero-card-overlay">
              <span class="badge-une">A LA UNE</span>
              <h2 class="hero-card-title">{{ pinnedArticles[0].title }}</h2>
            </div>
          </div>      
          <!-- Fallback si pas d'articles épinglés -->
          <div v-else class="hero-article-card position-relative hero-placeholder">
            <div class="hero-card-overlay">
              <span class="badge-une">A LA UNE</span>
              <h2 class="hero-card-title">Aucun article épinglé</h2>
            </div>
          </div>
        </div>

        <!-- Sidebar Articles (Right) -->
        <div class="col-lg-6">
          <div class="sidebar-articles-grid">
            <!-- Article du haut (plus grand) -->
            <div 
              class="sidebar-article-top"
              v-if="pinnedArticles.length > 1"
              @click="goToArticle(pinnedArticles[1])"
            >
              <img 
                :src="pinnedArticles[1].featured_image || '/images/default-article.jpg'" 
                :alt="pinnedArticles[1].title" 
                class="sidebar-article-image"
              >
              <div class="sidebar-article-overlay">
                <span class="badge-une">A LA UNE</span>
                <h3 class="sidebar-article-title">{{ pinnedArticles[1].title }}</h3>
              </div>
            </div>

            <!-- 2 articles en bas côte à côte -->
            <div class="sidebar-articles-bottom">
              <div 
                class="sidebar-article-small"
                v-if="pinnedArticles.length > 2"
                @click="goToArticle(pinnedArticles[2])"
              >
                <img 
                  :src="pinnedArticles[2].featured_image || '/images/default-article.jpg'" 
                  :alt="pinnedArticles[2].title" 
                  class="sidebar-article-image"
                >
                <div class="sidebar-article-overlay">
                  <span class="badge-une small">A LA UNE</span>
                  <h4 class="sidebar-article-title-small">{{ pinnedArticles[2].title }}</h4>
                </div>
              </div>

              <div 
                class="sidebar-article-small"
                v-if="pinnedArticles.length > 3"
                @click="goToArticle(pinnedArticles[3])"
              >
                <img 
                  :src="pinnedArticles[3].featured_image || '/images/default-article.jpg'" 
                  :alt="pinnedArticles[3].title" 
                  class="sidebar-article-image"
                >
                <div class="sidebar-article-overlay">
                  <span class="badge-une small">A LA UNE</span>
                  <h4 class="sidebar-article-title-small">{{ pinnedArticles[3].title }}</h4>
                  <span class="article-date" v-if="pinnedArticles[3].published_at">
                    {{ formatDate(pinnedArticles[3].published_at) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Featured Projects Section -->
    <div class="container-fluid featured-section" v-if="featuredProjects.length > 0">
      <div class="featured-header">
        <h2 class="featured-title">Projets en vedette</h2>
        <router-link :to="{ name: 'Projects' }" class="see-all-link">
          <span>Voir tous les projets</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </router-link>
      </div>

      <div class="row g-4">
        <!-- Colonne principale - 2 projets majeurs -->
        <div class="col-lg-8">
          <div class="main-articles-list">
            <!-- Projets principaux -->
            <article 
              v-for="(project, index) in featuredProjects.slice(0, 2)" 
              :key="project.id" 
              class="main-article-card"
              @click="goToProject(project.id)"
            >
              <div class="main-article-image project-media">
                <!-- YouTube thumbnail -->
                <img 
                  v-if="project.type === 'youtube'"
                  :src="getYouTubeThumbnail(project.content_url)" 
                  :alt="project.title"
                >
                <!-- Local video poster -->
                <video 
                  v-else
                  :src="project.content_url" 
                  preload="metadata"
                  class="project-video-thumb"
                ></video>
                <span class="article-badge" :class="getBadgeClass(index)">
                  {{ project.category_name || 'PROJET' }}
                </span>
                <!-- Play icon overlay -->
                <div class="play-icon-overlay">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
              <div class="main-article-content">
                <h3 class="main-article-title">{{ project.title }}</h3>
                <div class="main-article-meta">
                  <span class="author">
                    <span class="by">TYPE</span> {{ project.type === 'youtube' ? 'YouTube' : 'Vidéo' }}
                  </span>
                  <span class="date">
                    <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M12 6v6l4 2"/>
                    </svg>
                    {{ formatDate(project.project_date || project.created_at) }}
                  </span>
                  <span class="status-badge" :class="'status-' + project.status">
                    {{ project.status === 'active' ? 'En cours' : 'Terminé' }}
                  </span>
                </div>
                <p class="main-article-excerpt">
                  {{ stripHtml(project.description).substring(0, 180) + '...' }}
                </p>
                <button class="read-more-btn" @click.stop="goToProject(project.id)">
                  VOIR LE PROJET
                </button>
              </div>
            </article>
          </div>
        </div>

        <!-- Sidebar - Projets récents -->
        <div class="col-lg-4">
          <div class="articles-sidebar">
            <!-- Premier projet - Grand format avec overlay -->
            <article 
              v-if="featuredProjects.length > 2"
              class="sidebar-featured-article"
              @click="goToProject(featuredProjects[2].id)"
            >
              <img 
                v-if="featuredProjects[2].type === 'youtube'"
                :src="getYouTubeThumbnail(featuredProjects[2].content_url)" 
                :alt="featuredProjects[2].title"
                class="sidebar-featured-image"
              >
              <video 
                v-else
                :src="featuredProjects[2].content_url" 
                preload="metadata"
                class="sidebar-featured-image"
              ></video>
              <div class="sidebar-featured-overlay">
                <h3 class="sidebar-featured-title">{{ featuredProjects[2].title }}</h3>
                <span class="sidebar-featured-date">
                  <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                  </svg>
                  {{ formatDate(featuredProjects[2].project_date || featuredProjects[2].created_at) }}
                </span>
              </div>
            </article>

            <!-- Projets suivants - Format compact -->
            <article 
              v-for="project in featuredProjects.slice(3, 8)" 
              :key="'sidebar-project-' + project.id" 
              class="sidebar-article-item"
              @click="goToProject(project.id)"
            >
              <div class="sidebar-item-image">
                <img 
                  v-if="project.type === 'youtube'"
                  :src="getYouTubeThumbnail(project.content_url)" 
                  :alt="project.title"
                >
                <video 
                  v-else
                  :src="project.content_url" 
                  preload="metadata"
                  class="sidebar-video-thumb"
                ></video>
              </div>
              <div class="sidebar-item-content">
                <h4 class="sidebar-item-title">{{ project.title }}</h4>
                <span class="sidebar-item-date">
                  <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                  </svg>
                  {{ formatDate(project.project_date || project.created_at) }}
                </span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>

    <!-- Featured Interviews Section -->
    <div class="container-fluid featured-section" v-if="featuredInterviews.length > 0">
      <div class="featured-header">
        <h2 class="featured-title">Interviews épinglés</h2>
        <router-link to="/interviews" class="see-all-link">
          <span>Voir toutes les interviews</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </router-link>
      </div>

      <div class="row g-4">
        <!-- Colonne principale - 2 interviews majeures -->
        <div class="col-lg-8">
          <div class="main-articles-list">
            <!-- Interviews principales -->
            <article 
              v-for="(interview, index) in featuredInterviews.slice(0, 2)" 
              :key="interview.id" 
              class="main-article-card"
              @click="goToInterview(interview.id)"
            >
              <div class="main-article-image interview-media">
                <!-- YouTube thumbnail ou vidéo locale -->
                <img 
                  v-if="interview.media_type === 'video' && isYouTubeUrl(interview.media_url)"
                  :src="getYouTubeThumbnail(interview.media_url)" 
                  :alt="interview.title"
                >
                <img 
                  v-else-if="interview.guest_photo"
                  :src="interview.guest_photo" 
                  :alt="interview.guest_name"
                >
                <div v-else class="interview-placeholder">
                  <span class="media-icon">{{ interview.media_type === 'video' ? '🎬' : '🎧' }}</span>
                </div>
                <span class="article-badge" :class="getBadgeClass(index)">
                  {{ interview.media_type === 'video' ? 'VIDÉO' : 'AUDIO' }}
                </span>
                <!-- Play icon overlay -->
                <div class="play-icon-overlay">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
              <div class="main-article-content">
                <h3 class="main-article-title">{{ interview.title }}</h3>
                <div class="main-article-meta">
                  <span class="author" v-if="interview.guest_name">
                    <span class="by">INVITÉ</span> {{ interview.guest_name }}
                  </span>
                  <span class="date">
                    <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M12 6v6l4 2"/>
                    </svg>
                    {{ formatDate(interview.published_at || interview.created_at) }}
                  </span>
                </div>
                <p class="main-article-excerpt">
                  {{ interview.excerpt || (interview.description ? stripHtml(interview.description).substring(0, 180) + '...' : '') }}
                </p>
                <button class="read-more-btn" @click.stop="goToInterview(interview.id)">
                  {{ interview.media_type === 'video' ? 'REGARDER' : 'ÉCOUTER' }}
                </button>
              </div>
            </article>
          </div>
        </div>

        <!-- Sidebar - Interviews récentes -->
        <div class="col-lg-4">
          <div class="articles-sidebar">
            <!-- Première interview - Grand format avec overlay -->
            <article 
              v-if="featuredInterviews.length > 2"
              class="sidebar-featured-article"
              @click="goToInterview(featuredInterviews[2].id)"
            >
              <img 
                v-if="featuredInterviews[2].media_type === 'video' && isYouTubeUrl(featuredInterviews[2].media_url)"
                :src="getYouTubeThumbnail(featuredInterviews[2].media_url)" 
                :alt="featuredInterviews[2].title"
                class="sidebar-featured-image"
              >
              <img 
                v-else-if="featuredInterviews[2].guest_photo"
                :src="featuredInterviews[2].guest_photo" 
                :alt="featuredInterviews[2].guest_name"
                class="sidebar-featured-image"
              >
              <div v-else class="sidebar-featured-image interview-placeholder-sidebar">
                <span class="media-icon-lg">{{ featuredInterviews[2].media_type === 'video' ? '🎬' : '🎧' }}</span>
              </div>
              <div class="sidebar-featured-overlay">
                <h3 class="sidebar-featured-title">{{ featuredInterviews[2].title }}</h3>
                <span class="sidebar-featured-date">
                  <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                  </svg>
                  {{ formatDate(featuredInterviews[2].published_at || featuredInterviews[2].created_at) }}
                </span>
              </div>
            </article>

            <!-- Interviews suivantes - Format compact -->
            <article 
              v-for="interview in featuredInterviews.slice(3, 8)" 
              :key="'sidebar-interview-' + interview.id" 
              class="sidebar-article-item"
              @click="goToInterview(interview.id)"
            >
              <div class="sidebar-item-image">
                <img 
                  v-if="interview.media_type === 'video' && isYouTubeUrl(interview.media_url)"
                  :src="getYouTubeThumbnail(interview.media_url)" 
                  :alt="interview.title"
                >
                <img 
                  v-else-if="interview.guest_photo"
                  :src="interview.guest_photo" 
                  :alt="interview.guest_name"
                >
                <div v-else class="interview-placeholder-small">
                  <span>{{ interview.media_type === 'video' ? '🎬' : '🎧' }}</span>
                </div>
              </div>
              <div class="sidebar-item-content">
                <h4 class="sidebar-item-title">{{ interview.title }}</h4>
                <span class="sidebar-item-date">
                  <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                  </svg>
                  {{ formatDate(interview.published_at || interview.created_at) }}
                </span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>

    <!-- Scroll to Top Button -->
    <button class="scroll-top-btn" @click="scrollToTop">
      <ArrowUp :size="20" />
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowUp } from 'lucide-vue-next';
import { articlesAPI, reactionsAPI, commentsAPI, projectsAPI, interviewsAPI } from '../../services/api';

const router = useRouter();

// Featured articles from database
const featuredArticles = ref([]);
const pinnedArticles = ref([]); // 4 articles épinglés pour la section hero
const loading = ref(false);

// Featured interviews from database
const featuredInterviews = ref([]);

// Featured projects from database
const featuredProjects = ref([]);

// Latest projects and interviews for sidebar
const latestItemsLoading = ref(false);

// Interview detail navigation
const goToInterview = (id) => {
  router.push({ name: 'InterviewDetail', params: { id } });
};

const goToArticle = (article) => {
  const identifier = article.slug || article.id;
  router.push({ name: 'ArticleDetail', params: { id: identifier } });
};

// Articles Carousel state
const articlesGridContainer = ref(null);
const articleScrollPosition = ref(0);
const isArticlesScrollAtEnd = ref(false);

// Interviews Carousel state
const interviewsGridContainer = ref(null);
const interviewScrollPosition = ref(0);
const isInterviewsScrollAtEnd = ref(false);

// Posts data with reactive state (for reactions/comments)
const posts = ref([
  {
    likes: 34,
    userLiked: false,
    userFired: false,
    showComments: false,
    newComment: '',
    comments: []
  },
  {
    likes: 64,
    userLiked: false,
    userFired: false,
    showComments: false,
    newComment: '',
    comments: []
  },
  {
    likes: 109,
    userLiked: false,
    userFired: false,
    showComments: false,
    newComment: '',
    comments: []
  }
]);

// Obtenir un identifiant unique pour l'utilisateur
const getUserIdentifier = () => {
  let userId = localStorage.getItem('user_identifier');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('user_identifier', userId);
  }
  return userId;
};

// Charger les articles vedettes
const loadFeaturedArticles = async () => {
  loading.value = true;
  try {
    const response = await articlesAPI.getFeatured();
    featuredArticles.value = response.data.articles;
    
    // Charger les 4 premiers articles pour la section hero "A LA UNE"
    pinnedArticles.value = featuredArticles.value.slice(0, 4);
    
    console.log('Articles en vedette chargés:', featuredArticles.value);
    console.log('Articles épinglés (hero):', pinnedArticles.value);
    console.log('IDs des articles épinglés:', pinnedArticles.value.map(a => `ID: ${a.id}, Titre: ${a.title}`));
    
    // Initialiser les posts avec les données des articles vedettes
    if (featuredArticles.value && featuredArticles.value.length > 0) {
      posts.value = featuredArticles.value.slice(0, 3).map(article => ({
        id: article.id,
        title: article.title,
        excerpt: article.excerpt || (article.content ? article.content.substring(0, 150) + '...' : 'Pas de description disponible'),
        image: article.image_url || article.featured_image || '/images/default-article.jpg',
        category: article.category_name || 'News',
        likes: 0,
        userLiked: false,
        userFired: false,
        showComments: false,
        newComment: '',
        comments: []
      }));

      console.log('Posts initialisés:', posts.value);

      // Charger les réactions et commentaires pour chaque post
      posts.value.forEach((post, index) => {
        loadPostReactions(index);
        loadPostComments(index);
      });
    } else {
      console.warn('Aucun article en vedette trouvé');
    }
  } catch (error) {
    console.error('Erreur lors du chargement des articles vedettes:', error);
  } finally {
    loading.value = false;
  }
};

// Charger les réactions d'un post
const loadPostReactions = async (index) => {
  if (!posts.value[index].id) return;
  
  try {
    const response = await reactionsAPI.getByArticle(posts.value[index].id);
    const reactions = response.data.reactions;
    posts.value[index].likes = (reactions.like || 0) + (reactions.love || 0) + (reactions.wow || 0);
  } catch (error) {
    console.error('Erreur lors du chargement des réactions:', error);
  }
};

// Charger les commentaires d'un post
const loadPostComments = async (index) => {
  if (!posts.value[index].id) return;
  
  try {
    const response = await commentsAPI.getByArticle(posts.value[index].id, { status: 'approved' });
    posts.value[index].comments = response.data.comments.map(comment => ({
      author: comment.author_name,
      text: comment.content
    }));
  } catch (error) {
    console.error('Erreur lors du chargement des commentaires:', error);
  }
};

// Toggle like reaction
const toggleLike = async (index) => {
  if (!posts.value[index].id) {
    // Fallback pour les posts sans ID (mode hors ligne)
    if (posts.value[index].userLiked) {
      posts.value[index].likes--;
      posts.value[index].userLiked = false;
    } else {
      posts.value[index].likes++;
      posts.value[index].userLiked = true;
      if (posts.value[index].userFired) {
        posts.value[index].userFired = false;
      }
    }
    return;
  }

  try {
    const userIdentifier = getUserIdentifier();
    await reactionsAPI.create(posts.value[index].id, {
      reaction_type: 'like',
      user_identifier: userIdentifier
    });

    if (posts.value[index].userLiked) {
      posts.value[index].likes--;
      posts.value[index].userLiked = false;
    } else {
      posts.value[index].likes++;
      posts.value[index].userLiked = true;
      if (posts.value[index].userFired) {
        posts.value[index].userFired = false;
      }
    }
  } catch (error) {
    console.error('Erreur lors de la réaction:', error);
  }
};

// Toggle fire reaction
const toggleFire = async (index) => {
  if (!posts.value[index].id) {
    // Fallback pour les posts sans ID
    if (posts.value[index].userFired) {
      posts.value[index].userFired = false;
    } else {
      posts.value[index].userFired = true;
      if (!posts.value[index].userLiked) {
        posts.value[index].likes++;
        posts.value[index].userLiked = true;
      }
    }
    return;
  }

  try {
    const userIdentifier = getUserIdentifier();
    await reactionsAPI.create(posts.value[index].id, {
      reaction_type: 'wow',
      user_identifier: userIdentifier
    });

    if (posts.value[index].userFired) {
      posts.value[index].userFired = false;
    } else {
      posts.value[index].userFired = true;
      if (!posts.value[index].userLiked) {
        posts.value[index].likes++;
        posts.value[index].userLiked = true;
      }
    }
  } catch (error) {
    console.error('Erreur lors de la réaction:', error);
  }
};

// Toggle comments visibility
const toggleComments = (index) => {
  posts.value[index].showComments = !posts.value[index].showComments;
};

// Add new comment
const addComment = async (index) => {
  if (!posts.value[index].newComment.trim()) return;

  if (!posts.value[index].id) {
    // Fallback pour les posts sans ID
    posts.value[index].comments.push({
      author: 'Vous',
      text: posts.value[index].newComment
    });
    posts.value[index].newComment = '';
    return;
  }

  try {
    const authorName = prompt('Votre nom:') || 'Anonyme';
    const authorEmail = prompt('Votre email:') || 'anonyme@example.com';

    await commentsAPI.create(posts.value[index].id, {
      author_name: authorName,
      author_email: authorEmail,
      content: posts.value[index].newComment
    });

    posts.value[index].comments.push({
      author: authorName,
      text: posts.value[index].newComment
    });
    posts.value[index].newComment = '';
    alert('Commentaire ajouté avec succès ! Il sera visible après modération.');
  } catch (error) {
    console.error('Erreur lors de l\'ajout du commentaire:', error);
    alert('Erreur lors de l\'ajout du commentaire');
  }
};

// Articles Carousel Navigation - Infinite Loop
const scrollArticlesLeft = () => {
  if (articlesGridContainer.value) {
    const grid = articlesGridContainer.value.querySelector('.articles-grid');
    const firstCard = grid?.querySelector('.article-poster');
    
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth;
      const gap = parseFloat(getComputedStyle(grid).gap) || 24;
      const scrollAmount = cardWidth + gap;
      const currentScroll = articlesGridContainer.value.scrollLeft;
      
      // Si on est au début, aller à la fin (boucle)
      if (currentScroll <= 10) {
        const maxScroll = articlesGridContainer.value.scrollWidth - articlesGridContainer.value.clientWidth;
        articlesGridContainer.value.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        articlesGridContainer.value.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      }
    }
    
    setTimeout(updateArticlesScrollPosition, 300);
  }
};

const scrollArticlesRight = () => {
  if (articlesGridContainer.value) {
    const grid = articlesGridContainer.value.querySelector('.articles-grid');
    const firstCard = grid?.querySelector('.article-poster');
    
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth;
      const gap = parseFloat(getComputedStyle(grid).gap) || 24;
      const scrollAmount = cardWidth + gap;
      const currentScroll = articlesGridContainer.value.scrollLeft;
      const maxScroll = articlesGridContainer.value.scrollWidth - articlesGridContainer.value.clientWidth;
      
      // Si on est à la fin, revenir au début (boucle)
      if (currentScroll >= maxScroll - 10) {
        articlesGridContainer.value.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        articlesGridContainer.value.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }
    
    setTimeout(updateArticlesScrollPosition, 300);
  }
};

const updateArticlesScrollPosition = () => {
  if (articlesGridContainer.value) {
    articleScrollPosition.value = articlesGridContainer.value.scrollLeft;
    const maxScroll = articlesGridContainer.value.scrollWidth - articlesGridContainer.value.clientWidth;
    isArticlesScrollAtEnd.value = articleScrollPosition.value >= maxScroll - 10;
  }
};

// Interviews Carousel Navigation - Infinite Loop
const scrollInterviewsLeft = () => {
  if (interviewsGridContainer.value) {
    const grid = interviewsGridContainer.value.querySelector('.interviews-grid');
    const firstCard = grid?.querySelector('.interview-poster');
    
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth;
      const gap = parseFloat(getComputedStyle(grid).gap) || 24;
      const scrollAmount = cardWidth + gap;
      const currentScroll = interviewsGridContainer.value.scrollLeft;
      
      // Si on est au début, aller à la fin (boucle)
      if (currentScroll <= 10) {
        const maxScroll = interviewsGridContainer.value.scrollWidth - interviewsGridContainer.value.clientWidth;
        interviewsGridContainer.value.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        interviewsGridContainer.value.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      }
    }
    
    setTimeout(updateInterviewsScrollPosition, 300);
  }
};

const scrollInterviewsRight = () => {
  if (interviewsGridContainer.value) {
    const grid = interviewsGridContainer.value.querySelector('.interviews-grid');
    const firstCard = grid?.querySelector('.interview-poster');
    
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth;
      const gap = parseFloat(getComputedStyle(grid).gap) || 24;
      const scrollAmount = cardWidth + gap;
      const currentScroll = interviewsGridContainer.value.scrollLeft;
      const maxScroll = interviewsGridContainer.value.scrollWidth - interviewsGridContainer.value.clientWidth;
      
      // Si on est à la fin, revenir au début (boucle)
      if (currentScroll >= maxScroll - 10) {
        interviewsGridContainer.value.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        interviewsGridContainer.value.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }
    
    setTimeout(updateInterviewsScrollPosition, 300);
  }
};

const updateInterviewsScrollPosition = () => {
  if (interviewsGridContainer.value) {
    interviewScrollPosition.value = interviewsGridContainer.value.scrollLeft;
    const maxScroll = interviewsGridContainer.value.scrollWidth - interviewsGridContainer.value.clientWidth;
    isInterviewsScrollAtEnd.value = interviewScrollPosition.value >= maxScroll - 10;
  }
};

// Scroll to top
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Charger tous les projets en vedette pour la section Featured Projects
const loadFeaturedProjects = async () => {
  try {
    const response = await projectsAPI.getFeatured();
    featuredProjects.value = response.data.projects;
    console.log('Projets en vedette chargés:', featuredProjects.value);
  } catch (error) {
    console.error('Erreur lors du chargement des projets en vedette:', error);
    featuredProjects.value = [];
  }
};

// Vérifier si l'URL est YouTube
const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

// Obtenir la miniature YouTube haute qualité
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

// Obtenir l'URL d'embed YouTube
const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  let videoId = '';
  if (url.includes('youtube.com')) {
    videoId = url.split('v=')[1]?.split('&')[0];
  } else if (url.includes('youtu.be')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0];
  }
  return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
};

// Formater la date pour affichage
const formatDate = (dateString) => {
  if (!dateString) return 'Récemment';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  
  if (diffHours < 1) return 'Il y a quelques minutes';
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  return date.toLocaleDateString('fr-FR');
};

// Supprimer les balises HTML d'une chaîne
const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
};

// Obtenir la classe du badge selon l'index
const getBadgeClass = (index) => {
  const classes = ['badge-primary', 'badge-secondary', 'badge-accent', 'badge-dark'];
  return classes[index % classes.length];
};

// Navigation vers les détails
// Note: goToArticle is now defined above to avoid scope issues

const goToProject = (projectId) => {
  router.push({ name: 'ProjectDetail', params: { id: projectId } });
};

// Load featured interviews
const loadFeaturedInterviews = async () => {
  try {
    const response = await interviewsAPI.getFeatured();
    featuredInterviews.value = response.data.interviews;
  } catch (error) {
    console.error('Erreur lors du chargement des interviews vedettes:', error);
    featuredInterviews.value = [];
  }
};


const getInitials = (name) => {
  if (!name) return 'GP';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

onMounted(async () => {
  latestItemsLoading.value = true;
  await Promise.all([
    loadFeaturedArticles(),
    loadFeaturedProjects(),
    loadFeaturedInterviews()
  ]);
  
  latestItemsLoading.value = false;
  
  // Initialiser le carousel après le chargement
  await nextTick();
  if (articlesGridContainer.value) {
    articlesGridContainer.value.addEventListener('scroll', updateArticlesScrollPosition);
    updateArticlesScrollPosition();
  }
});
</script>

<style scoped>
.home-page {
  padding: 0.1rem 0; /* Padding symétrique en haut et en bas */
  overflow-x: hidden; /* Évite le scroll horizontal potentiel dû aux rangées sans padding */
}

.home-page .container-fluid {
  padding-left: 1.5rem !important;
  padding-right: 1.5rem !important;
  max-width: 2560px !important;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .home-page .container-fluid {
    padding-left: 1rem !important;
    padding-right: 1rem !important;
  }
}

.home-page .row {
  margin-left: -0.75rem !important;
  margin-right: -0.75rem !important;
}

/* Hero Article */
.hero-article {
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.8);
  height: 500px;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.trending-badge {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #1a5af5;
  color: white;
  padding: 0.5rem 1.5rem;
  border-radius: 50px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 0.85rem;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.badge-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(26, 90, 245, 0.95), rgba(26, 90, 245, 0.7));
  padding: 2rem;
  color: white;
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  width: fit-content;
}

.hero-meta .separator {
  margin: 0 0.25rem;
}

.hero-meta .category {
  font-weight: 600;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0 0 0.5rem 0;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
  opacity: 0.95;
}

/* NEW Hero Article Cards - "A LA UNE" Section */
.hero-article-card {
  position: relative;
  border-radius: 0;
  overflow: hidden;
  height: 520px; /* Enhanced height for better look */
  cursor: pointer;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.7);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

@media (min-width: 1920px) {
  .hero-article-card {
    height: 650px;
  }
}

@media (min-width: 2560px) {
  .hero-article-card {
    height: 800px;
  }
}

.hero-article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.9); /* Ombre encore plus forte au survol */
}

.hero-card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-placeholder {
  background: linear-gradient(135deg, #1a5af5, #667eea);
  display: flex;
  align-items: flex-end;
}

.hero-card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 2rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.4) 70%, transparent 100%);
  color: white;
}

.badge-une {
  display: inline-block;
  background: #dc2626;
  color: white;
  padding: 0.35rem 0.75rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-bottom: 0.75rem;
}

.badge-une.small {
  padding: 0.25rem 0.5rem;
  font-size: 0.6rem;
}

.hero-card-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.3;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* Sidebar Articles Grid */
.sidebar-articles-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 520px;
}

@media (min-width: 1920px) {
  .sidebar-articles-grid {
    height: 650px;
  }
}

@media (min-width: 2560px) {
  .sidebar-articles-grid {
    height: 800px;
  }
}

.sidebar-article-top {
  position: relative;
  border-radius: 0;
  overflow: hidden;
  flex: 1.4; /* Increased ratio to make it taller */
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.sidebar-article-top:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
}

.sidebar-article-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-article-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem 1.25rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.4) 70%, transparent 100%);
  color: white;
}

.sidebar-article-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.4;
  color: white;
}

.sidebar-articles-bottom {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  flex: 1;
}

.sidebar-article-small {
  position: relative;
  border-radius: 0;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.sidebar-article-small:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.sidebar-article-title-small {
  font-size: 0.85rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.3;
  color: white;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-date {
  display: block;
  font-size: 0.7rem;
  margin-top: 0.5rem;
  opacity: 0.8;
}

/* Responsive pour la section hero A LA UNE */
@media (max-width: 992px) {
  .hero-article-card {
    height: auto;
    aspect-ratio: 16/9;
    margin-bottom: 1rem;
  }
  
  .sidebar-articles-grid {
    height: auto;
    gap: 1rem;
  }
  
  .sidebar-article-top {
    height: auto;
    aspect-ratio: 16/7;
  }
  
  .sidebar-articles-bottom {
    height: auto;
  }
  
  .hero-card-title {
    font-size: 1.5rem;
  }
}

@media (max-width: 768px) {
  .hero-article-card {
    height: auto;
    aspect-ratio: 16/10;
  }
  
  .hero-card-overlay {
    padding: 1.5rem;
  }
  
  .hero-card-title {
    font-size: 1.25rem;
  }
  
  .sidebar-article-top {
    aspect-ratio: 16/9;
  }
  
  .sidebar-article-title {
    font-size: 1rem;
  }
  
  .sidebar-article-title-small {
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  .sidebar-articles-bottom {
    grid-template-columns: 1fr;
  }
  
  .sidebar-article-small {
    aspect-ratio: 16/9;
  }
}

/* Featured Posts Section */
.featured-section {
  padding: 2rem 0 0; /* Retire le padding du bas pour laisser le footer gérer l'espace final */
  margin-top: 1.5rem; /* Réduit la marge du haut */
}

.featured-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.featured-title {
  font-size: 1.75rem; /* Taille légèrement réduite */
  font-weight: 800;
  margin: 0;
  color: #000;
}

.see-all-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #1a5af5;
  font-weight: 600;
  text-decoration: none;
  transition: gap 0.3s;
}

.see-all-link:hover {
  gap: 0.75rem;
}

/* NEW Main Articles Layout */
.main-articles-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem; /* Réduit l'espace entre les articles */
}

.main-article-card {
  display: flex;
  gap: 1.5rem;
  cursor: pointer;
  padding-bottom: 1.5rem; /* Réduit le padding */
  border-bottom: 1px solid #eee;
  transition: transform 0.2s;
}

.main-article-card:hover {
  transform: translateX(4px);
}

.main-article-card:last-child {
  border-bottom: none;
}

.main-article-image {
  position: relative;
  width: 320px;
  min-width: 320px;
  height: 200px;
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.5);
}

.main-article-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 0.3rem 0.75rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: white;
  background: #dc2626;
}

.article-badge.badge-primary {
  background: #dc2626;
}

.article-badge.badge-secondary {
  background: #7c3aed;
}

.article-badge.badge-accent {
  background: #059669;
}

.article-badge.badge-dark {
  background: #1f2937;
}

.main-article-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.main-article-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
  color: #111;
  transition: color 0.2s;
}

.main-article-card:hover .main-article-title {
  color: #dc2626;
}

.main-article-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
}

.main-article-meta .author {
  color: #dc2626;
  font-weight: 600;
}

.main-article-meta .by {
  color: #999;
  margin-right: 0.25rem;
}

.main-article-meta .date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: #666;
}

.date-icon {
  width: 14px;
  height: 14px;
}

.main-article-meta .comments-count {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #f59e0b;
}

.main-article-excerpt {
  font-size: 0.9rem;
  color: #555;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  flex: 1;
}

.read-more-btn {
  align-self: flex-start;
  padding: 0.6rem 1.5rem;
  background: transparent;
  border: 2px solid #333;
  border-radius: 0;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
  transition: all 0.2s;
}

.read-more-btn:hover {
  background: #333;
  color: white;
}

/* Articles Sidebar */
.articles-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Premier article - Grand format avec overlay */
.sidebar-featured-article {
  position: relative;
  border-radius: 0;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  margin-bottom: 0.5rem;
}

.sidebar-featured-article:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.sidebar-featured-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.sidebar-featured-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1.25rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.4) 70%, transparent 100%);
  color: white;
}

.sidebar-featured-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  line-height: 1.3;
  color: white;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  overflow: hidden;
}

.sidebar-featured-date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
}

/* Interview Styles for Featured Section */
.interview-media {
  position: relative;
}

.interview-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a5af5, #667eea);
  display: flex;
  align-items: center;
  justify-content: center;
}

.interview-placeholder .media-icon {
  font-size: 3rem;
}

.interview-placeholder-sidebar {
  width: 100%;
  height: 180px;
  background: linear-gradient(135deg, #1a5af5, #667eea);
  display: flex;
  align-items: center;
  justify-content: center;
}

.interview-placeholder-sidebar .media-icon-lg {
  font-size: 3rem;
}

.interview-placeholder-small {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a5af5, #667eea);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.play-icon-overlay {
  display: none !important; /* Retiré à la demande de l'utilisateur */
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.3s ease;
  opacity: 0.9;
}

.play-icon-overlay svg {
  width: 24px;
  height: 24px;
}

.main-article-card:hover .play-icon-overlay {
  background: #dc2626;
  transform: translate(-50%, -50%) scale(1.1);
  opacity: 1;
}

.sidebar-article-item {
  display: flex;
  gap: 1rem;
  cursor: pointer;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
  transition: transform 0.2s;
}

.sidebar-article-item:hover {
  transform: translateX(3px);
}

.sidebar-article-item:last-child {
  border-bottom: none;
}

.sidebar-item-image {
  width: 100px;
  min-width: 100px;
  height: 70px;
  border-radius: 0;
  overflow: hidden;
}

.sidebar-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.sidebar-item-title {
  font-size: 0.9rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  line-height: 1.4;
  color: #111;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  overflow: hidden;
}

.sidebar-article-item:hover .sidebar-item-title {
  color: #dc2626;
}

.sidebar-item-date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: #888;
}

/* Responsive pour Featured Posts Section */
@media (max-width: 992px) {
  .main-article-card {
    flex-direction: column;
    gap: 1rem;
    padding-bottom: 2rem;
  }
  
  .main-article-image {
    width: 100%;
    min-width: auto;
    height: auto;
    aspect-ratio: 16/9;
  }
}

@media (max-width: 768px) {
  .main-article-title {
    font-size: 1.1rem;
  }
  
  .main-article-excerpt {
    font-size: 0.85rem;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .sidebar-item-image {
    width: 80px;
    min-width: 80px;
    height: 60px;
  }
  
  .sidebar-item-title {
    font-size: 0.85rem;
  }
}

/* Scroll to Top Button */
.scroll-top-btn {
  position: fixed;
  bottom: 1.5rem; /* Position ajustée */
  right: 1.5rem; /* Position ajustée */
  width: 45px; /* Taille réduite */
  height: 45px; /* Taille réduite */
  border-radius: 50%;
  background: #1a5af5;
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
  transition: transform 0.3s, box-shadow 0.3s;
  z-index: 100;
}

.scroll-top-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(26, 90, 245, 0.4);
}

/* ==================== MODAL STYLES ==================== */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 2rem;
  overflow-y: auto;
}

.modal-container {
  position: relative;
  width: 100%;
  max-width: 650px;
  background: white;
  border-radius: 0;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.1);
  border: none;
  color: #1f2937;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: background 0.2s;
}

.modal-close:hover { background: rgba(0, 0, 0, 0.2); }
.modal-close svg { width: 20px; height: 20px; }

.preview-modal .modal-content {
  display: flex;
  flex-direction: column;
}

.preview-thumbnail {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%;
  background: #000;
  overflow: hidden;
}

.preview-thumbnail img,
.preview-thumbnail iframe,
.preview-thumbnail video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border: none;
}

.preview-thumbnail .audio-preview {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a5af5 0%, #667eea 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-thumbnail .audio-icon-lg {
  font-size: 5rem;
}

.preview-play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 70px;
  height: 70px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.3s, background 0.3s;
  z-index: 5;
}

.preview-play-icon:hover {
  transform: translate(-50%, -50%) scale(1.1);
  background: white;
}

.preview-play-icon svg {
  width: 30px;
  height: 30px;
  color: #1a5af5;
  margin-left: 4px;
}

.modal-details { padding: 1.5rem; background: white; }
.detail-header { margin-bottom: 1rem; }
.detail-title { color: #1f2937; font-size: 1.5rem; font-weight: 700; margin-bottom: 0.75rem; }
.detail-meta { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
.detail-date { color: #6b7280; font-size: 0.9rem; }
.meta-badge { font-size: 0.8rem; font-weight: 600; padding: 0.375rem 0.75rem; border-radius: 9999px; display: inline-block; }
.category-indicator { background: #eef2ff; color: #4f46e5; }
.featured-indicator { background: #fef3c7; color: #92400e; }
.detail-description { color: #374151; line-height: 1.6; font-size: 0.95rem; margin-bottom: 1.5rem; }

/* ==================== INTERVIEW MODAL STYLES ==================== */
.interview-modal.modal-container {
  background: #1a1f2e;
}

.interview-modal .modal-close {
  background: rgba(0, 0, 0, 0.6);
  color: white;
}

.interview-modal .modal-close:hover {
  background: rgba(0, 0, 0, 0.8);
}

.interview-modal .preview-thumbnail {
  padding-bottom: 56.25%; /* 16:9 comme Interviews.vue */
}

.interview-modal .modal-details {
  padding: 1.5rem;
}

.interview-modal .detail-title {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.interview-modal .detail-description {
  color: #d1d5db;
  line-height: 1.6;
  font-size: 0.95rem;
  margin-bottom: 1.5rem;
}

.guest-mini-profile {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.guest-photo-sm {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.75rem;
  color: #d97706;
  border: 2px solid white;
}

.guest-photo-sm img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.guest-info-sm {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.guest-name-sm {
  font-size: 0.85rem;
  font-weight: 600;
  color: white;
}

.guest-role-sm {
  font-size: 0.7rem;
  color: #9ca3af;
}

.media-type-indicator {
  background: #eef2ff;
  color: #4f46e5;
}

.audio-preview {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f2937, #111827);
}

.audio-icon-lg {
  font-size: 5rem;
}

.preview-play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: rgba(26, 92, 245, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.preview-play-icon svg {
  width: 30px;
  height: 30px;
  color: white;
  margin-left: 3px;
}

/* Watch Button */
.watch-button {
  width: 100%;
  padding: 0.875rem 1.75rem;
  background: linear-gradient(135deg, #1a5cf5 0%, #2563eb 100%);
  color: white;
  border: none;
  border-radius: 0;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(26, 92, 245, 0.3);
}

.watch-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(26, 92, 245, 0.4);
  background: linear-gradient(135deg, #1552e0 0%, #1d4fd6 100%);
}

.watch-button svg {
  width: 20px;
  height: 20px;
}

/* Fullscreen Video Player */
.fullscreen-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.98);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fullscreen-close {
  position: absolute;
  top: 2rem;
  right: 2rem;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100000;
  transition: all 0.3s ease;
}

.fullscreen-close:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

.fullscreen-close svg {
  width: 24px;
  height: 24px;
}

.fullscreen-video {
  width: 90vw;
  height: 90vh;
  position: relative;
  background: #000;
}

.fullscreen-video iframe,
.fullscreen-video video {
  width: 100%;
  height: 100%;
  border: none;
}

.audio-fullscreen {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f2937, #111827);
  padding: 2rem;
}

.audio-info {
  text-align: center;
  margin-bottom: 2rem;
}

.audio-icon-xl {
  font-size: 6rem;
  display: block;
  margin-bottom: 1rem;
}

.audio-info h3 {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.audio-info p {
  color: #9ca3af;
  font-size: 1rem;
  margin: 0;
}

.audio-controls {
  width: 100%;
  max-width: 500px;
}

/* Fullscreen Transitions */
.fullscreen-enter-active,
.fullscreen-leave-active {
  transition: opacity 0.3s ease;
}

.fullscreen-enter-from,
.fullscreen-leave-to {
  opacity: 0;
}

.fullscreen-enter-active .fullscreen-video,
.fullscreen-leave-active .fullscreen-video {
  transition: transform 0.3s ease;
}

.fullscreen-enter-from .fullscreen-video,
.fullscreen-leave-to .fullscreen-video {
  transform: scale(0.95);
}

/* Status Badge */
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-active {
  background: #10b981;
  color: white;
}

.status-completed {
  background: #6b7280;
  color: white;
}

/* Project Video Thumbnail */
.project-video-thumb,
.sidebar-video-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #000;
}

/* Modal Transitions */
.modal-enter-active, .modal-leave-active { transition: opacity 0.3s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active .modal-container, .modal-leave-active .modal-container { transition: transform 0.3s ease; }
.modal-enter-from .modal-container, .modal-leave-to .modal-container { transform: scale(0.9); }
</style>