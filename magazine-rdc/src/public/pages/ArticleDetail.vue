<template>
  <div class="article-detail-page">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="$router.push({ name: 'Articles' })" class="btn-primary">
        Retour aux articles
      </button>
    </div>

    <div v-else-if="article" class="article-page-container">
      <!-- Breadcrumbs -->
      <nav class="breadcrumbs">
        <router-link to="/">Accueil</router-link>
        <ChevronRight :size="12" />
        <router-link :to="{ name: 'Articles' }">Articles</router-link>
        <ChevronRight :size="12" />
        <span class="current">{{ article.category_name || 'Lecture' }}</span>
      </nav>

      <div class="article-horizontal-layout">
        <!-- Left Column: Featured Image -->
        <div class="column-media">
          <div class="featured-image-wrapper">
            <img :src="article.featured_image || article.image_url || '/images/default-article.jpg'" :alt="article.title" />
            <div class="image-overlay-category">
               {{ article.category_name || 'Actualité' }}
            </div>
          </div>

          <!-- Social Reactions Bar (Facebook Style) -->
          <div class="reaction-system">
             <span class="reaction-hint">Qu'en pensez-vous ?</span>
             <div class="reaction-bar">
                <button 
                  v-for="sticker in stickers" 
                  :key="sticker.type"
                  class="sticker-btn"
                  @click="sendReaction(sticker.type)"
                  :class="{ active: userCurrentReaction === sticker.type }"
                >
                  <span class="sticker-emoji">{{ sticker.emoji }}</span>
                  <span class="sticker-count">{{ reactionsCount[sticker.type] || 0 }}</span>
                  <span class="sticker-label">{{ sticker.label }}</span>
                </button>
             </div>
          </div>
        </div>

        <!-- Right Column: Text Content -->
        <div class="column-content">
          <header class="article-header">
            <h1 class="article-title">{{ article.title }}</h1>
            <div class="article-author-meta">
              <div class="author-info">
                <span class="by-line">Par</span>
                <span class="author-name">{{ article.author_name || 'La Rédaction' }}</span>
              </div>
              <div class="meta-dot"></div>
              <span class="published-date">{{ formatDate(article.published_at || article.created_at) }}</span>
            </div>
          </header>

          <article class="article-body">
            <p v-if="article.excerpt" class="description-lead">{{ article.excerpt }}</p>
            <div v-if="article.content" class="rich-text-content" v-html="article.content"></div>
          </article>

          <!-- Comment Section -->
          <section class="comment-section">
            <div class="section-title-wrapper">
              <h3 class="section-title">Commentaires</h3>
              <span class="comment-count-badge">{{ comments.length }}</span>
            </div>

            <div class="comments-list">
              <div v-if="comments.length === 0" class="no-comments">
                Soyez le premier à donner votre avis !
              </div>
              <div v-for="comment in comments" :key="comment.id" class="comment-item">
                <div class="comment-avatar">
                   {{ comment.author_name ? comment.author_name.charAt(0).toUpperCase() : 'U' }}
                </div>
                <div class="comment-details">
                   <div class="comment-top">
                     <span class="comment-author">{{ comment.author_name }}</span>
                     <span class="comment-date">{{ formatDate(comment.created_at) }}</span>
                   </div>
                   <p class="comment-text">{{ comment.content }}</p>
                </div>
              </div>
            </div>

            <!-- Comment Form -->
            <div class="comment-form-box">
              <h4>Laissez un commentaire</h4>
              <form @submit.prevent="submitComment" class="comment-form">
                <div class="form-row">
                  <input v-model="commentForm.name" type="text" placeholder="Votre nom" required />
                  <input v-model="commentForm.email" type="email" placeholder="Votre email" required />
                </div>
                <textarea v-model="commentForm.content" placeholder="Votre message..." required rows="4"></textarea>
                <button type="submit" class="btn-submit-comment" :disabled="submittingComment">
                  {{ submittingComment ? 'Envoi...' : 'Publier le commentaire' }}
                </button>
              </form>
            </div>
          </section>

          <footer class="article-footer-nav">
            <button @click="$router.push({ name: 'Articles' })" class="btn-back-articles">
               <ArrowLeft :size="18" />
               <span>Lire d'autres articles</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  ChevronRight, 
  ArrowLeft, 
  Facebook, 
  Twitter, 
  MessageCircle,
  ThumbsUp,
  Heart,
  Smile,
  Frown,
  Zap
} from 'lucide-vue-next';
import { articlesAPI, reactionsAPI, commentsAPI } from '../../services/api';

