<template>
  <footer class="admin-footer">
    <div class="footer-content">
      <p class="copyright">
        &copy; {{ currentYear }} Magazine RDC Admin Panel. Tous droits réservés.
      </p>
      <p class="version">Version 1.0.0</p>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue';

const currentYear = computed(() => new Date().getFullYear());
</script>

<style scoped>
.admin-footer {
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  padding: 1.5rem 2rem;
  margin-top: auto;
}

.footer-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.copyright,
.version {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.version {
  font-weight: 500;
  color: #9ca3af;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .admin-footer {
    padding: 1rem;
  }
  
  .footer-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>
