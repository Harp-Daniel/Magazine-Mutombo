<template>
  <div class="admin-layout">
    <AdminSidenav 
      :is-collapsed="isSidebarCollapsed" 
      :is-mobile-open="isMobileSidebarOpen"
      @toggle="toggleSidebar"
      @close-mobile="closeMobileSidebar"
    />
    
    <div class="admin-main-wrapper">
      <AdminHeader @toggle-mobile-menu="toggleMobileSidebar" />
      
      <main class="admin-content">
        <router-view />
      </main>
      
      <AdminFooter />
    </div>

    <!-- Mobile overlay -->
    <div 
      v-if="isMobileSidebarOpen" 
      class="sidebar-overlay"
      @click="closeMobileSidebar"
    ></div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AdminSidenav from './AdminSidenav.vue';
import AdminHeader from './AdminHeader.vue';
import AdminFooter from './AdminFooter.vue';

const route = useRoute();
const isSidebarCollapsed = ref(false);
const isMobileSidebarOpen = ref(false);

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
};

const toggleMobileSidebar = () => {
  isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
};

const closeMobileSidebar = () => {
  isMobileSidebarOpen.value = false;
};

// Close mobile sidebar on route change
watch(() => route.fullPath, () => {
  if (window.innerWidth <= 768) {
    closeMobileSidebar();
  }
});
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f3f4f6;
  font-family: 'Poppins', sans-serif;
}

.admin-main-wrapper {
  flex: 1;
  margin-left: 260px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left 0.3s ease;
}

/* When sidebar is collapsed (Desktop) */
@media (min-width: 769px) {
  .admin-layout:has(.admin-sidenav.collapsed) .admin-main-wrapper {
    margin-left: 80px;
  }
}

.admin-content {
  flex: 1;
  padding: 2rem;
  max-width: 100%;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .admin-main-wrapper {
    margin-left: 0 !important; /* Always 0 on mobile */
  }
  
  .admin-content {
    padding: 1rem;
  }

  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 990; /* Just below sidebar (1000) */
    backdrop-filter: blur(2px);
  }
}
</style>
