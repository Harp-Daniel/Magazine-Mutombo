<template>
  <div class="about-page">
    <div class="container py-5">
    

      <!-- Section principale avec images et contenu -->
      <div class="row align-items-center">
        
        <!-- Colonne gauche: Statistiques et Images -->
        <div class="col-lg-6 mb-4 mb-lg-0">
          <div class="images-section position-relative">
            
            <!-- Carte de statistiques -->
            <div class="stats-card">
              <div class="stats-number">10+</div>
              <div class="stats-label">Années d'Expérience</div>
            </div>

            <!-- Image principale (infras.jpg) -->
            <div class="main-image-container">
              <img src="/images/aime.jpg" alt="Infrastructure" class="main-image">
            </div>

            <!-- Image secondaire (mutom .jpg) -->
            <div class="secondary-image-container">
              <img src="/images/infras.jpg" alt="Développement" class="secondary-image">
            </div>

          </div>
        </div>

        <!-- Colonne droite: Texte et bouton -->
        <div class="col-lg-6">
          <div class="content-section">
            <h2 class="content-title">RDC : le Magazine « Infrastructure et Développement » porté sur les fonts baptismaux</h2>
            
            <p class="content-text">
             Le Réseau des Journalistes Spécialisés dans le domaine des Infrastructures et Développement a lancé officiellement son Magazine dénommé « Infrastructure et Développement » en format papier. Un rêve que caressait depuis longtemps Aimé Mutombo. Aujourd’hui, le journaliste chargé de questions d’infrastructures peut se frotter les mains et dire  » Mission Accomplie « .
            </p>

            <p class="content-text">
              Le Magazine a été présenté au cours d’une cérémonie organisée ce dimanche 16 février 2020 à Kinshasa, en présence de quelques membres du gouvernement, de députés nationaux, sénateurs, mandataires publics et représentants des gouverneurs de provinces.
            </p>
            
            <a href="#" class="cta-button">
              Dernières Nouvelles
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ms-2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
          </div>
        </div>

      </div>
    </div>

    <!-- Section Carte Interactive de la RDC -->
    <div class="map-section">
      <div class="container">
        <div class="map-header mb-4">
          <h2 class="map-title">Carte Satellite de la République Démocratique du Congo</h2>
          <div class="title-underline mx-auto"></div>
          <p class="map-subtitle">Localisation en temps réel activée</p>
        </div>

        <!-- Contrôles et statut -->
        <div class="map-controls mb-3">
          <button @click="centerOnUser" class="locate-btn" :disabled="isLocating">
            <svg v-if="!isLocating" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span v-if="isLocating" class="spinner"></span>
            {{ isLocating ? 'Localisation...' : 'Me localiser' }}
          </button>

          <div v-if="locationError" class="location-error">
            ⚠️ {{ locationError }}
          </div>

          <div v-if="userLocation && !locationError" class="location-success">
            ✅ Position détectée avec une précision de {{ Math.round(userLocation.accuracy) }}m
          </div>
        </div>

        <!-- Conteneur de la carte -->
        <div id="chartdiv" class="map-container"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix pour les icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

let map = null;
let userMarker = null;
let accuracyCircle = null;
let watchId = null;

const isLocating = ref(false);
const locationError = ref('');
const userLocation = ref(null);

// Icône personnalisée pour la position de l'utilisateur
const userIcon = L.icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMCIgZmlsbD0iIzFhNWFmNSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjMiLz48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSI0IiBmaWxsPSIjZmZmIi8+PC9zdmc+',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

onMounted(() => {
  // Créer la carte centrée sur la RDC
  map = L.map('chartdiv', {
    center: [-4.0383, 21.7587], // Centre de la RDC
    zoom: 6,
    maxZoom: 18,
    minZoom: 5,
    zoomControl: true
  });

  // OPTION 1: OpenStreetMap Standard (toujours fiable)
  const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  });

  // OPTION 2: Vue satellite Google (fonctionne sans clé API)
  const satelliteLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
    attribution: '&copy; Google',
    maxZoom: 20,
  });

  // OPTION 3: Vue hybride Google (satellite + labels)
  const hybridLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    attribution: '&copy; Google',
    maxZoom: 20,
  });

  // Ajouter la vue satellite par défaut
  hybridLayer.addTo(map);

  // Ajouter un contrôle de couches pour basculer entre les vues
  const baseMaps = {
    "🛰️ Vue Satellite": hybridLayer,
    "🌍 Vue Standard": osmLayer,
    "🗺️ Satellite Seul": satelliteLayer
  };

  L.control.layers(baseMaps).addTo(map);

  // Limites géographiques approximatives de la RDC
  const rdcBounds = [
    [-13.5, 12.2], // Sud-Ouest
    [5.4, 31.3]    // Nord-Est
  ];
  map.setMaxBounds(rdcBounds);

  // Démarrer la géolocalisation automatiquement
  startGeolocation();
});

