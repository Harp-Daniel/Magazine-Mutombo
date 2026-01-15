import { defineStore } from 'pinia'
import axios from 'axios'

export const useSubscriberStore = defineStore('subscribers', {
    state: () => ({
        subscribers: [],
        loading: false,
        error: null
    }),

    getters: {
        totalSubscribers: (state) => state.subscribers.length,
        activeSubscribers: (state) => state.subscribers.filter(s => s.active).length,
        recentSubscribers: (state) => {
            return state.subscribers
                .sort((a, b) => new Date(b.subscribed_at) - new Date(a.subscribed_at))
                .slice(0, 5)
        }
    },

    actions: {
        async fetchSubscribers() {
            this.loading = true
            this.error = null
            try {
                const response = await axios.get('/api/subscribers')
                // S'assurer que la réponse est un tableau
                if (Array.isArray(response.data)) {
                    this.subscribers = response.data
                } else {
                    console.warn('Réponse API invalide, tableau vide')
                    this.subscribers = []
                }
            } catch (error) {
                this.error = error.message
                console.error('Erreur lors de la récupération des abonnés:', error)
                // NE PAS utiliser de données de test, garder vide
                this.subscribers = []
            } finally {
                this.loading = false
            }
        },

        async subscribe(subscriberData) {
            this.loading = true
            this.error = null
            try {
                // Vérifier si l'email existe déjà
                const existingSubscriber = this.subscribers.find(
                    s => s.email.toLowerCase() === subscriberData.email.toLowerCase()
                )

                if (existingSubscriber) {
                    throw new Error('Cet email est déjà abonné à notre newsletter.')
                }

                const response = await axios.post('/api/subscribers', subscriberData)
                this.subscribers.push(response.data)
                return response.data
            } catch (error) {
                console.error('Erreur lors de l\'inscription:', error)
                // Relancer l'erreur pour que le composant puisse la gérer
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateSubscriber(id, data) {
            this.loading = true
            this.error = null
            try {
                const response = await axios.put(`/api/subscribers/${id}`, data)
                const index = this.subscribers.findIndex(s => s.id === id)
                if (index !== -1) {
                    this.subscribers[index] = response.data
                }
                return response.data
            } catch (error) {
                this.error = error.message
                console.error('Erreur lors de la mise à jour:', error)

                // Pour le développement
                const index = this.subscribers.findIndex(s => s.id === id)
                if (index !== -1) {
                    this.subscribers[index] = { ...this.subscribers[index], ...data }
                }
            } finally {
                this.loading = false
            }
        },

        async deleteSubscriber(id) {
            this.loading = true
            this.error = null
            try {
                await axios.delete(`/api/subscribers/${id}`)
                this.subscribers = this.subscribers.filter(s => s.id !== id)
            } catch (error) {
                this.error = error.message
                console.error('Erreur lors de la suppression:', error)

                // Pour le développement
                this.subscribers = this.subscribers.filter(s => s.id !== id)
            } finally {
                this.loading = false
            }
        },

        async toggleSubscriberStatus(id) {
            const subscriber = this.subscribers.find(s => s.id === id)
            if (subscriber) {
                await this.updateSubscriber(id, { active: !subscriber.active })
            }
        },

        // Données de test pour le développement
        getTestData() {
            return [
                {
                    id: 1,
                    full_name: 'Jean Mukendi',
                    email: 'jean.mukendi@example.com',
                    phone: '+243 999 123 456',
                    profession: 'Ingénieur Civil',
                    active: true,
                    subscribed_at: '2024-12-01T10:00:00Z'
                },
                {
                    id: 2,
                    full_name: 'Marie Kabila',
                    email: 'marie.kabila@example.com',
                    phone: '+243 999 234 567',
                    profession: 'Architecte',
                    active: true,
                    subscribed_at: '2024-12-05T14:30:00Z'
                },
                {
                    id: 3,
                    full_name: 'Pierre Tshisekedi',
                    email: 'pierre.t@example.com',
                    phone: null,
                    profession: 'Journaliste',
                    active: true,
                    subscribed_at: '2024-12-08T09:15:00Z'
                },
                {
                    id: 4,
                    full_name: 'Grace Lumbu',
                    email: 'grace.lumbu@example.com',
                    phone: '+243 999 345 678',
                    profession: 'Étudiante',
                    active: false,
                    subscribed_at: '2024-12-10T16:45:00Z'
                },
                {
                    id: 5,
                    full_name: 'Joseph Kasa-Vubu',
                    email: 'joseph.kv@example.com',
                    phone: '+243 999 456 789',
                    profession: 'Entrepreneur',
                    active: true,
                    subscribed_at: '2024-12-11T11:20:00Z'
                }
            ]
        }
    }
})