const route = useRoute();
const router = useRouter();

const article = ref(null);
const loading = ref(true);
const error = ref(null);

// Reactions State
const reactionsCount = ref({});
const userCurrentReaction = ref(null);
const userIdentifier = localStorage.getItem('user_identifier') || 'user_' + Math.random().toString(36).substr(2, 9);
if (!localStorage.getItem('user_identifier')) localStorage.setItem('user_identifier', userIdentifier);

const stickers = [
  { type: 'like', emoji: '👍', label: 'J\'aime' },
  { type: 'love', emoji: '❤️', label: 'J\'adore' },
  { type: 'haha', emoji: '😂', label: 'Haha' },
  { type: 'wow', emoji: '😯', label: 'Wow' },
  { type: 'sad', emoji: '😢', label: 'Triste' },
  { type: 'fire', emoji: '🔥', label: 'Feu' }
];

// Comments State
const comments = ref([]);
const commentForm = ref({ name: '', email: '', content: '' });
const submittingComment = ref(false);

const loadArticleData = async (identifier) => {
  if (!identifier) return;
  
  try {
    loading.value = true;
    error.value = null;
    
    // First attempt: Fetch by ID (as before)
    // We try to see if identifier is numeric or not, but let's just try the ID endpoint first
    let articleInfo = null;
    try {
      const articleRes = await articlesAPI.getById(identifier);
      articleInfo = articleRes.data.article;
    } catch (e) {
      console.warn('ID fetch failed, trying slug...', e);
      // Second attempt: Fetch by Slug
      const slugRes = await articlesAPI.getBySlug(identifier);
      articleInfo = slugRes.data.article;
    }

    if (!articleInfo) {
      throw new Error('Article non trouvé dans la réponse');
    }

    article.value = articleInfo;
    const articleId = articleInfo.id;

    // Load reactions and comments using the confirmed numeric ID
    const [reactionsRes, commentsRes] = await Promise.all([
      reactionsAPI.getByArticle(articleId),
      commentsAPI.getByArticle(articleId, { status: 'approved' })
    ]);
    
    reactionsCount.value = reactionsRes.data.reactions || {};
    comments.value = commentsRes.data.comments || [];
    
    // Track user reaction
    const userIdentifierId = getUserIdentifier();
    const myReactRes = await reactionsAPI.getByArticle(articleId, { user_identifier: userIdentifierId });
    userCurrentReaction.value = myReactRes.data.user_reaction;

  } catch (err) {
    console.error('Error loading article:', err);
    error.value = 'Article non trouvé ou invalide';
  } finally {
    loading.value = false;
  }
};

const sendReaction = async (type) => {
  if (userCurrentReaction.value === type) return;
  
  try {
    const oldType = userCurrentReaction.value;
    userCurrentReaction.value = type;
    
    // Update UI immediately (optimistic)
    if (oldType) reactionsCount.value[oldType]--;
    reactionsCount.value[type] = (reactionsCount.value[type] || 0) + 1;

    await reactionsAPI.create(article.value.id, {
      reaction_type: type,
      user_identifier: userIdentifier
    });
  } catch (err) {
    console.error('Error sending reaction:', err);
  }
};

