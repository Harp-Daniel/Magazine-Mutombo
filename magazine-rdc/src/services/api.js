import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Créer une instance axios
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ==================== AUTHENTIFICATION ====================

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData)
};

// ==================== ARTICLES ====================

export const articlesAPI = {
    // Public
    getAll: (params) => api.get('/articles', { params }),
    getById: (id) => api.get(`/articles/id/${id}`),
    getBySlug: (slug) => api.get(`/articles/slug/${slug}`),
    getFeatured: () => api.get('/articles/featured'),

    // Admin
    getAllAdmin: () => api.get('/articles/admin/all'),
    create: (articleData) => api.post('/articles', articleData),
    update: (id, articleData) => api.put(`/articles/${id}`, articleData),
    delete: (id) => api.delete(`/articles/${id}`),
    toggleFeatured: (id, isFeatured) => api.patch(`/articles/${id}/featured`, { is_featured: isFeatured })
};

// ==================== UPLOAD ====================

export const uploadAPI = {
    uploadImage: (file) => {
        const formData = new FormData();
        formData.append('image', file);
        return api.post('/upload/image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

// ==================== COMMENTAIRES ====================

export const commentsAPI = {
    getByArticle: (articleId, params) => api.get(`/articles/${articleId}/comments`, { params }),
    create: (articleId, commentData) => api.post(`/articles/${articleId}/comments`, commentData)
};

// ==================== RÉACTIONS ====================

export const reactionsAPI = {
    getByArticle: (articleId, params) => api.get(`/articles/${articleId}/reactions`, { params }),
    create: (articleId, reactionData) => api.post(`/articles/${articleId}/reactions`, reactionData),
    delete: (articleId, params) => api.delete(`/articles/${articleId}/reactions`, { params })
};

// ==================== CATÉGORIES ====================

export const categoriesAPI = {
    getAll: () => api.get('/categories')
};

// ==================== PROJETS ====================

export const projectsAPI = {
    // Public
    getAll: (params) => api.get('/projects', { params }),
    getFeatured: () => api.get('/projects/featured'),
    getById: (id) => api.get(`/projects/${id}`),

    // Admin
    getAllAdmin: () => api.get('/projects/admin/all'),
    create: (projectData) => api.post('/projects', projectData),
    update: (id, projectData) => api.put(`/projects/${id}`, projectData),
    delete: (id) => api.delete(`/projects/${id}`),
    toggleFeatured: (id, isFeatured) => api.patch(`/projects/${id}/featured`, { is_featured: isFeatured })
};

// ==================== INTERVIEWS ====================

export const interviewsAPI = {
    // Public
    getAll: (params) => api.get('/interviews', { params }),
    getFeatured: () => api.get('/interviews/featured'),
    getById: (id) => api.get(`/interviews/${id}`),

    // Admin
    getAllAdmin: () => api.get('/interviews/admin/all'),
    create: (interviewData) => api.post('/interviews', interviewData),
    update: (id, interviewData) => api.put(`/interviews/${id}`, interviewData),
    delete: (id) => api.delete(`/interviews/${id}`)
};

// ==================== ÉQUIPE ====================

export const teamAPI = {
    getAll: () => api.get('/team'),
    create: (memberData) => api.post('/team', memberData),
    update: (id, memberData) => api.put(`/team/${id}`, memberData),
    delete: (id) => api.delete(`/team/${id}`)
};

export default api;