onBeforeUnmount(() => {
  // Arrêter la surveillance de la position
  if (watchId) {
    navigator.geolocation.clearWatch(watchId);
  }
  // Nettoyer la carte
  if (map) {
    map.remove();
  }
});

// Fonction pour démarrer la géolocalisation
function startGeolocation() {
  if (!navigator.geolocation) {
    locationError.value = 'La géolocalisation n\'est pas supportée par votre navigateur.';
    return;
  }

  isLocating.value = true;
  locationError.value = '';

  // Options de géolocalisation
  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  // Surveiller la position en temps réel
  watchId = navigator.geolocation.watchPosition(
    onLocationSuccess,
    onLocationError,
    options
  );
}

// Succès de la géolocalisation
function onLocationSuccess(position) {
  isLocating.value = false;
  const { latitude, longitude, accuracy } = position.coords;
  
  userLocation.value = { latitude, longitude, accuracy };

  // Créer ou mettre à jour le marqueur de l'utilisateur
  if (userMarker) {
    userMarker.setLatLng([latitude, longitude]);
    accuracyCircle.setLatLng([latitude, longitude]);
    accuracyCircle.setRadius(accuracy);
  } else {
    // Créer le marqueur
    userMarker = L.marker([latitude, longitude], {
      icon: userIcon,
      title: 'Votre position'
    }).addTo(map);

    userMarker.bindPopup(`
      <div style="text-align: center;">
        <strong>📍 Votre Position</strong><br>
        <small>Précision: ${Math.round(accuracy)} mètres</small>
      </div>
    `);

    // Créer le cercle de précision
    accuracyCircle = L.circle([latitude, longitude], {
      radius: accuracy,
      color: '#1a5af5',
      fillColor: '#1a5af5',
      fillOpacity: 0.1,
      weight: 2
    }).addTo(map);

    // Centrer la carte sur la position de l'utilisateur
    map.setView([latitude, longitude], 12);
  }
}

// Erreur de géolocalisation
function onLocationError(error) {
  isLocating.value = false;
  
  switch (error.code) {
    case error.PERMISSION_DENIED:
      locationError.value = 'Permission refusée. Veuillez autoriser la géolocalisation.';
      break;
    case error.POSITION_UNAVAILABLE:
      locationError.value = 'Position non disponible.';
      break;
    case error.TIMEOUT:
      locationError.value = 'Délai d\'attente dépassé.';
      break;
    default:
      locationError.value = 'Erreur de géolocalisation.';
  }
  
  console.error('Erreur de géolocalisation:', error);
}

// Fonction pour recentrer sur la position de l'utilisateur
function centerOnUser() {
  if (userLocation.value) {
    map.setView([userLocation.value.latitude, userLocation.value.longitude], 12);
    if (userMarker) {
      userMarker.openPopup();
    }
  } else {
    startGeolocation();
  }
}

// Exposer la fonction pour le template
defineExpose({ centerOnUser });
</script>

<style scoped>
.about-page {
  background-color: #ffffff;
  font-family: 'Poppins', sans-serif;
  min-height: 100vh;
  padding-top: 2rem;
}

/* En-tête de page */
.page-header {
  text-align: center;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 1rem;
}

.title-underline {
  width: 80px;
  height: 4px;
  background-color: #1a5af5;
  margin: 0 auto;
}

/* Section des images */
.images-section {
  position: relative;
  height: 500px;
}

/* Carte de statistiques */
.stats-card {
  position: absolute;
  top: 10px;
  left: 0;
  background-color: #ffffff;
  padding: 2rem 1.7em;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 10;
  text-align: center;
}

.stats-number {
  font-size: 3rem;
  font-weight: 700;
  color: #1a5af5;
  line-height: 1;
  margin-bottom: 0.5rem;
}

.stats-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #666;
  max-width: 120px;
}

