<template>
  <aside class="admin-sidenav" :class="{ 'collapsed': isCollapsed, 'mobile-open': isMobileOpen }">
    <div class="sidenav-header">
      <div class="logo-section">
        <img src="/images/logo-mag.png" alt="Admin Logo" class="admin-logo">
        <span v-if="!isCollapsed" class="admin-title">Admin Panel</span>
      </div>
      
      <!-- Desktop Toggle -->
      <button @click="toggleSidebar" class="toggle-btn desktop-only" aria-label="Toggle Sidebar">
        <Menu v-if="isCollapsed" :size="20" />
        <X v-else :size="20" />
      </button>

      <!-- Mobile Close -->
      <button @click="closeMobile" class="toggle-btn mobile-only" aria-label="Close Sidebar">
        <X :size="20" />
      </button>
    </div>

    <nav class="sidenav-nav">
      <ul class="nav-list">
        <li>
          <router-link to="/admin" class="nav-item" exact-active-class="active">
            <LayoutDashboard :size="20" />
            <span v-if="!isCollapsed">Dashboard</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/articles" class="nav-item" active-class="active">
            <FileText :size="20" />
            <span v-if="!isCollapsed">Articles</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/projects" class="nav-item" active-class="active">
            <Briefcase :size="20" />
            <span v-if="!isCollapsed">Projets</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/interviews" class="nav-item" active-class="active">
            <Mic :size="20" />
            <span v-if="!isCollapsed">Interviews</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/team" class="nav-item" active-class="active">
            <Users :size="20" />
            <span v-if="!isCollapsed">Équipe</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/subscribers" class="nav-item" active-class="active">
            <Mail :size="20" />
            <span v-if="!isCollapsed">Abonnés</span>
          </router-link>
        </li>
        <li>
          <router-link to="/admin/settings" class="nav-item" active-class="active">
            <Settings :size="20" />
            <span v-if="!isCollapsed">Paramètres</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <div class="sidenav-footer">
      <button class="logout-btn" @click="handleLogout">
        <LogOut :size="20" />
        <span v-if="!isCollapsed">Déconnexion</span>
      </button>
    </div>
    <!-- Logout Confirmation Modal -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showLogoutModal" class="modal-overlay" @click="cancelLogout">
          <div class="modal-container" @click.stop>
            <div class="modal-icon-wrapper">
              <div class="modal-icon-bg">
                <AlertTriangle :size="32" class="modal-icon" />
              </div>
            </div>
            
            <h3 class="modal-title">Déconnexion</h3>
            <p class="modal-message">
              Êtes-vous sûr de vouloir vous déconnecter ? <br>
              Vous devrez vous reconnecter pour accéder au panel.
            </p>
            
            <div class="modal-actions">
              <button class="btn-cancel" @click="cancelLogout">
                Annuler
              </button>
              <button class="btn-confirm" @click="confirmLogout">
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </aside>
</template>

<script setup>
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Mic, 
  Users,
  Mail,
  Settings, 
  LogOut,
  AlertTriangle 
} from 'lucide-vue-next';

import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth';

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  },
  isMobileOpen: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['toggle', 'close-mobile']);
const router = useRouter();
const authStore = useAuthStore();
const showLogoutModal = ref(false);

const toggleSidebar = () => {
  emit('toggle');
};

const closeMobile = () => {
  emit('close-mobile');
};

const handleLogout = () => {
  if (props.isMobileOpen) {
    emit('close-mobile');
  }
  showLogoutModal.value = true;
};

const confirmLogout = async () => {
  await authStore.logout();
  router.push('/');
};

const cancelLogout = () => {
  showLogoutModal.value = false;
};
</script>

<style scoped>
.admin-sidenav {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 260px;
  background: linear-gradient(180deg, #1a1f3a 0%, #0f1419 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  z-index: 1000;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.admin-sidenav.collapsed {
  width: 80px;
}

.sidenav-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  overflow: hidden;
}

.admin-logo {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}

.admin-title {
  font-size: 1.1rem;
  font-weight: 600;
  white-space: nowrap;
  transition: opacity 0.3s ease;
}

.collapsed .admin-title {
  opacity: 0;
  width: 0;
}

.toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s ease;
  flex-shrink: 0;
}

.toggle-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.sidenav-nav {
  flex: 1;
  padding: 1.5rem 0;
  overflow-y: auto;
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-list li {
  margin-bottom: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1.25rem;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
  font-size: 0.95rem;
  font-weight: 500;
}

.collapsed .nav-item {
  justify-content: center;
  padding: 0.875rem 0;
}

.collapsed .nav-item span {
  display: none;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  border-left-color: #1a5af5;
}

.nav-item.active {
  background: rgba(26, 90, 245, 0.15);
  color: #fff;
  border-left-color: #1a5af5;
}

.sidenav-footer {
  padding: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 0.875rem 1.25rem;
  background: rgba(220, 38, 38, 0.1);
  border: none;
  color: #ef4444;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
  font-weight: 500;
}

.collapsed .logout-btn {
  justify-content: center;
  padding: 0.875rem 0;
}

.collapsed .logout-btn span {
  display: none;
}

.logout-btn:hover {
  background: rgba(220, 38, 38, 0.2);
  transform: translateX(2px);
}

/* Scrollbar styling */
.sidenav-nav::-webkit-scrollbar {
  width: 6px;
}

.sidenav-nav::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.sidenav-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.sidenav-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .admin-sidenav {
    width: 260px;
    transform: translateX(-100%);
    box-shadow: none;
  }

  .admin-sidenav.mobile-open {
    transform: translateX(0);
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
  }
  
  /* Reset collapsed state styles on mobile since we show full menu */
  .admin-sidenav.collapsed {
    width: 260px;
  }

  .desktop-only {
    display: none !important;
  }
}

@media (min-width: 769px) {
  .mobile-only {
    display: none !important;
  }
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 
              0 10px 10px -5px rgba(0, 0, 0, 0.04);
  transform: scale(1);
}

.modal-icon-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.modal-icon-bg {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #fef2f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-icon {
  color: #dc2626;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem 0;
}

.modal-message {
  color: #6b7280;
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0 0 2rem 0;
}

.modal-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.btn-cancel,
.btn-confirm {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-cancel {
  background: white;
  border: 1px solid #e5e7eb;
  color: #374151;
}

.btn-cancel:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.btn-confirm {
  background: #dc2626;
  color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.btn-confirm:hover {
  background: #b91c1c;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.2);
}

.btn-confirm:active {
  transform: translateY(0);
}

/* Modal Transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-container,
.modal-fade-leave-to .modal-container {
  transform: scale(0.95);
  opacity: 0;
}
</style>
