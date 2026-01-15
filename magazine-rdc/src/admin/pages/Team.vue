<template>
  <div class="admin-team">
    <div class="page-header">
      <h2 class="page-title">Gestion de l'Équipe</h2>
      <button class="btn-primary" @click="openCreatePage">
        <Plus :size="20" />
        <span>Nouveau Membre</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !teamMembers.length" class="loading-state">
      <div class="spinner"></div>
      <p>Chargement des membres...</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Team Table -->
    <div class="team-table-container">
      <table class="team-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Rôle / Poste</th>
            <th>Bio (Aperçu)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="member in teamMembers" :key="member.id">
            <td class="member-name-cell">{{ member.name }}</td>
            <td>
              <span class="badge badge-role">{{ member.role }}</span>
            </td>
            <td class="member-bio-cell">{{ member.bio || '-' }}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" @click="editMember(member)" title="Modifier">
                  <Edit2 :size="18" />
                </button>
                <button class="btn-icon btn-danger" @click="handleDelete(member)" title="Supprimer">
                  <Trash2 :size="18" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!loading && teamMembers.length === 0" class="empty-state">
        <p>Aucun membre d'équipe enregistré pour le moment.</p>
        <button class="btn-primary" @click="openCreatePage">
          <Plus :size="20" />
          <span>Ajouter le premier membre</span>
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
              <p class="warning-text">Voulez-vous vraiment supprimer ce membre de l'équipe ?</p>
              <p class="item-to-delete">
                <strong>{{ memberBeingDeleted?.name }}</strong>
              </p>
              <p class="warning-subtext">Cette action retirera le membre de la liste publique.</p>
            </div>
            <div class="modal-actions">
              <button class="btn-secondary" @click="cancelDelete">Annuler</button>
              <button class="btn-danger-confirm" @click="confirmDelete">
                <Trash2 :size="18" />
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
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Trash2, X, Edit2 } from 'lucide-vue-next';
import { teamAPI } from '../../services/api';

const router = useRouter();
const teamMembers = ref([]);
const loading = ref(true);
const error = ref(null);

const showDeleteModal = ref(false);
const memberBeingDeleted = ref(null);

const fetchMembers = async () => {
  try {
    loading.value = true;
    const response = await teamAPI.getAll();
    teamMembers.value = response.data.members;
  } catch (err) {
    error.value = "Impossible de charger les membres.";
    console.error(err);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchMembers);

const openCreatePage = () => {
  router.push('/admin/team/nouveau');
};

const editMember = (member) => {
  router.push(`/admin/team/modifier/${member.id}`);
};

const handleDelete = (member) => {
  memberBeingDeleted.value = member;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (memberBeingDeleted.value) {
    try {
      await teamAPI.delete(memberBeingDeleted.value.id);
      teamMembers.value = teamMembers.value.filter(m => m.id !== memberBeingDeleted.value.id);
      showDeleteModal.value = false;
      memberBeingDeleted.value = null;
    } catch (err) {
      alert("Erreur lors de la suppression.");
    }
  }
};

const cancelDelete = () => {
  showDeleteModal.value = false;
  memberBeingDeleted.value = null;
};
</script>

<style scoped>
.admin-team {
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
  background: #8b5cf6;
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-primary:hover { opacity: 0.9; }

/* Table Styles */
.team-table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.team-table {
  width: 100%;
  border-collapse: collapse;
}

.team-table th {
  padding: 1.25rem 1.5rem;
  text-align: left;
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #f3f4f6;
}

.team-table td {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.member-name-cell {
  font-weight: 600;
  color: #111827;
}

.member-bio-cell {
  color: #6b7280;
  font-size: 0.875rem;
  max-width: 400px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge-role {
  background: #f5f3ff;
  color: #7c3aed;
  padding: 0.375rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  color: #9ca3af;
  border-radius: 6px;
  transition: all 0.2s;
}

.btn-icon:hover { color: #8b5cf6; background: #f5f3ff; }
.btn-icon.btn-danger:hover { color: #ef4444; background: #fef2f2; }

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
  border-bottom: 1px solid #f3f4f6;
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

.btn-close { background: none; border: none; cursor: pointer; color: #9ca3af; }
.btn-secondary { background: #f3f4f6; color: #374151; padding: 0.75rem 1.5rem; border-radius: 8px; border:none; cursor: pointer; font-weight: 500; }

/* Delete Modal Specific */
.delete-warning { text-align: center; }
.warning-icon { color: #ef4444; margin-bottom: 1rem; display: flex; justify-content: center; }
.warning-text { font-size: 1.125rem; font-weight: 600; color: #111827; margin-bottom: 0.75rem; }
.item-to-delete { font-size: 1rem; color: #8b5cf6; margin-bottom: 1rem; padding: 0.875rem; background: #f5f3ff; border-radius: 8px; }
.warning-subtext { font-size: 0.875rem; color: #6b7280; margin-bottom: 1.5rem; }
.btn-danger-confirm { display: flex; align-items: center; gap: 0.5rem; background: #ef4444; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; }

.loading-state, .empty-state { padding: 5rem; text-align: center; color: #6b7280; }
.spinner { border: 4px solid #f3f4f6; border-top: 4px solid #8b5cf6; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .admin-team { padding: 1rem; }
  .page-header { flex-direction: column; align-items: flex-start; gap: 1rem; }
}
</style>