/* Image principale */
.main-image-container {
  position: absolute;
  bottom: -50px;
  left: 0;
  width: 40%;
  height: 350px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Image secondaire */
.secondary-image-container {
  position: absolute;
  top: -10px;
  right: 0;
  width: 65%;
  height: 380px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.secondary-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Section de contenu */
.content-section {
  padding-left: 2rem;
}

.content-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 1.5rem;
  line-height: 1.3;
}

.content-text {
  font-size: 1rem;
  color: #666;
  line-height: 1.8;
  margin-bottom: 1.5rem;
}

/* Bouton CTA */
.cta-button {
  display: inline-flex;
  align-items: center;
  padding: 12px 28px;
  background-color: transparent;
  color: #1a5af5;
  border: 2px solid #1a5af5;
  border-radius: 30px;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.cta-button:hover {
  background-color: #1a5af5;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.3);
}

/* Section Carte */
.map-section {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 4rem 0;
  margin-top: 5rem;
  position: relative;
}

.map-header {
  text-align: center;
  margin-bottom: 2rem;
}

.map-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 1rem;
}

.map-subtitle {
  font-size: 1rem;
  color: #666;
  margin-top: 0.5rem;
}

.map-container {
  width: 100%;
  height: 600px;
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.8);
  background: #ffffff;
  position: relative;
  z-index: 1;
}

/* Contrôles de la carte */
.map-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.locate-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 12px 24px;
  background-color: #1a5af5;
  color: white;
  border: none;
  border-radius: 30px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(26, 90, 245, 0.3);
}

.locate-btn:hover:not(:disabled) {
  background-color: #0d47a1;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.4);
}

.locate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.locate-btn svg {
  vertical-align: middle;
}

