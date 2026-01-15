<template>
  <div class="admin-subscribers">
    <div class="page-header">
      <h2 class="page-title">Abonnés Newsletter</h2>
      <div class="header-actions">
        <button class="btn-primary" @click="openComposePage">
          <Send :size="20" />
          <span>Envoyer Newsletter</span>
        </button>
        <button class="btn-secondary" @click="exportSubscribers">
          <Download :size="20" />
          <span>Exporter (CSV)</span>
        </button>
      </div>
    </div>

    <!-- Filters and search -->
    <div class="filters-section">
      <div class="search-box">
        <Search :size="18" class="search-icon" />
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Rechercher par nom ou email..."
          class="form-control search-input"
        />
      </div>
      
      <div class="filter-buttons">
        <button
          :class="['filter-btn', { active: statusFilter === 'all' }]"
          @click="statusFilter = 'all'"
        >
          Tous
        </button>
        <button
          :class="['filter-btn', { active: statusFilter === 'active' }]"
          @click="statusFilter = 'active'"
        >
          Actifs
        </button>
        <button
          :class="['filter-btn', { active: statusFilter === 'inactive' }]"
          @click="statusFilter = 'inactive'"
        >
          Désabonnés
        </button>
      </div>
    </div>

    <!-- Selection bar -->
    <div v-if="selectedIds.length > 0" class="selection-bar">
      <span class="selection-count">
        <CheckSquare :size="18" />
        {{ selectedIds.length }} abonné(s) sélectionné(s)
      </span>
      <div class="selection-actions">
        <button class="btn-primary selection-btn" @click="openComposePage">
          <Send :size="16" />
          <span>Envoyer à la sélection</span>
        </button>
        <button class="btn-secondary selection-btn" @click="selectedIds = []">
          <X :size="16" />
          <span>Désélectionner</span>
        </button>
      </div>
    </div>

    <!-- Subscribers table -->
    <div class="subscribers-table-container">
      <table class="subscribers-table">
        <thead>
          <tr>
            <th class="checkbox-col">
              <input
                type="checkbox"
                :checked="allSelected"
                @change="toggleSelectAll"
                :indeterminate="someSelected"
              />
            </th>
            <th>Nom complet</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Profession</th>
            <th>Inscription</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredSubscribers.length === 0">
            <td colspan="8" class="empty-state">
              <div class="empty-content">
                <UserX :size="48" />
                <p>Aucun abonné trouvé</p>
              </div>
            </td>
          </tr>
          <tr v-for="subscriber in filteredSubscribers" :key="subscriber.id" :class="{ 'selected-row': selectedIds.includes(subscriber.id) }">
            <td class="checkbox-col">
              <input
                type="checkbox"
                :checked="selectedIds.includes(subscriber.id)"
                @change="toggleSelect(subscriber.id)"
              />
            </td>
            <td class="subscriber-name-cell">
              {{ subscriber.full_name }}
            </td>
            <td class="email-cell">{{ subscriber.email }}</td>
            <td>{{ subscriber.phone || '-' }}</td>
            <td>{{ subscriber.profession || '-' }}</td>
            <td>{{ formatDate(subscriber.subscribed_at) }}</td>
            <td>
              <span :class="['badge', subscriber.active ? 'badge-active' : 'badge-inactive']">
                {{ subscriber.active ? 'Actif' : 'Désabonné' }}
              </span>
            </td>
            <td>
              <div class="action-buttons">
                <button
                  class="btn-icon"
                  @click="toggleStatus(subscriber.id)"
                  :title="subscriber.active ? 'Désactiver' : 'Activer'"
                >
                  <Power :size="18" />
                </button>
                <button
                  class="btn-icon btn-danger"
                  @click="confirmDelete(subscriber)"
                  title="Supprimer"
                >
                  <Trash2 :size="18" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Delete confirmation modal -->
    <Teleport to="body">
      <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
        <div class="modal-content modal-delete" @click.stop>
          <div class="modal-header">
            <h3>Confirmer la suppression</h3>
            <button class="btn-close" @click="showDeleteModal = false"><X :size="20" /></button>
          </div>
          <div class="modal-body">
            <div class="delete-warning">
              <div class="warning-icon">
                <Trash2 :size="48" />
              </div>
              <p class="warning-text">Êtes-vous sûr de vouloir supprimer cet abonné ?</p>
              <p class="item-to-delete">
                <strong>{{ subscriberToDelete?.full_name }}</strong>
              </p>
              <p class="warning-subtext">Cette action est irréversible.</p>
            </div>
            <div class="modal-actions">
              <button class="btn-secondary" @click="showDeleteModal = false">Annuler</button>
              <button class="btn-danger-confirm" @click="deleteSubscriber">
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
import { ref, computed, onMounted } from 'vue';
import {
  Mail, Users, CheckCircle, Download,
  Search, Power, Trash2, UserX, Send, CheckSquare, X
} from 'lucide-vue-next';
import { useSubscriberStore } from '../../store/subscribers';

const subscriberStore = useSubscriberStore();

const searchQuery = ref('');
const statusFilter = ref('all');
const showDeleteModal = ref(false);
const subscriberToDelete = ref(null);
const selectedIds = ref([]);

