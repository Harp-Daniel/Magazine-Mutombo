<template>
  <div class="interview-detail-page">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="$router.push({ name: 'Interviews' })" class="btn-primary">
        Retour aux interviews
      </button>
    </div>

    <div v-else-if="interview" class="interview-page-container">
      <!-- Breadcrumbs -->
      <nav class="breadcrumbs">
        <router-link to="/">Accueil</router-link>
        <ChevronRight :size="12" />
        <router-link :to="{ name: 'Interviews' }">Interviews</router-link>
        <ChevronRight :size="12" />
        <span class="current">{{ interview.category_name || 'Détail' }}</span>
      </nav>

      <div class="interview-horizontal-layout">
        <!-- Left Column: Media -->
        <div class="column-media">
          <div class="featured-media">
            <!-- YouTube Embed -->
            <div v-if="isYouTubeUrl(interview.media_url)" class="video-wrapper">
              <iframe 
                :src="getYouTubeEmbedUrl(interview.media_url)"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            </div>
            
            <!-- Local Video -->
            <div v-else-if="interview.media_type === 'video'" class="video-wrapper">
              <video :src="interview.media_url" controls></video>
            </div>
            
            <!-- Audio with Guest Photo -->
            <div v-else class="audio-presentation">
              <div class="audio-visual">
                <img v-if="interview.guest_photo" :src="interview.guest_photo" :alt="interview.guest_name" class="audio-guest-img">
                <div v-else class="audio-placeholder">
                   <Mic :size="64" />
                </div>
                <div class="audio-overlay">
                  <Mic :size="32" class="mic-icon-pulse" />
                </div>
              </div>
              <div class="audio-controls-container">
                <audio :src="interview.media_url" controls></audio>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Details -->
        <div class="column-details">
          <header class="interview-header">
            <span class="category-tag">{{ interview.category_name || 'Interview' }}</span>
            <h1 class="interview-title-text">{{ interview.title }}</h1>
            
            <div class="guest-mini-header">
              <div class="guest-avatar-sm" v-if="interview.guest_photo || interview.guest_name">
                <img v-if="interview.guest_photo" :src="interview.guest_photo" :alt="interview.guest_name">
                <span v-else class="avatar-initial">{{ getInitials(interview.guest_name) }}</span>
              </div>
              <div class="guest-details-sm">
                <span class="guest-name-text">{{ interview.guest_name }}</span>
                <span class="guest-role-text">{{ interview.guest_role }}</span>
              </div>
            </div>

            <div class="interview-meta-bar">
              <span class="meta-date">{{ formatDate(interview.published_at || interview.created_at) }}</span>
              <span class="media-type-tag" :class="interview.media_type">
                {{ interview.media_type === 'audio' ? 'Format Audio' : 'Format Vidéo' }}
              </span>
            </div>
          </header>

          <article class="interview-body-text">
            <p v-if="interview.excerpt" class="description-lead">{{ interview.excerpt }}</p>
            <div v-if="interview.description" class="rich-content">{{ interview.description }}</div>
          </article>

          <!-- Q&A Section -->
          <div v-if="qaPairs && qaPairs.length > 0" class="qa-container">
            <h3 class="qa-section-title">En résumé</h3>
            <div class="qa-list-vertical">
              <div v-for="(qa, index) in qaPairs" :key="index" class="qa-row">
                <div class="qa-question">
                  <span class="q-label">Q:</span>
                  <p>{{ qa.question }}</p>
                </div>
                <div class="qa-answer">
                  <span class="a-label">R:</span>
                  <p>{{ qa.answer }}</p>
                </div>
              </div>
            </div>
          </div>

          <footer class="interview-actions">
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
               <span>Toutes les interviews</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { 
  ChevronRight, 
  ArrowLeft, 
  Facebook, 
  Twitter, 
  MessageCircle,
  Mic,
  Video,
  User
} from 'lucide-vue-next';
import { interviewsAPI } from '../../services/api';

const route = useRoute();
const router = useRouter();
const interview = ref(null);
const loading = ref(true);
const error = ref(null);