/* Spinner de chargement */
.spinner {
  width: 18px;
  height: 18px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Messages de statut */
.location-error,
.location-success {
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 500;
  text-align: center;
  max-width: 500px;
}

.location-error {
  background-color: #fee;
  color: #c33;
  border: 1px solid #fcc;
}

.location-success {
  background-color: #efe;
  color: #2a7d2a;
  border: 1px solid #cfc;
}

/* Style pour les popups Leaflet */
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

:deep(.leaflet-popup-content) {
  margin: 12px;
  font-family: 'Poppins', sans-serif;
}

/* ===== TV & LARGE SCREENS RESPONSIVE ===== */

/* 4K TV (3840px+) */
@media (min-width: 3840px) {
  .about-page {
    padding-top: 4rem;
  }
  
  .container {
    max-width: 3400px;
    padding: 0 4rem;
  }
  
  .page-title {
    font-size: 4.5rem;
    margin-bottom: 1.5rem;
  }
  
  .title-underline {
    width: 140px;
    height: 6px;
  }
  
  .images-section {
    height: 900px;
  }
  
  .stats-card {
    padding: 3.5rem 3rem;
    border-radius: 20px;
  }
  
  .stats-number {
    font-size: 5rem;
  }
  
  .stats-label {
    font-size: 1.4rem;
    max-width: 200px;
  }
  
  .main-image-container {
    height: 650px;
    border-radius: 20px;
  }
  
  .secondary-image-container {
    height: 700px;
    border-radius: 20px;
  }
  
  .content-section {
    padding-left: 4rem;
  }
  
  .content-title {
    font-size: 3.5rem;
    margin-bottom: 2.5rem;
  }
  
  .content-text {
    font-size: 1.6rem;
    line-height: 2;
    margin-bottom: 2.5rem;
  }
  
  .cta-button {
    padding: 20px 50px;
    font-size: 1.4rem;
    border-radius: 40px;
    border-width: 3px;
  }
  
  .cta-button svg {
    width: 28px;
    height: 28px;
  }
  
  .map-section {
    padding: 6rem 0;
    margin-top: 8rem;
  }
  
  .map-title {
    font-size: 3.5rem;
    margin-bottom: 1.5rem;
  }
  
  .map-subtitle {
    font-size: 1.5rem;
  }
  
  .map-container {
    height: 1000px;
  }
  
  .locate-btn {
    padding: 18px 40px;
    font-size: 1.4rem;
    border-radius: 40px;
  }
  
  .locate-btn svg {
    width: 28px;
    height: 28px;
  }
  
  .location-error,
  .location-success {
    padding: 18px 30px;
    font-size: 1.3rem;
    max-width: 700px;
    border-radius: 12px;
  }
}

/* 2K/QHD TV (2560px - 3839px) */
@media (min-width: 2560px) and (max-width: 3839px) {
  .about-page {
    padding-top: 3rem;
  }
  
  .container {
    max-width: 2300px;
    padding: 0 3rem;
  }
  
  .page-title {
    font-size: 3.5rem;
    margin-bottom: 1.25rem;
  }
  
  .title-underline {
    width: 110px;
    height: 5px;
  }
  
  .images-section {
    height: 700px;
  }
  
  .stats-card {
    padding: 2.75rem 2.5rem;
    border-radius: 16px;
  }
  
  .stats-number {
    font-size: 4rem;
  }
  
  .stats-label {
    font-size: 1.2rem;
    max-width: 170px;
  }
  
  .main-image-container {
    height: 500px;
    border-radius: 16px;
  }
  
  .secondary-image-container {
    height: 550px;
    border-radius: 16px;
  }
  
  .content-section {
    padding-left: 3rem;
  }
  
  .content-title {
    font-size: 2.75rem;
    margin-bottom: 2rem;
  }
  
  .content-text {
    font-size: 1.35rem;
    line-height: 1.9;
    margin-bottom: 2rem;
  }
  
  .cta-button {
    padding: 16px 40px;
    font-size: 1.2rem;
    border-radius: 35px;
  }
  
  .cta-button svg {
    width: 24px;
    height: 24px;
  }
  
  .map-section {
    padding: 5rem 0;
    margin-top: 6rem;
  }
  
  .map-title {
    font-size: 2.75rem;
    margin-bottom: 1.25rem;
  }
  
  .map-subtitle {
    font-size: 1.25rem;
  }
  
  .map-container {
    height: 800px;
  }
  
  .locate-btn {
    padding: 15px 32px;
    font-size: 1.2rem;
    border-radius: 35px;
  }
  
  .locate-btn svg {
    width: 24px;
    height: 24px;
  }
  
  .location-error,
  .location-success {
    padding: 15px 25px;
    font-size: 1.15rem;
    max-width: 600px;
  }
}

/* Full HD/1080p TV (1920px - 2559px) */
@media (min-width: 1920px) and (max-width: 2559px) {
  .container {
    max-width: 1700px;
    padding: 0 2.5rem;
  }
  
  .page-title {
    font-size: 2.75rem;
  }
  
  .title-underline {
    width: 100px;
  }
  
  .images-section {
    height: 580px;
  }
  
  .stats-card {
    padding: 2.25rem 2rem;
  }
  
  .stats-number {
    font-size: 3.5rem;
  }
  
  .stats-label {
    font-size: 1.05rem;
    max-width: 150px;
  }
  
  .main-image-container {
    height: 420px;
  }
  
  .secondary-image-container {
    height: 450px;
  }
  
  .content-title {
    font-size: 2.25rem;
  }
  
  .content-text {
    font-size: 1.15rem;
  }
  
  .cta-button {
    padding: 14px 32px;
    font-size: 1.05rem;
  }
  
  .map-section {
    padding: 4.5rem 0;
  }
  
  .map-title {
    font-size: 2.25rem;
  }
  
  .map-subtitle {
    font-size: 1.1rem;
  }
  
  .map-container {
    height: 700px;
  }
  
  .locate-btn {
    padding: 14px 28px;
    font-size: 1.1rem;
  }
  
  .location-error,
  .location-success {
    font-size: 1rem;
  }
}

/* Standard Desktop (up to 1919px) */
@media (max-width: 1919px) and (min-width: 993px) {
  .images-section {
    height: 500px;
  }
}

/* Tablet and Medium Screens */
@media (max-width: 992px) {
  .content-section {
    padding-left: 0;
    margin-top: 3rem;
  }

  .page-title {
    font-size: 2rem;
  }

  .content-title {
    font-size: 1.6rem;
  }
}

@media (max-width: 768px) {
  .images-section {
    height: 400px;
  }

  .stats-card {
    padding: 1.5rem 2rem;
  }

  .stats-number {
    font-size: 2.5rem;
  }

  .main-image-container {
    height: 280px;
  }

  .secondary-image-container {
    height: 240px;
    top: 80px;
  }

  .page-title {
    font-size: 1.8rem;
  }

  .content-title {
    font-size: 1.4rem;
  }

  .content-text {
    font-size: 0.95rem;
  }
  
  .map-container {
    height: 400px;
  }

  .map-title {
    font-size: 1.6rem;
  }

  .map-subtitle {
    font-size: 0.9rem;
  }

  .locate-btn {
    padding: 10px 20px;
    font-size: 0.95rem;
  }
}

@media (max-width: 576px) {
  .images-section {
    height: 350px;
  }

  .stats-card {
    padding: 1rem 1.5rem;
  }

  .stats-number {
    font-size: 2rem;
  }

  .stats-label {
    font-size: 0.8rem;
  }

  .main-image-container {
    height: 220px;
    width: 65%;
  }

  .secondary-image-container {
    height: 200px;
    width: 55%;
    top: 60px;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .content-title {
    font-size: 1.2rem;
  }

  .cta-button {
    padding: 10px 20px;
    font-size: 0.9rem;
  }
  
  .map-container {
    height: 350px;
  }

  .map-title {
    font-size: 1.3rem;
  }

  .map-subtitle {
    font-size: 0.85rem;
  }

  .map-section {
    padding: 3rem 0;
  }

  .locate-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }

  .location-error,
  .location-success {
    font-size: 0.85rem;
    padding: 10px 16px;
  }
}
</style>
