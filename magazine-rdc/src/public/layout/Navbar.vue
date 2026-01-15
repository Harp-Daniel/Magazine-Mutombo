<template>
  <div class="navbar-wrapper">
    <!-- Logo indépendant et agrandi au coin -->
    <div class="logo-overlay-container">
      <router-link to="/" class="logo-link">
        <img src="/images/logo.png" alt="Magazine Logo" class="overlay-logo">
      </router-link>
    </div>

    <!-- Navbar Fixed Container -->
    <nav class="top-navbar border-bottom fixed-top">
      <div class="container-fluid layout-wrapper d-flex justify-content-between align-items-center py-1">
        <!-- Espace vide pour le logo (occupé par le logo overlay) -->
        <div class="logo-placeholder"></div>
        
        <!-- Desktop Menu & Subscribe Button -->
        <div class="d-flex align-items-center gap-5">
          <ul class="nav-links list-unstyled m-0 d-none d-lg-flex" style="gap: 3rem;">
            <li><router-link to="/" class="nav-link-item" active-class="ignore-active">Accueil</router-link></li>
            <li><router-link to="/articles" class="nav-link-item">Articles</router-link></li>
            <li><router-link to="/projets" class="nav-link-item">Projets</router-link></li>
            <li><router-link to="/interviews" class="nav-link-item">Interviews</router-link></li>
            <li><router-link to="/a-propos" class="nav-link-item">À Propos</router-link></li>
            <li><router-link to="/equipe" class="nav-link-item">Équipe</router-link></li>
            <li><router-link to="/contact" class="nav-link-item">Contact</router-link></li>
          </ul>
          
          <!-- Espace entre les liens et le bouton -->
          <div class="spacer d-none d-lg-block" style="width: 20px;"></div>
          
          <!-- Subscribe Button avec marge pour correspondre à l'espace du logo -->
          <button @click="openSubscribeModal" class="subscribe-btn d-none d-lg-flex" style="margin-right: -20px;">
            <Mail :s25e="18" class="me-2" />
            Abonnez
          </button>
        </div>

        <!-- Mobile Menu Toggle -->
        <button @click="toggleMenu" class="btn btn-link d-lg-none text-dark p-0" type="button">
          <Menu :size="24" />
        </button>
      </div>
    </nav>

    <!-- Mobile Menu Overlay -->
    <Transition name="fade">
      <div v-if="isMenuOpen" class="mobile-menu-overlay" @click="closeMenu"></div>
    </Transition>

    <!-- Mobile Menu Panel -->
    <Transition name="slide">
      <div v-if="isMenuOpen" class="mobile-menu-panel">
        <div class="mobile-menu-header">
          <h5 class="menu-title">Menu</h5>
          <button @click="closeMenu" class="close-btn">
            <X :size="24" />
          </button>
        </div>
        <ul class="mobile-nav-links">
          <li><router-link to="/" class="mobile-nav-item" @click="closeMenu">Accueil</router-link></li>
          <li><router-link to="/articles" class="mobile-nav-item" @click="closeMenu">Articles</router-link></li>
          <li><router-link to="/projets" class="mobile-nav-item" @click="closeMenu">Projets</router-link></li>
          <li><router-link to="/interviews" class="mobile-nav-item" @click="closeMenu">Interviews</router-link></li>
          <li><router-link to="/a-propos" class="mobile-nav-item" @click="closeMenu">À Propos</router-link></li>
          <li><router-link to="/equipe" class="mobile-nav-item" @click="closeMenu">Équipe</router-link></li>
          <li><router-link to="/contact" class="mobile-nav-item" @click="closeMenu">Contact</router-link></li>
        </ul>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Menu, X, Mail } from 'lucide-vue-next';

const isMenuOpen = ref(false);

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
};

const closeMenu = () => {
  isMenuOpen.value = false;
};

const openSubscribeModal = () => {
  // TODO: Implement subscribe modal logic
  alert('Fonctionnalité d\'abonnement à implémenter');
};
</script>

<style scoped>
.navbar-wrapper {
  position: relative;
}

/* Logo overlay - Positionné au-dessus de la navbar */
.logo-overlay-container {
  position: fixed;
  top: 10px; /* Ajustez selon vos besoins */
  left: 33px;
  z-index: 1100; /* Au44essus de tout */
  pointer-events: auto;
  transition: all 0.3s ease;
}

.logo-link {
  display: block;
  text-decoration: none;
}

.overlay-logo {
  height: 120px; /* Logo agrandi */
  width: 120px;
  object-fit: contain;
  object-position: center;
  transition: all 0.3s ease;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  /* Suppression du fond */
  background-color: transparent !important;
  /* Suppression du padding et du box-shadow */
  padding: 0 !important;
  box-shadow: none !important;
  /* Suppression du border-radius */
  border-radius: 0;
  /* Assurez-vous que l'image est bien affichée sans arrière-plan */
  mix-blend-mode: normal;
}

.overlay-logo:hover {
  transform: scale(1.05);
  /* Suppression de l'ombre au survol */
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15));
  /* Pas de fond au survol non plus */
  background-color: transparent !important;
}

