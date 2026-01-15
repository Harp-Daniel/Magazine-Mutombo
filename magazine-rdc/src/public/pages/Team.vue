<template>
  <div class="team-page">
   

    <div class="container content-section">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
      </div>
      <div v-else-if="error" class="error-message">{{ error }}</div>

      <div v-else class="team-grid">
        <div v-for="member in teamMembers" :key="member.id" class="member-card">
          <div class="member-photo-container">
             <img v-if="member.photo_url" :src="member.photo_url" :alt="member.name" class="member-photo" />
             <div v-else class="placeholder-photo">{{ getInitials(member.name) }}</div>
          </div>
          <div class="member-info">
            <h3 class="member-name">{{ member.name }}</h3>
            <span class="member-role">{{ member.role }}</span>
            <p v-if="member.bio" class="member-bio">{{ member.bio }}</p>
          </div>
        </div>
      </div>

      <div v-if="!loading && teamMembers.length === 0" class="empty-state">
        L'équipe sera bientôt présentée ici.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../services/api';

const teamMembers = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    const response = await api.get('/team');
    teamMembers.value = response.data.members;
  } catch (err) {
    error.value = "Impossible de charger l'équipe.";
    console.error(err);
  } finally {
    loading.value = false;
  }
});

const getInitials = (name) => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};
</script>

<style scoped>
.team-page {
  background-color: #f9fafb;
  min-height: 100vh;
}

.page-header {
 
  color: white; 
  padding: 3rem ; 
  text-align: center; 
  position: relative;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.page-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
}

.container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 3rem;
  padding-bottom: 4rem;
}

.member-card {
  background: white;
  
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.404);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2rem;
}

.member-card:hover {
  transform: translateY(-5px);
}

.member-photo-container {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin-bottom: 1.5rem;
  border: 4px solid #fff;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  overflow: hidden;
}

.member-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder-photo {
  width: 100%; height: 100%;
  background: #eef2ff;
  color: #4f46e5;
  display: flex; align-items: center; justify-content: center;
  font-size: 2rem; font-weight: 700;
}

.member-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.member-role {
  display: inline-block;
  background: #eef2ff;
  color: #4f46e5;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.member-bio {
  color: #6b7280;
  font-size: 0.95rem;
  line-height: 1.6;
}

.loading-state { text-align: center; padding: 4rem 0; }
.spinner {
  border: 4px solid #f3f3f3; border-top: 4px solid #4f46e5;
  border-radius: 50%; width: 40px; height: 40px;
  animation: spin 1s linear infinite; margin: 0 auto;
}

@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .team-grid { grid-template-columns: 1fr; }
}
</style>