const submitComment = async () => {
  if (submittingComment.value) return;
  try {
    submittingComment.value = true;
    await commentsAPI.create(article.value.id, {
      author_name: commentForm.value.name,
      author_email: commentForm.value.email,
      content: commentForm.value.content
    });
    
    // Refresh comments or show success
    alert('Merci ! Votre commentaire est en attente de modération.');
    commentForm.value = { name: '', email: '', content: '' };
    
    // Optionally reload approved comments
    const commentsRes = await commentsAPI.getByArticle(article.value.id, { status: 'approved' });
    comments.value = commentsRes.data.comments;
  } catch (err) {
    alert('Erreur lors de l\'envoi du commentaire');
  } finally {
    submittingComment.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};

function getUserIdentifier() {
  let id = localStorage.getItem('user_identifier');
  if (!id) {
    id = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('user_identifier', id);
  }
  return id;
}

onMounted(() => {
  loadArticleData(route.params.id);
});
</script>

<style scoped>
.article-detail-page {
  background-color: #fff;
  min-height: calc(100vh - 90px);
  color: #1a1a1a;
  font-family: 'Inter', sans-serif;
}

.article-page-container {
  padding: 2rem 5%;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #999;
  margin-bottom: 2rem;
}

.breadcrumbs a {
  text-decoration: none;
  color: #999;
  transition: color 0.2s;
}

.breadcrumbs a:hover { color: #d32f2f; }
.breadcrumbs .current { color: #1a1a1a; font-weight: 700; }

.article-horizontal-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 4rem;
  align-items: start;
}

/* Media Column */
.column-media {
  position: sticky;
  top: 110px;
}

.featured-image-wrapper {
  position: relative;
  border-radius: 0; /* Pas d'arrondis */
  overflow: hidden;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.7); /* Ombrage noir prononcé */
  margin-bottom: 2rem;
}

.featured-image-wrapper img {
  width: 100%;
  aspect-ratio: 4/5;
  object-fit: cover;
  display: block;
}

.image-overlay-category {
  position: absolute;
  top: 1.5rem;
  left: 1.5rem;
  background: #d32f2f;
  color: white;
  padding: 0.4rem 1rem;
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-radius: 0;
}

/* Reactions */
.reaction-system {
  background: #f9f9f9;
  padding: 0.6rem 1rem;
  border-radius: 0;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
}

.reaction-hint {
  display: block;
  font-size: 0.6rem;
  font-weight: 700;
  color: #666;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  text-align: center;
}

.reaction-bar {
  display: flex;
  justify-content: space-around;
  gap: 0.3rem;
}

.sticker-btn {
  background: none;
  border: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  padding: 0.25rem;
  border-radius: 6px;
}

.sticker-btn:hover {
  background: #fff;
  transform: scale(1.15);
  box-shadow: 0 5px 15px rgba(0,0,0,0.05);
}

.sticker-btn.active {
  background: #fff;
  border: 1px solid #eee;
}

.sticker-emoji {
  font-size: 1.2rem;
}

.sticker-count {
  font-size: 0.6rem;
  font-weight: 800;
  color: #111;
}

.sticker-label {
  font-size: 0.48rem;
  text-transform: uppercase;
  color: #999;
  font-weight: 700;
}

/* Content Column */
.column-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.article-title {
  font-family: "Playfair Display", serif;
  font-size: 3rem;
  line-height: 1.1;
  font-weight: 900;
  margin-bottom: 1.5rem;
  color: #111;
}

.article-author-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.author-info {
  display: flex;
  gap: 0.4rem;
  font-size: 0.9rem;
}

.by-line { color: #999; font-style: italic; }
.author-name { font-weight: 700; color: #111; border-bottom: 2px solid #d32f2f; }

.meta-dot {
  width: 4px;
  height: 4px;
  background: #ddd;
  border-radius: 50%;
}

.published-date {
  font-size: 0.85rem;
  color: #888;
}

.article-body {
  font-size: 1.15rem;
  line-height: 1.8;
  color: #333;
}

.description-lead {
  font-size: 1.4rem;
  font-weight: 500;
  color: #111;
  line-height: 1.5;
  margin-bottom: 2.5rem;
}

.description-lead::first-letter {
  float: left;
  font-size: 4.5rem;
  line-height: 0.8;
  font-weight: 900;
  margin-right: 0.75rem;
  font-family: "Playfair Display", serif;
  color: #d32f2f;
}

.rich-text-content :deep(p) { margin-bottom: 1.5rem; }

/* Comments Section */
.comment-section {
  margin-top: 4rem;
  padding-top: 3rem;
  border-top: 2px solid #f0f0f0;
}

.section-title-wrapper {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0;
}

.comment-count-badge {
  background: #111;
  color: white;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 3rem;
}

.no-comments {
  color: #999;
  font-style: italic;
  padding: 2rem;
  text-align: center;
}

.comment-item {
  display: flex;
  gap: 1.25rem;
}

.comment-avatar {
  width: 48px;
  height: 48px;
  background: #eee;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  color: #666;
  flex-shrink: 0;
}

.comment-details {
  flex: 1;
}

.comment-top {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.4rem;
}

.comment-author {
  font-weight: 700;
  font-size: 0.95rem;
}

.comment-date {
  font-size: 0.8rem;
  color: #999;
}

.comment-text {
  font-size: 0.95rem;
  color: #444;
  margin: 0;
}

/* Comment Form */
.comment-form-box {
  background: #fcfcfc;
  padding: 2rem;
  border-radius: 0;
  border: 1px solid #eee;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.comment-form-box h4 {
  margin: 0 0 1.5rem 0;
  font-size: 1.1rem;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.comment-form input, 
.comment-form textarea {
  padding: 0.8rem 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: inherit;
}

.comment-form input:focus, 
.comment-form textarea:focus {
  outline: none;
  border-color: #d32f2f;
}

.btn-submit-comment {
  background: #111;
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-submit-comment:hover {
  background: #d32f2f;
}

.btn-submit-comment:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Article Nav Footer */
.article-footer-nav {
  margin-top: 3rem;
  padding: 2rem 0;
  border-top: 1px solid #eee;
}

.btn-back-articles {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #666;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 0;
}

.btn-back-articles:hover { color: #d32f2f; }

/* Responsive */
@media (max-width: 1024px) {
  .article-horizontal-layout {
    grid-template-columns: 1fr;
    gap: 3rem;
  }
  .column-media { position: static; }
  .article-title { font-size: 2.2rem; }
}

@media (max-width: 810px) {
  .article-page-container {
    padding: 1.5rem 4%;
  }

  .article-title {
    font-size: 1.8rem;
    margin-bottom: 1rem;
  }

  .description-lead {
    font-size: 1.2rem;
    margin-bottom: 2rem;
  }

  .description-lead::first-letter {
    font-size: 3.5rem;
    margin-right: 0.5rem;
  }

  .reaction-system {
    padding: 0.4rem 0.7rem;
  }

  .reaction-hint {
    font-size: 0.5rem;
    margin-bottom: 0.3rem;
  }

  .reaction-bar {
    gap: 0.25rem;
  }

  .sticker-emoji {
    font-size: 1rem;
  }

  .sticker-btn {
    padding: 0.15rem;
    gap: 0.08rem;
  }

  .sticker-count {
    font-size: 0.52rem;
  }

  .sticker-label {
    font-size: 0.43rem;
  }

  .featured-image-wrapper {
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    margin-bottom: 1.5rem;
  }

  .comment-form-box {
    padding: 1.5rem;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
  }

  .article-body {
    font-size: 1.05rem;
  }
}

@media (max-width: 640px) {
  .form-row { grid-template-columns: 1fr; }
  .article-page-container { padding: 1.25rem 4%; }
  .article-title { font-size: 1.6rem; }
  .description-lead { font-size: 1.1rem; }
  .description-lead::first-letter { font-size: 3rem; }
}

@media (max-width: 480px) {
  .article-page-container {
    padding: 1rem 3%;
  }

  .breadcrumbs {
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-bottom: 1.5rem;
  }

  .article-title {
    font-size: 1.4rem;
    line-height: 1.2;
  }

  .reaction-system {
    padding: 0.3rem 0.5rem;
  }

  .reaction-hint {
    font-size: 0.48rem;
    margin-bottom: 0.25rem;
  }

  .reaction-bar {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.4rem 0.3rem;
  }

  .sticker-btn {
    flex: 1 1 25%;
    min-width: 52px;
    padding: 0.15rem;
    gap: 0.05rem;
  }

  .sticker-emoji {
    font-size: 0.95rem;
  }

  .sticker-count {
    font-size: 0.48rem;
  }

  .sticker-label {
    font-size: 0.4rem;
  }

  .comment-form-box {
    padding: 1.2rem;
  }

  .comment-form input, 
  .comment-form textarea {
    font-size: 0.9rem;
  }

  .btn-submit-comment {
    padding: 0.8rem;
    font-size: 0.9rem;
  }
}
</style>
