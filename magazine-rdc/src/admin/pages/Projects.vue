<template>
  <div class="admin-projects">
    <div class="page-header">
      <h2 class="page-title">Gestion des Projets</h2>
      <button class="btn-primary" @click="openCreatePage">
        <Plus :size="20" />
        <span>Nouveau Projet</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="projectStore.loading && !projects.length" class="loading-state">
      <div class="spinner"></div>
      <p>Chargement des projets...</p>
    </div>

    <!-- Error State -->
    <div v-if="projectStore.error" class="error-message">
      {{ projectStore.error }}
    </div>

    <!-- Projects Table -->
    <div class="projects-table-container">
      <table class="projects-table">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Catégorie</th>
            <th>Type</th>
            <th>Date</th>
            <th>Statut</th>
            <th>Vedette</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in projects" :key="project.id">
            <td class="project-title">{{ project.title }}</td>
            <td>
              <span class="badge badge-category">{{ project.category_name || 'Sans catégorie' }}</span>
            </td>
            <td>
              <span class="badge badge-type" :class="'badge-' + project.type">
                <Youtube v-if="project.type === 'youtube'" :size="14" />
                <Video v-else :size="14" />
                {{ project.type === 'youtube' ? 'YouTube' : 'Vidéo' }}
              </span>
            </td>
            <td>{{ formatDate(project.project_date) }}</td>
            <td>
              <span class="badge" :class="'badge-' + project.status">
                {{ project.status === 'active' ? 'En cours' : 'Terminé' }}
              </span>
            </td>
            <td>
              <button 
                class="btn-icon" 
                :class="{ 'featured': project.is_featured }"
                @click="toggleFeatured(project)"
                title="Marquer comme vedette"
              >
                <Star :size="16" :fill="project.is_featured ? '#fbbf24' : 'none'" />
              </button>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" @click="editProject(project)" title="Modifier">
                  <Edit2 :size="16" />
                </button>
                <button class="btn-icon btn-danger" @click="handleDelete(project)" title="Supprimer">
                  <Trash2 :size="16" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!projectStore.loading && projects.length === 0" class="empty-state">
        <p>Aucun projet pour le moment</p>
        <button class="btn-primary" @click="openCreatePage">
          <Plus :size="20" />
          <span>Créer votre premier projet</span>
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
              <p class="warning-text">Êtes-vous sûr de vouloir supprimer ce projet ?</p>
              <p class="project-to-delete">
                <strong>{{ projectBeingDeleted?.title }}</strong>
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
import { useProjectStore } from '../../store/projects';
import { Plus, Trash2, X, Youtube, Video, Star, Edit2 } from 'lucide-vue-next';

const router = useRouter();
const projectStore = useProjectStore();
const projects = computed(() => projectStore.projects);

const showDeleteModal = ref(false);
const projectBeingDeleted = ref(null);

onMounted(async () => {
  projectStore.fetchProjects();
});

const openCreatePage = () => {
  router.push('/admin/projects/nouveau');
};

const editProject = (project) => {
  router.push(`/admin/projects/modifier/${project.id}`);
};

const handleDelete = (project) => {
  projectBeingDeleted.value = project;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (projectBeingDeleted.value) {
    await projectStore.deleteProject(projectBeingDeleted.value.id);
    showDeleteModal.value = false;
    projectBeingDeleted.value = null;
  }
};

const cancelDelete = () => {
  showDeleteModal.value = false;
  projectBeingDeleted.value = null;
};

const toggleFeatured = async (project) => {
  try {
    const response = await fetch(`http://localhost:5000/api/projects/${project.id}/featured`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_featured: !project.is_featured })
    });
    
    if (response.ok) {
      project.is_featured = !project.is_featured;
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
.admin-projects {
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
  background: #10b981;
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

/* Table Styles */
.projects-table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.projects-table {
  width: 100%;
  border-collapse: collapse;
}

.projects-table th {
  padding: 1rem;
  text-align: left;
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.projects-table td {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.project-title {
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
.badge-type { background: #fef3c7; color: #92400e; }
.badge-youtube { background: #fee2e2; color: #991b1b; }
.badge-video { background: #e0e7ff; color: #3730a3; }
.badge-active { background: #dcfce7; color: #166534; }
.badge-completed { background: #e5e7eb; color: #374151; }

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: #6b7280;
}

.btn-icon:hover { color: #10b981; }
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
.project-to-delete { font-size: 1rem; color: #10b981; margin-bottom: 1rem; padding: 0.75rem; background: #f3f4f6; border-radius: 6px; }
.warning-subtext { font-size: 0.875rem; color: #6b7280; margin-bottom: 1.5rem; }
.btn-danger-confirm { display: flex; align-items: center; gap: 0.5rem; background: #ef4444; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; }

.loading-state, .empty-state { padding: 4rem; text-align: center; }
.spinner { border: 4px solid #f3f4f6; border-top: 4px solid #10b981; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>