/* Navbar principale avec fond transparent */
.top-navbar {
  background-color: rgba(255, 255, 255, 0.692) !important;
  backdrop-filter: blur(1px);
  -webkit-backdrop-filter: blur(1px);
  height: 70px; /* Hauteur augmentée pour accommoder le logo au-dessus */
  z-index: 1030;
  font-family: 'Poppins', sans-serif;
  transition: all 0.3s ease;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

/* Espace réservé pour le logo dans la navbar */
.logo-placeholder {
  width: 170px;
  height: 1px;
  visibility: hidden;
}

/* Layout Wrapper - Responsive padding */
.layout-wrapper {
  padding-left: 1.5rem !important;
  padding-right: 0 !important;
  height: 70px;
}

@media (max-width: 768px) {
  .layout-wrapper {
    padding-left: 1rem !important;
    padding-right: 0 !important;
  }
}

@media (max-width: 480px) {
  .layout-wrapper {
    padding: 0 0.75rem !important;
  }
}

/* Navigation links avec espacement */
.nav-links {
  gap: 3rem;
  margin-right: 20px;
}

.nav-link-item {
  position: relative;
  text-decoration: none;
  color: #333;
  font-size: 0.95rem;
  font-weight: 500;
  padding: 0.5rem 0;
  transition: color 0.3s ease;
}

.nav-link-item::after {
  content: '';
  position: absolute;
  width: 0;
  height: 2px;
  bottom: 0;
  left: 0;
  background-color: #1a5af5;
  transition: width 0.3s ease;
}

.nav-link-item:hover {
  color: #1a5af5;
}

.nav-link-item:hover::after {
  width: 100%;
}

.nav-link-item.router-link-active,
.nav-link-item.router-link-exact-active {
  color: #1a5af5;
}

.nav-link-item.router-link-active::after,
.nav-link-item.router-link-exact-active::after {
  width: 100%;
}

/* Subscribe Button avec espacement */
.subscribe-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem 1.4rem;
  background: linear-gradient(135deg, #1a5af5 0%, #0d47d1 100%);
  color: white;
  border: none;
  border-radius: 25px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(26, 90, 245, 0.25);
  white-space: nowrap;
  /* Marge augmentée pour corres3ondr l'espace du logo */
  margin-left: 60px;
 
}

.subscribe-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.35);
  background: linear-gradient(135deg, #0d47d1 0%, #1a5af5 100%);
}

.subscribe-btn:active {
  transform: translateY(0);
  box-shadow: 0 1px 4px rgba(26, 90, 245, 0.2);
}

/* Mobile Menu Overlay */
.mobile-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1040;
}

/* Mobile Menu Panel */
.mobile-menu-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  max-width: 100%;
  background-color: #fff;
  z-index: 1050;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
  padding-top: 70px;
}

.mobile-menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
}

.menu-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  color: #000;
  display: flex;
  align-items: center;
}

.mobile-nav-links {
  list-style: none;
  padding: 1rem;
  margin: 0;
}

.mobile-nav-item {
  display: block;
  padding: 1rem;
  color: #000;
  text-decoration: none;
  font-weight: 500;
  font-size: 1.1rem;
  border-bottom: 1px solid #eee;
  transition: color 0.3s, background-color 0.3s;
}

.mobile-nav-item:hover,
.mobile-nav-item.router-link-active {
  color: #1a5af5;
  background-color: #f8f9fa;
}

/* Transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.slide-enter-active, .slide-leave-active {
  transition: transform 0.3s;
}

.slide-enter-from, .slide-leave-to {
  transform: translateX(100%);
}

/* Responsive design pour le logo overlay */
@media (max-width: 992px) {
  .logo-overlay-container {
    top: 5px;
    left: 5px;
  }
  
  .overlay-logo {
    height: 90px;
    width: 90px;
    /* Pas de padding */
    padding: 0 !important;
  }
  
  .logo-placeholder {
    width: 100px;
  }
  
  .top-navbar {
    height: 60px;
  }
  
  .layout-wrapper {
    height: 60px;
  }
  
  .mobile-menu-panel {
    padding-top: 60px;
  }
  
  .subscribe-btn {
    margin-left: 20px; /* Réduction sur tablette */
  }
}

@media (max-width: 768px) {
  .overlay-logo {
    height: 80px;
    width: 80px;
    /* Pas de padding */
    padding: 0 !important;
  }
  
  .logo-placeholder {
    width: 90px;
  }
  
  .top-navbar {
    height: 55px;
  }
  
  .layout-wrapper {
    height: 55px;
  }
  
  .subscribe-btn {
    margin-left: 15px; /* Réduction sur mobile */
  }
}

@media (max-width: 480px) {
  .logo-overlay-container {
    top: 3px;
    left: 3px;
  }
  
  .overlay-logo {
    height: 70px;
    width: 70px;
    /* Pas de padding */
    padding: 0 !important;
  }
  
  .logo-placeholder {
    width: 80px;
  }
  
  .top-navbar {
    height: 50px;
  }
  
  .layout-wrapper {
    height: 50px;
  }
  
  .mobile-menu-panel {
    padding-top: 50px;
  }
}
</style>