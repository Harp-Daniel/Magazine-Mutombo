import { defineStore } from 'pinia';
import api from '../services/api';

export const useInterviewStore = defineStore('interviews', {
    state: () => ({
        interviews: [],
        loading: false,
        error: null
    }),

    actions: {
        async fetchInterviews() {
            this.loading = true;
            try {
                const response = await api.get('/interviews');
                this.interviews = response.data.interviews;
            } catch (error) {
                this.error = error.response?.data?.error || 'Erreur lors du chargement des interviews';
                console.error(error);
            } finally {
                this.loading = false;
            }
        },

        async createInterview(interviewData) {
            this.loading = true;
            try {
                // Use multipart/form-data for uploads
                const response = await api.post('/interviews', interviewData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                // Fetch all to refresh (simpler than optimistic update for complex data)
                await this.fetchInterviews();

                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la création de l\'interview'
                };
            } finally {
                this.loading = false;
            }
        },

        async deleteInterview(id) {
            try {
                await api.delete(`/interviews/${id}`);
                this.interviews = this.interviews.filter(i => i.id !== id);
                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la suppression'
                };
            }
        },

        async updateInterview(id, interviewData) {
            this.loading = true;
            try {
                const response = await api.put(`/interviews/${id}`, interviewData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                // Refresh interviews list
                await this.fetchInterviews();

                return { success: true };
            } catch (error) {
                console.error(error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur lors de la modification de l\'interview'
                };
            } finally {
                this.loading = false;
            }
        }
    }
});
