<template>
  <div class="dashboard">
    <div class="welcome-section">
      <h2 class="welcome-title">Bienvenue dans votre espace administrateur</h2>
      <p class="welcome-text">Gérez votre contenu et suivez les statistiques de votre magazine</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon articles">
          <FileText :size="24" />
        </div>
        <div class="stat-info">
          <h3 class="stat-value">{{ stats.articles }}</h3>
          <p class="stat-label">Articles</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon projects">
          <Briefcase :size="24" />
        </div>
        <div class="stat-info">
          <h3 class="stat-value">{{ stats.projects }}</h3>
          <p class="stat-label">Projets</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon interviews">
          <Mic :size="24" />
        </div>
        <div class="stat-info">
          <h3 class="stat-value">{{ stats.interviews }}</h3>
          <p class="stat-label">Interviews réalisées</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon users">
          <Users :size="24" />
        </div>
        <div class="stat-info">
          <h3 class="stat-value">{{ stats.teamMembers }}</h3>
          <p class="stat-label">Membres de l'équipe</p>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h3 class="section-title">Actions rapides</h3>
      <div class="actions-grid">
        <button class="action-btn" @click="navigateTo('/admin/articles')">
          <Plus :size="20" />
          <span>Nouvel Article</span>
        </button>
        <button class="action-btn" @click="navigateTo('/admin/projects')">
          <Plus :size="20" />
          <span>Nouveau Projet</span>
        </button>
        <button class="action-btn" @click="navigateTo('/admin/interviews')">
          <Plus :size="20" />
          <span>Nouvelle Interview</span>
        </button>
        <button class="action-btn" @click="navigateTo('/admin/team')">
          <Plus :size="20" />
          <span>Ajouter Membre</span>
        </button>
      </div>
    </div>

    <div class="recent-activity">
      <h3 class="section-title">Activité récente</h3>
      <div class="activity-list">
        <div v-if="loading" class="loading-activities">
          <div class="mini-spinner"></div>
          <p>Chargement des activités...</p>
        </div>
        <div v-else-if="recentActivities.length === 0" class="empty-activities">
          <p>Aucune activité récente</p>
        </div>
        <div v-else v-for="(activity, index) in recentActivities" :key="index" class="activity-item">
          <div class="activity-icon" :class="activity.type">
            <component :is="activity.icon" :size="18" />
          </div>
          <div class="activity-content">
            <p class="activity-text">{{ activity.text }}</p>
            <span class="activity-time">{{ formatDateRelative(activity.date) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { FileText, Briefcase, Mic, Users, Plus } from 'lucide-vue-next';
import { articlesAPI, projectsAPI, interviewsAPI, teamAPI } from '../../services/api';

const router = useRouter();
const loading = ref(true);
const recentActivities = ref([]);

const stats = ref({
  articles: 0,
  projects: 0,
  interviews: 0,
  teamMembers: 0
});

const loadStats = async () => {
  loading.value = true;
  try {
    const results = await Promise.allSettled([
      articlesAPI.getAllAdmin(),
      projectsAPI.getAll(),
      interviewsAPI.getAll(),
      teamAPI.getAll()
    ]);

    const articlesRes = results[0].status === 'fulfilled' ? results[0].value : null;
    const projectsRes = results[1].status === 'fulfilled' ? results[1].value : null;
    const interviewsRes = results[2].status === 'fulfilled' ? results[2].value : null;
    const teamRes = results[3].status === 'fulfilled' ? results[3].value : null;

    const allArticles = articlesRes?.data.articles || [];
    const allProjects = projectsRes?.data.projects || [];
    const allInterviews = interviewsRes?.data.interviews || [];
    const allMembers = teamRes?.data.members || [];

    // Afficher le total pour que l'utilisateur voie la mise à jour en temps réel
    stats.value = {
      articles: allArticles.length,
      projects: allProjects.length,
      interviews: allInterviews.length,
      teamMembers: allMembers.length
    };

    // Construire la liste des activités récentes
    const activities = [
      ...allArticles.map(a => ({
        type: 'articles',
        icon: FileText,
        text: `Article: "${a.title}"`,
        date: a.created_at
      })),
      ...allProjects.map(p => ({
        type: 'projects',
        icon: Briefcase,
        text: `Projet: "${p.title}"`,
        date: p.created_at || p.project_date
      })),
      ...allInterviews.map(i => ({
        type: 'interviews',
        icon: Mic,
        text: `Interview: "${i.guest_name}"`,
        date: i.created_at || i.published_at
      })),
      ...allMembers.map(m => ({
        type: 'users',
        icon: Users,
        text: `Membre: ${m.name}`,
        date: m.created_at || new Date().toISOString()
      }))
    ];

    recentActivities.value = activities
      .filter(act => act.date) // On s'assure d'avoir une date
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

  } catch (error) {
    console.error('Erreur lors du chargement des statistiques:', error);
  } finally {
    loading.value = false;
  }
};

const formatDateRelative = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 0) return "À l'instant";
  if (diffInSeconds < 60) return "À l'instant";
  if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
  if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
  if (diffInSeconds < 604800) return `Il y a ${Math.floor(diffInSeconds / 86400)} j`;
  
  return date.toLocaleDateString('fr-FR');
};

let refreshInterval = null;

onMounted(() => {
  loadStats();
  // Rafraîchir quand la fenêtre retrouve le focus
  window.addEventListener('focus', loadStats);
  // Rafraîchissement automatique toutes les 60 secondes pour le "temps réel"
  refreshInterval = setInterval(loadStats, 60000);
});

import { onUnmounted } from 'vue';
onUnmounted(() => {
  window.removeEventListener('focus', loadStats);
  if (refreshInterval) clearInterval(refreshInterval);
});

const navigateTo = (path) => {
  router.push(path);
};
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.welcome-section {
  margin-bottom: 2rem;
}

.welcome-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.5rem;
}

.welcome-text {
  font-size: 1.1rem;
  color: #6b7280;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-icon.articles {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.stat-icon.projects {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.stat-icon.interviews {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.stat-icon.users {
  background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.25rem 0;
}

.stat-label {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1.5rem;
}

.quick-actions {
  margin-bottom: 3rem;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.action-btn {
  background: #fff;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: #1a5af5;
  border-color: #1a5af5;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.recent-activity {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.activity-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-icon.articles { color: #3b82f6; background: #eff6ff; }
.activity-icon.projects { color: #10b981; background: #ecfdf5; }
.activity-icon.interviews { color: #f59e0b; background: #fffbeb; }
.activity-icon.users { color: #8b5cf6; background: #f5f3ff; }

.loading-activities, .empty-activities {
  padding: 2rem;
  text-align: center;
  color: #6b7280;
}

.mini-spinner {
  border: 2px solid #f3f4f6;
  border-top: 2px solid #1a5af5;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
  margin: 0 auto 0.5rem;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 0.95rem;
  color: #374151;
  margin: 0 0 0.25rem 0;
  font-weight: 500;
}

.activity-time {
  font-size: 0.85rem;
  color: #9ca3af;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .welcome-title {
    font-size: 1.5rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
