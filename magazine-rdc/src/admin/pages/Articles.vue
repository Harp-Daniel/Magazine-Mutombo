<template>
  <div class="admin-articles">
    <div class="page-header">
      <h2 class="page-title">Gestion des Articles</h2>
      <button class="btn-primary" @click="openCreatePage">
        <Plus :size="20" />
        <span>Nouvel Article</span>
      </button>
    </div>

    <!-- Articles Table -->
    <div class="articles-table-container">
      <table class="articles-table">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Catégorie</th>
            <th>Date</th>
            <th>Statut</th>
            <th>Tendance</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="article in articles" :key="article.id">
            <td class="article-title">{{ article.title }}</td>
            <td>
              <span class="badge badge-category">{{ article.category_name || 'Sans catégorie' }}</span>
            </td>
            <td>{{ formatDate(article.created_at) }}</td>
            <td>
              <span class="badge" :class="'badge-' + article.status">
                {{ getStatusLabel(article.status) }}
              </span>
            </td>
            <td>
              <button 
                class="btn-icon" 
                :class="{ 'featured': article.is_featured }"
                @click="toggleFeatured(article)"
                title="Marquer comme tendance"
              >
                <Star :size="16" :fill="article.is_featured ? '#fbbf24' : 'none'" />
              </button>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" @click="editArticle(article)" title="Modifier">
                  <Edit2 :size="16" />
                </button>
                <button class="btn-icon btn-danger" @click="deleteArticle(article)" title="Supprimer">
                  <Trash2 :size="16" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement des articles...</p>
      </div>
      
      <div v-if="!loading && articles.length === 0" class="empty-state">
        <p>Aucun article pour le moment</p>
        <button class="btn-primary" @click="openCreatePage">
          <Plus :size="20" />
          <span>Créer votre premier article</span>
        </button>
      </div>
    </div>

    <!-- Modal Confirmation de suppression -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="cancelDelete">
      <div class="modal-content modal-delete">
        <div class="modal-header">
          <h3>Confirmer la suppression</h3>
          <button class="btn-close" @click="cancelDelete">
            <X :size="24" />
          </button>
        </div>

        <div class="modal-body">
          <div class="delete-warning">
            <div class="warning-icon">
              <Trash2 :size="48" />
            </div>
            <p class="warning-text">
              Êtes-vous sûr de vouloir supprimer cet article ?
            </p>
            <p class="article-to-delete">
              <strong>{{ articleToDelete?.title }}</strong>
            </p>
            <p class="warning-subtext">
              Cette action est irréversible et l'article sera définitivement supprimé.
            </p>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="cancelDelete">
              Annuler
            </button>
            <button type="button" class="btn-danger-confirm" @click="confirmDelete">
              <Trash2 :size="16" />
              <span>Supprimer définitivement</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Edit2, Trash2, X, Star } from 'lucide-vue-next';
import { articlesAPI } from '../../services/api';

const router = useRouter();
const articles = ref([]);
const loading = ref(false);

// Modal de suppression
const showDeleteModal = ref(false);
const articleToDelete = ref(null);

// Charger les articles
const loadArticles = async () => {
  loading.value = true;
  try {
    const response = await articlesAPI.getAllAdmin();
    articles.value = response.data.articles || [];
  } catch (error) {
    console.error('Erreur chargement articles:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await loadArticles();
});

const openCreatePage = () => {
  router.push('/admin/articles/nouveau');
};

const editArticle = (article) => {
  router.push(`/admin/articles/modifier/${article.id}`);
};

const deleteArticle = (article) => {
  articleToDelete.value = article;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (!articleToDelete.value) return;

  try {
    await articlesAPI.delete(articleToDelete.value.id);
    showDeleteModal.value = false;
    articleToDelete.value = null;
    await loadArticles();
  } catch (error) {
    console.error('Erreur suppression:', error);
    alert('Erreur lors de la suppression de l\'article');
  }
};

const cancelDelete = () => {
  showDeleteModal.value = false;
  articleToDelete.value = null;
};

const toggleFeatured = async (article) => {
  try {
    await articlesAPI.toggleFeatured(article.id, !article.is_featured);
    article.is_featured = !article.is_featured;
  } catch (error) {
    console.error('Erreur toggle featured:', error);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('fr-FR');
};

const getStatusLabel = (status) => {
  const labels = { 'draft': 'Brouillon', 'published': 'Publié', 'archived': 'Archivé' };
  return labels[status] || status;
};
</script>

<style scoped>
.admin-articles { width: 100%; max-width: 1600px; margin: 0 auto; padding: 1.5rem; }
.page-header { display: flex; justify-content: space-between; margin: 0 0 2rem; }
.page-title { font-size: 1.75rem; font-weight: 700; color: #111827; }
.btn-primary { display: flex; align-items: center; gap: 0.5rem; background: #1a5af5; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border:none; cursor: pointer; }

.articles-table-container { background: #fff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow-x: auto; }
.articles-table { width: 100%; border-collapse: collapse; }
.articles-table th { padding: 1rem; text-align: left; background: #f9fafb; font-weight: 600; color: #374151; }
.articles-table td { padding: 1rem; border-bottom: 1px solid #e5e7eb; }
.badge { padding: 0.25rem 0.625rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
.badge-category { background: #eef2ff; color: #4f46e5; }
.badge-published { background: #dcfce7; color: #166534; }
.badge-draft { background: #fef9c3; color: #854d0e; }
.btn-icon { background: none; border: none; cursor: pointer; padding: 4px; color: #6b7280; }
.btn-icon:hover { color: #1a5af5; }
.btn-icon.featured { color: #fbbf24; }
.btn-icon.btn-danger:hover { color: #ef4444; }

.action-buttons { display: flex; gap: 0.5rem; }

/* Modals styles shared */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: white; border-radius: 12px; width: 90%; max-width: 500px; overflow-y: auto; display: flex; flex-direction: column; }
.modal-header { padding: 1.5rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
.modal-body { padding: 2rem; }
.modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
.btn-close { background: none; border: none; cursor: pointer; color: #6b7280; }
.btn-secondary { background: #f3f4f6; color: #374151; padding: 0.75rem 1.5rem; border-radius: 8px; border:none; cursor: pointer; font-weight: 500; }

/* Modal de suppression specific */
.delete-warning { text-align: center; padding: 1rem 0; }
.warning-icon { color: #ef4444; margin-bottom: 1rem; display: flex; justify-content: center; }
.warning-text { font-size: 1.125rem; font-weight: 600; color: #111827; margin-bottom: 0.75rem; }
.article-to-delete { font-size: 1rem; color: #1a5af5; margin-bottom: 1rem; padding: 0.75rem; background: #f3f4f6; border-radius: 6px; }
.warning-subtext { font-size: 0.875rem; color: #6b7280; margin-bottom: 1.5rem; }
.btn-danger-confirm { display: flex; align-items: center; gap: 0.5rem; background: #ef4444; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; transition: background 0.2s; }
.btn-danger-confirm:hover { background: #dc2626; }

.loading-state, .empty-state { padding: 4rem; text-align: center; }
.spinner { border: 4px solid #f3f4f6; border-top: 4px solid #1a5af5; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>

