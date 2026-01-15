<template>
  <div class="admin-interviews">
    <div class="page-header">
      <h2 class="page-title">Gestion des Interviews</h2>
      <button class="btn-primary" @click="openCreatePage">
        <Plus :size="20" />
        <span>Nouvelle Interview</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="interviewStore.loading && !interviews.length" class="loading-state">
      <div class="spinner"></div>
      <p>Chargement des interviews...</p>
    </div>

    <!-- Interviews Table -->
    <div class="interviews-table-container">
      <table class="interviews-table">
        <thead>
          <tr>
            <th>Invité</th>
            <th>Titre</th>
            <th>Catégorie</th>
            <th>Type</th>
            <th>Date</th>
            <th>Vedette</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="interview in interviews" :key="interview.id">
            <td>
              <div class="guest-info">
                <strong class="guest-name">{{ interview.guest_name }}</strong>
                <span class="guest-role">{{ interview.guest_role }}</span>
              </div>
            </td>
            <td class="interview-title-cell">{{ interview.title }}</td>
            <td>
              <span class="badge badge-category">{{ interview.category_name || 'Sans catégorie' }}</span>
            </td>
            <td>
              <span class="badge badge-type" :class="'badge-' + interview.media_type">
                <Mic v-if="interview.media_type === 'audio'" :size="14" />
                <Video v-else :size="14" />
                {{ interview.media_type === 'audio' ? 'Audio' : 'Vidéo' }}
              </span>
            </td>
            <td>{{ formatDate(interview.published_at || interview.created_at) }}</td>
            <td>
              <button 
                class="btn-icon" 
                :class="{ 'featured': interview.is_featured }"
                @click="toggleFeatured(interview)"
                title="Marquer comme vedette"
              >
                <Star :size="16" :fill="interview.is_featured ? '#fbbf24' : 'none'" />
              </button>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" @click="editInterview(interview)" title="Modifier">
                  <Edit2 :size="16" />
                </button>
                <button class="btn-icon btn-danger" @click="handleDelete(interview)" title="Supprimer">
                  <Trash2 :size="16" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!interviewStore.loading && interviews.length === 0" class="empty-state">
        <p>Aucune interview pour le moment</p>
        <button class="btn-primary" @click="openCreatePage">
          <Plus :size="20" />
          <span>Créer votre première interview</span>
        </button>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <Teleport to="body">
      <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
        <div class="modal-content modal-delete" @click.stop>
          <div class="modal-header">
            <h3>Confirmer la suppression</h3>
            <button class="btn-close" @click="cancelDelete"><X :size="20" /></button>
          </div>
          <div class="modal-body">
            <div class="delete-warning">
              <div class="warning-icon">
                <Trash2 :size="48" />
              </div>
              <p class="warning-text">Êtes-vous sûr de vouloir supprimer cette interview ?</p>
              <p class="item-to-delete">
                <strong>{{ interviewBeingDeleted?.title }}</strong>
              </p>
              <p class="warning-subtext">Cette action est irréversible.</p>
            </div>
            <div class="modal-actions">
              <button class="btn-secondary" @click="cancelDelete">Annuler</button>
              <button class="btn-danger-confirm" @click="confirmDelete">
                <Trash2 :size="16" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useInterviewStore } from '../../store/interviews';
import { Plus, Trash2, X, Mic, Video, Star, Edit2 } from 'lucide-vue-next';

const router = useRouter();
const interviewStore = useInterviewStore();
const interviews = computed(() => interviewStore.interviews);

const showDeleteModal = ref(false);
const interviewBeingDeleted = ref(null);

onMounted(async () => {
  interviewStore.fetchInterviews();
});

const openCreatePage = () => {
  router.push('/admin/interviews/nouveau');
};

const editInterview = (interview) => {
  router.push(`/admin/interviews/modifier/${interview.id}`);
};

const handleDelete = (interview) => {
  interviewBeingDeleted.value = interview;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (interviewBeingDeleted.value) {
    await interviewStore.deleteInterview(interviewBeingDeleted.value.id);
    showDeleteModal.value = false;
    interviewBeingDeleted.value = null;
  }
};

const cancelDelete = () => {
  showDeleteModal.value = false;
  interviewBeingDeleted.value = null;
};

const toggleFeatured = async (interview) => {
  try {
    const response = await fetch(`http://localhost:5000/api/interviews/${interview.id}/featured`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_featured: !interview.is_featured })
    });
    
    if (response.ok) {
      interview.is_featured = !interview.is_featured;
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut featured:', error);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
};
</script>

<style scoped>
.admin-interviews {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 1.5rem;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 2rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #f59e0b;
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

/* Table Styles */
.interviews-table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.interviews-table {
  width: 100%;
  border-collapse: collapse;
}

.interviews-table th {
  padding: 1rem;
  text-align: left;
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.interviews-table td {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.guest-info { display: flex; flex-direction: column; }
.guest-name { font-weight: 600; color: #111827; }
.guest-role { font-size: 0.875rem; color: #6b7280; }

.interview-title-cell {
  font-weight: 600;
  color: #111827;
}

.badge {
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-category { background: #eef2ff; color: #4f46e5; }
.badge-audio { background: #fef3c7; color: #d97706; }
.badge-video { background: #dbeafe; color: #1e40af; }

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: #6b7280;
}

.btn-icon:hover { color: #f59e0b; }
.btn-icon.featured { color: #fbbf24; }
.btn-icon.btn-danger:hover { color: #ef4444; }

.action-buttons { display: flex; gap: 0.5rem; }

/* Modal Styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body { padding: 2rem; }

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-close { background: none; border: none; cursor: pointer; color: #6b7280; }
.btn-secondary { background: #f3f4f6; color: #374151; padding: 0.75rem 1.5rem; border-radius: 8px; border:none; cursor: pointer; font-weight: 500; }

/* Delete Modal Specific */
.delete-warning { text-align: center; padding: 1rem 0; }
.warning-icon { color: #ef4444; margin-bottom: 1rem; display: flex; justify-content: center; }
.warning-text { font-size: 1.125rem; font-weight: 600; color: #111827; margin-bottom: 0.75rem; }
.item-to-delete { font-size: 1rem; color: #f59e0b; margin-bottom: 1rem; padding: 0.75rem; background: #f3f4f6; border-radius: 6px; }
.warning-subtext { font-size: 0.875rem; color: #6b7280; margin-bottom: 1.5rem; }
.btn-danger-confirm { display: flex; align-items: center; gap: 0.5rem; background: #ef4444; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; }

.loading-state, .empty-state { padding: 4rem; text-align: center; }
.spinner { border: 4px solid #f3f4f6; border-top: 4px solid #f59e0b; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>
