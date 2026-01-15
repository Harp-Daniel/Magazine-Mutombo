import { defineStore } from 'pinia';
import api from '../services/api';

export const useProjectStore = defineStore('projects', {
    state: () => ({
        projects: [],
        loading: false,
        error: null
    }),

    actions: {
        async fetchProjects() {
            this.loading = true;
            try {
                const response = await api.get('/projects');
                this.projects = response.data.projects;
            } catch (error) {
                this.error = error.response?.data?.error || 'Erreur lors du chargement des projets';
                console.error(error);
            } finally {
                this.loading = false;
            }
        },

        async createProject(projectData) {
            this.loading = true;
            try {
                // Use multipart/form-data for file uploads
                const response = await api.post('/projects', projectData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
                this.projects.unshift({
                    ...response.data,
                    // Optimistic update fields
                    title: projectData.get('title'),
                    description: projectData.get('description'),
                    type: projectData.get('type'),
                    status: projectData.get('status'),
                    project_date: projectData.get('project_date'),
                    content_url: response.data.content_url
                });
                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la création du projet'
                };
            } finally {
                this.loading = false;
            }
        },

        async updateProject(id, projectData) {
            this.loading = true;
            try {
                const response = await api.put(`/projects/${id}`, projectData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                await this.fetchProjects();
                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la mise à jour'
                };
            } finally {
                this.loading = false;
            }
        },

        async deleteProject(id) {
            try {
                await api.delete(`/projects/${id}`);
                this.projects = this.projects.filter(p => p.id !== id);
                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la suppression'
                };
            }
        }
    }
});
