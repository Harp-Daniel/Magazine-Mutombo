<template>
  <div class="audio-player">
    <audio ref="audioRef" :src="src" @timeupdate="updateProgress" @ended="resetPlayer"></audio>
    
    <div class="player-controls">
      <button class="play-btn" @click="togglePlay" :class="{ playing: isPlaying }">
        <Play v-if="!isPlaying" :size="24" fill="currentColor" />
        <Pause v-else :size="24" fill="currentColor" />
      </button>
      
      <div class="waveform-container" @click="seek">
        <div class="waveform-bars">
          <div 
            v-for="i in 30" 
            :key="i" 
            class="bar" 
            :class="{ active: (i / 30) * 100 <= progress }"
            :style="{ height: getRandomHeight(i) + '%', animationDelay: (i * 0.05) + 's' }"
          ></div>
        </div>
        <div class="progress-overlay" :style="{ width: progress + '%' }"></div>
      </div>
      
      <div class="time-display">
        {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { Play, Pause } from 'lucide-vue-next';

const props = defineProps({
  src: {
    type: String,
    required: true
  }
});

const audioRef = ref(null);
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const progress = ref(0);

// Generate deterministic random heights for bars
const getRandomHeight = (index) => {
  return 30 + Math.abs(Math.sin(index) * 70);
};

const togglePlay = () => {
  if (isPlaying.value) {
    audioRef.value.pause();
  } else {
    audioRef.value.play();
  }
  isPlaying.value = !isPlaying.value;
};

const updateProgress = () => {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime;
    duration.value = audioRef.value.duration || 0;
    progress.value = (currentTime.value / duration.value) * 100;
  }
};

const seek = (event) => {
  const container = event.currentTarget;
  const clickX = event.offsetX;
  const width = container.clientWidth;
  const percentage = clickX / width;
  
  if (audioRef.value && duration.value) {
    audioRef.value.currentTime = percentage * duration.value;
  }
};

const resetPlayer = () => {
  isPlaying.value = false;
  currentTime.value = 0;
  progress.value = 0;
};

const formatTime = (seconds) => {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

onMounted(() => {
  if (audioRef.value) {
    audioRef.value.addEventListener('loadedmetadata', () => {
      duration.value = audioRef.value.duration;
    });
  }
});
</script>

<style scoped>
.audio-player {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  width: 100%;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.play-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  flex-shrink: 0;
}

.play-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.play-btn:active {
  transform: scale(0.95);
}

.waveform-container {
  flex: 1;
  height: 48px;
  background: #f3f4f6;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0 0.5rem;
}

.waveform-bars {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  gap: 3px;
}

.bar {
  width: 4px;
  background: #d1d5db;
  border-radius: 2px;
  transition: height 0.2s, background-color 0.2s;
}

.bar.active {
  background: #f59e0b;
}

.playing .bar {
  animation: pulse 1s infinite ease-in-out;
}

@keyframes pulse {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.8); }
}

.time-display {
  font-family: monospace;
  color: #6b7280;
  font-size: 0.875rem;
  min-width: 80px;
  text-align: right;
}
</style>
