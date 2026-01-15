import { defineStore } from 'pinia';
import { authAPI } from '../services/api';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('admin_token') || null,
        isAuthenticated: !!localStorage.getItem('admin_token')
    }),

    getters: {
        currentUser: (state) => state.user,
        isLoggedIn: (state) => state.isAuthenticated
    },

    actions: {
        async login(credentials) {
            try {
                const response = await authAPI.login(credentials);

                this.token = response.data.token;
                this.user = response.data.user;
                this.isAuthenticated = true;

                // Sauvegarder le token dans localStorage
                localStorage.setItem('admin_token', this.token);

                return { success: true };
            } catch (error) {
                console.error('Erreur de connexion:', error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur de connexion'
                };
            }
        },

        async logout() {
            this.token = null;
            this.user = null;
            this.isAuthenticated = false;
            localStorage.removeItem('admin_token');
        },

        async updateProfile(profileData) {
            try {
                const response = await authAPI.updateProfile(profileData);
                this.user = response.data.user;
                return { success: true };
            } catch (error) {
                console.error('Erreur de mise à jour du profil:', error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur de mise à jour'
                };
            }
        },

        async changePassword(passwordData) {
            try {
                await authAPI.changePassword(passwordData);
                return { success: true };
            } catch (error) {
                console.error('Erreur de changement de mot de passe:', error);
                return {
                    success: false,
                    error: error.response?.data?.error || 'Erreur de changement de mot de passe'
                };
            }
        }
    }
});