const qaPairs = computed(() => {
  if (!interview.value?.qa_pairs) return [];
  try {
    const pairs = typeof interview.value.qa_pairs === 'string' 
      ? JSON.parse(interview.value.qa_pairs) 
      : interview.value.qa_pairs;
    return Array.isArray(pairs) ? pairs : [];
  } catch {
    return [];
  }
});

const loadInterview = async (id) => {
  if (!id) return;
  try {
    loading.value = true;
    const response = await interviewsAPI.getById(id);
    interview.value = response.data.interview;
  } catch (err) {
    console.error('Erreur lors du chargement de l\'interview:', err);
    error.value = 'Interview non trouvée';
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push({ name: 'Interviews' });
};

const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const id = (match && match[2].length === 11) ? match[2] : null;
  return id ? `https://www.youtube.com/embed/${id}` : url;
};

const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};

const getInitials = (name) => {
  if (!name) return 'I';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
};

onMounted(() => {
  loadInterview(route.params.id);
});

watch(() => route.params.id, (newId) => {
  if (newId) loadInterview(newId);
});
</script>

<style scoped>
.interview-detail-page {
  background-color: #fff;
  min-height: calc(100vh - 90px);
  color: #1a1a1a;
  font-family: 'Inter', sans-serif;
  padding-left: 2rem;
  padding-right: 2rem;
}

.interview-page-container {
  width: 100%;
  padding: 2rem 3rem;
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
}

.breadcrumbs .current {
  color: #1a1a1a;
  font-weight: 700;
}

.interview-horizontal-layout {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 3rem;
  align-items: start;
}

.column-media {
  min-width: 0;
}

.featured-media {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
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

.audio-presentation {
  background: #111;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.audio-visual {
  position: relative;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid rgba(255,255,255,0.1);
}

.audio-guest-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.7;
}

.audio-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333;
}

.audio-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.3);
  color: #fff;
}

.mic-icon-pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

.audio-controls-container {
  width: 100%;
}

.audio-controls-container audio {
  width: 100%;
}

/* Details Column */
.column-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.category-tag {
  color: #d32f2f;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.interview-title-text {
  font-family: "Playfair Display", serif;
  font-size: 2.2rem;
  line-height: 1.2;
  font-weight: 800;
  margin: 0;
}

.guest-mini-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 8px;
}

.guest-avatar-sm {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background: #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.guest-avatar-sm img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-initial {
  font-weight: 700;
  color: #666;
}

.guest-details-sm {
  display: flex;
  flex-direction: column;
}

.guest-name-text {
  font-weight: 700;
  font-size: 0.95rem;
}

.guest-role-text {
  font-size: 0.8rem;
  color: #666;
}

.interview-meta-bar {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  font-size: 0.85rem;
}

.meta-date {
  color: #888;
}

.media-type-tag {
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.7rem;
}

.media-type-tag.audio { color: #f59e0b; }
.media-type-tag.video { color: #3b82f6; }

.description-lead {
  font-weight: 500;
  font-size: 1.15rem;
  line-height: 1.5;
  color: #222;
  border-left: 3px solid #d32f2f;
  padding-left: 1rem;
  margin-bottom: 2rem;
}

/* QA Section */
.qa-container {
  margin-top: 1rem;
}

.qa-section-title {
  font-size: 1rem;
  text-transform: uppercase;
  font-weight: 800;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #1a1a1a;
  display: inline-block;
}

.qa-list-vertical {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.qa-row {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.qa-question, .qa-answer {
  display: flex;
  gap: 0.75rem;
  line-height: 1.5;
}

.q-label, .a-label {
  font-weight: 900;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.q-label { color: #d32f2f; }
.a-label { color: #2e7d32; }

.qa-question p {
  font-weight: 700;
  font-size: 1rem;
  margin: 0;
}

.qa-answer p {
  color: #444;
  margin: 0;
  font-size: 0.95rem;
}

.interview-actions {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
}

.share-icon-btn:hover {
  border-color: #d32f2f;
  color: #d32f2f;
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

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 992px) {
  .interview-horizontal-layout {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}
</style>