onMounted(() => {
  subscriberStore.fetchSubscribers();
});

const openComposePage = () => {
    router.push('/admin/newsletter/composer');
};

// Sélection des abonnés
const selectedSubscribers = computed(() => {
  return subscriberStore.subscribers.filter(s => selectedIds.value.includes(s.id));
});

const allSelected = computed(() => {
  return filteredSubscribers.value.length > 0 && 
    filteredSubscribers.value.every(s => selectedIds.value.includes(s.id));
});

const someSelected = computed(() => {
  return selectedIds.value.length > 0 && !allSelected.value;
});

const toggleSelect = (id) => {
  const index = selectedIds.value.indexOf(id);
  if (index === -1) {
    selectedIds.value.push(id);
  } else {
    selectedIds.value.splice(index, 1);
  }
};

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedIds.value = [];
  } else {
    selectedIds.value = filteredSubscribers.value.map(s => s.id);
  }
};

const handleNewsletterSent = (result) => {
  console.log('Newsletter envoyée:', result);
  selectedIds.value = [];
};

const filteredSubscribers = computed(() => {
  let filtered = subscriberStore.subscribers;

  // Filter by status
  if (statusFilter.value === 'active') {
    filtered = filtered.filter(s => s.active);
  } else if (statusFilter.value === 'inactive') {
    filtered = filtered.filter(s => !s.active);
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(s =>
      s.full_name.toLowerCase().includes(query) ||
      s.email.toLowerCase().includes(query)
    );
  }

  return filtered;
});

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const toggleStatus = async (id) => {
  await subscriberStore.toggleSubscriberStatus(id);
};

const confirmDelete = (subscriber) => {
  subscriberToDelete.value = subscriber;
  showDeleteModal.value = true;
};

const deleteSubscriber = async () => {
  if (subscriberToDelete.value) {
    await subscriberStore.deleteSubscriber(subscriberToDelete.value.id);
    showDeleteModal.value = false;
    subscriberToDelete.value = null;
  }
};

const exportSubscribers = () => {
  const csvContent = [
    ['Nom complet', 'Email', 'Téléphone', 'Profession', 'Statut', 'Date d\'inscription'].join(','),
    ...filteredSubscribers.value.map(s => [
      `"${s.full_name}"`,
      s.email,
      s.phone || '',
      `"${s.profession || ''}"`,
      s.active ? 'Actif' : 'Désabonné',
      formatDate(s.subscribed_at)
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `abonnes_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
};
</script>

<style scoped>
.admin-subscribers {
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #6366f1;
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.btn-secondary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #fff;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

/* Filters */
.filters-section {
  background: #fff;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 300px;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding-left: 3rem !important;
  text-align: left !important;
  text-align-last: left !important;
}

.filter-buttons {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.625rem 1.25rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn.active {
  background: #6366f1;
  border-color: #6366f1;
  color: white;
}

/* Selection bar */
.selection-bar {
  background: #eef2ff;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #c7d2fe;
}

.selection-count {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #4338ca;
}

.selection-actions {
  display: flex;
  gap: 0.75rem;
}

.selection-btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

/* Table */
.subscribers-table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.subscribers-table {
  width: 100%;
  border-collapse: collapse;
}

.subscribers-table th {
  padding: 1.25rem 1.5rem;
  text-align: left;
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #f3f4f6;
}

.subscribers-table td {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f3f4f6;
}

.subscriber-name-cell {
  font-weight: 600;
  color: #111827;
}

.email-cell {
  color: #4f46e5;
  font-weight: 500;
}

.checkbox-col {
  width: 40px;
  text-align: center;
}

.checkbox-col input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.badge {
  padding: 0.375rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-active { background: #dcfce7; color: #166534; }
.badge-inactive { background: #fee2e2; color: #991b1b; }

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  color: #9ca3af;
  border-radius: 6px;
  transition: all 0.2s;
}

.btn-icon:hover { color: #6366f1; background: #f5f3ff; }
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

/* Delete Modal Specific */
.delete-warning { text-align: center; }
.warning-icon { color: #ef4444; margin-bottom: 1rem; display: flex; justify-content: center; }
.warning-text { font-size: 1.125rem; font-weight: 600; color: #111827; margin-bottom: 0.75rem; }
.item-to-delete { font-size: 1rem; color: #6366f1; margin-bottom: 1rem; padding: 0.875rem; background: #f5f3ff; border-radius: 8px; }
.warning-subtext { font-size: 0.875rem; color: #6b7280; margin-bottom: 1.5rem; }
.btn-danger-confirm { display: flex; align-items: center; gap: 0.5rem; background: #ef4444; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; }

.empty-state { padding: 5rem; text-align: center; color: #6b7280; }
.spinner { border: 4px solid #f3f4f6; border-top: 4px solid #6366f1; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.form-control { 
  width: 100%; 
  padding: 1rem 1rem; 
  border: 1px solid #d1d5db; 
  border-radius: 8px; 
  font-size: 1rem;
  line-height: 1.5;
  min-height: 54px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

@media (max-width: 640px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 1rem; }
}
</style>
