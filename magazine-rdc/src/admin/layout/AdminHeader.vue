<template>
  <header class="admin-header">
    <div class="header-content">
      <div class="header-left">
        <button 
          class="mobile-menu-btn" 
          @click="$emit('toggle-mobile-menu')"
          aria-label="Toggle Menu"
        >
          <Menu :size="24" />
        </button>
        <h1 class="page-title">{{ pageTitle }}</h1>
      </div>
      
      <div class="header-right">
        <button class="notification-btn" aria-label="Notifications">
          <Bell :size="20" />
          <span class="notification-badge">3</span>
        </button>
        
        <div class="user-profile">
          <div class="user-avatar">
            <User :size="20" />
          </div>
          <div class="user-info">
            <span class="user-name">Administrateur</span>
            <span class="user-role">Admin</span>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { Bell, User, Menu } from 'lucide-vue-next';

const emit = defineEmits(['toggle-mobile-menu']);

const route = useRoute();

const pageTitle = computed(() => {
  const titles = {
    'AdminDashboard': 'Tableau de bord',
    'AdminArticles': 'Gestion des Articles',
    'AdminProjects': 'Gestion des Projets',
    'AdminInterviews': 'Gestion des Interviews',
    'AdminTeam': 'Gestion de l\'Équipe',
    'AdminSettings': 'Paramètres'
  };
  return titles[route.name] || 'Admin Panel';
});
</script>

<style scoped>
.admin-header {
  position: sticky;
  top: 0;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 1rem 2rem;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  color: #111827;
  cursor: pointer;
  padding: 0;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.notification-btn {
  position: relative;
  background: #f3f4f6;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #374151;
}

.notification-btn:hover {
  background: #e5e7eb;
  transform: scale(1.05);
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ef4444;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: #f9fafb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.user-profile:hover {
  background: #f3f4f6;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1a5af5 0%, #0d47a1 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
}

.user-role {
  font-size: 0.75rem;
  color: #6b7280;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .admin-header {
    padding: 1rem;
  }

  .mobile-menu-btn {
    display: block;
  }
  
  .page-title {
    font-size: 1.25rem;
  }
  
  .user-info {
    display: none;
  }
  
  .user-profile {
    padding: 0.5rem;
  }
}
</style>
