<template>
  <div class="public-layout">
    <Navbar />
    <main class="main-content">
      <router-view />
    </main>
    <Footer />
    <CookieConsent />
  </div>
</template>

<script setup>
import Navbar from './Navbar.vue'
import Footer from './Footer.vue'
import CookieConsent from '../components/CookieConsent.vue'
</script>

<style scoped>
.public-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: 'Poppins', sans-serif;
  background-color: #f8f9fa;
  color: #333;
  padding-top: 90px; /* Compensate for fixed navbar (height is 70px) */
  margin: 0px;
  padding-bottom: 0;
}

.main-content {
  flex: 1;
  padding: 0.5rem 0;
  max-width: 100%;
  margin: 0 auto;
  width: 100%;
  padding-left: 2rem;
  padding-right: 2rem; /* Align with Navbar button edge */
}
</style>

<style>
/* Global styles to eliminate space below footer and custom scrollbar */
html, body {
  margin: 0 !important;
  padding: 0 !important;
  height: 100%;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: #1a5af5 #f1f1f1;
}

/* Custom Scrollbar for Webkit (Chrome, Safari, Edge) */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #1a5af5;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #0d47d1;
}

body {
  min-height: 100vh;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
}
</style>
