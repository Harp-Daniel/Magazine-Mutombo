<template>
  <div class="admin-compose-newsletter">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <div>
          <h2 class="page-title">Composer une Newsletter</h2>
          <p class="page-subtitle">Rédigez et envoyez votre contenu à vos abonnés</p>
        </div>
      </div>
      <div class="header-actions">
        <button type="button" class="btn-secondary" @click="sendTestEmail" :disabled="!canSend || sendingTest">
            <Mail v-if="!sendingTest" :size="20" />
            <div v-else class="spinner-sm"></div>
            <span>{{ sendingTest ? 'Envoi...' : 'Envoyer un test' }}</span>
        </button>
        <button type="button" class="btn-primary" @click="sendNewsletter" :disabled="!canSend || sending">
          <Send :size="20" v-if="!sending" />
          <div v-else class="spinner-sm"></div>
          <span>{{ sending ? 'Envoi en cours...' : 'Envoyer la newsletter' }}</span>
        </button>
      </div>
    </div>

    <!-- SMTP Status Banner -->
    <div v-if="!smtpStatus.configured && !loadingSmtp" class="smtp-alert">
      <AlertCircle :size="20" />
      <span>{{ smtpStatus.message || 'Le serveur d\'envoi n\'est pas configuré. Veuillez vérifier vos paramètres SMTP.' }}</span>
    </div>

    <div class="form-container">
      <div class="form-main">
        <!-- Configuration Section -->
        <div class="form-section">
          <h3>Configuration de l'envoi</h3>
          
          <div class="form-group">
            <label>Sujet de l'email *</label>
            <input 
              v-model="emailData.subject" 
              type="text" 
              class="form-control title-input" 
              placeholder="Ex: Les actualités de la semaine sur Magazine RDC"
              required
            >
          </div>

          <div class="form-group">
            <label>Templates rapides</label>
            <div class="template-selector">
              <button
                v-for="template in templates"
                :key="template.id"
                :class="['template-btn', { active: selectedTemplate === template.id }]"
                @click="selectTemplate(template.id)"
              >
                <component :is="template.icon" :size="18" />
                {{ template.name }}
              </button>
            </div>
          </div>
        </div>

        <!-- Editor Section -->
        <div class="form-section editor-section">
          <div class="section-header">
            <h3>Contenu de la newsletter *</h3>
            <div class="editor-toolbar">
              <button type="button" @click="insertTag('b')" title="Gras"><Bold :size="18" /></button>
              <button type="button" @click="insertTag('i')" title="Italique"><Italic :size="18" /></button>
              <button type="button" @click="insertLink" title="Lien"><Link :size="18" /></button>
              <button type="button" @click="insertList" title="Liste"><List :size="18" /></button>
            </div>
          </div>
          
          <textarea
            ref="contentEditor"
            v-model="emailData.content"
            class="form-control newsletter-textarea"
            placeholder="Rédigez votre message ici... Utilisez {{name}} pour le nom du destinataire."
            rows="15"
            required
          ></textarea>
        </div>

        <!-- Preview Section -->
        <div class="form-section preview-section">
            <div class="section-header">
                <h3>Aperçu du rendu</h3>
                <span class="preview-hint">Ceci est un aperçu approximatif de l'email final</span>
            </div>
            <div class="preview-container">
                <div class="preview-frame" v-html="previewHtml"></div>
            </div>
        </div>
      </div>

      <div class="form-sidebar">
        <!-- Recipients Panel -->
        <div class="form-panel recipients-panel">
          <h3>Destinataires</h3>
          <div class="recipient-type">
            <label :class="{ active: recipientType === 'all' }">
              <input type="radio" v-model="recipientType" value="all">
              <div class="type-content">
                <Users :size="20" />
                <div>
                  <strong>Tous les abonnés</strong>
                  <span>{{ activeSubscribersCount }} actifs</span>
                </div>
              </div>
            </label>
            
            <label :class="{ active: recipientType === 'selected' }">
              <input type="radio" v-model="recipientType" value="selected">
              <div class="type-content">
                <UserCheck :size="20" />
                <div>
                  <strong>Sélection spécifique</strong>
                  <span>{{ selectedCount }} sélectionnés</span>
                </div>
              </div>
            </label>
          </div>
          
          <div v-if="recipientType === 'selected' && selectedCount === 0" class="warning-box">
             <AlertCircle :size="16" />
             <span>Aucun abonné sélectionné dans la liste.</span>
          </div>
        </div>

        <!-- Info Panel -->
        <div class="form-panel help-panel">
          <h3>Conseils d'envoi</h3>
          <ul>
            <li>Utilisez un sujet clair et accrocheur.</li>
            <li>Personnalisez l'email avec <code>{&#123;name&#125;}</code>.</li>
            <li>Testez toujours votre email avant l'envoi groupé.</li>
            <li>Respectez les horaires d'envoi optimaux.</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Global Send Status -->
    <Teleport to="body">
        <div v-if="sendResult" class="modal-overlay" @click="sendResult = null">
            <div class="modal-content" :class="{ 'success-result': sendResult.success, 'error-result': !sendResult.success }" @click.stop>
                <div class="modal-body text-center">
                    <CheckCircle v-if="sendResult.success" :size="64" class="result-icon success" />
                    <AlertCircle v-else :size="64" class="result-icon error" />
                    <h2>{{ sendResult.title }}</h2>
                    <p>{{ sendResult.message }}</p>
                    <div v-if="sendResult.stats" class="stats-summary">
                        <div class="stat-item">
                            <span class="stat-label">Réussis</span>
                            <span class="stat-value">{{ sendResult.stats.success }}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Échecs</span>
                            <span class="stat-value">{{ sendResult.stats.failed }}</span>
                        </div>
                    </div>
                    <button class="btn-primary bulk-close-btn" @click="sendResult = null">Fermer</button>
                </div>
            </div>
        </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  ArrowLeft, Send, Mail, Users, UserCheck, AlertCircle, CheckCircle, 
  Bold, Italic, Link, List, Eye, Type, FileText, Megaphone, Newspaper, PartyPopper 
} from 'lucide-vue-next';
import { useSubscriberStore } from '../../store/subscribers';
import { newsletterService, emailTemplates } from '../../services/newsletterService';

const router = useRouter();
const route = useRoute();
const subscriberStore = useSubscriberStore();

const contentEditor = ref(null);
const smtpStatus = ref({ configured: false, message: 'Vérification...' });
const loadingSmtp = ref(true);
const recipientType = ref('all');
const selectedTemplate = ref(null);
const sending = ref(false);
const sendingTest = ref(false);
const sendResult = ref(null);

const emailData = ref({
  subject: '',
  content: ''
});

const templates = [
  { id: 'announcement', name: 'Annonce', icon: Megaphone },
  { id: 'article', name: 'Nouvel article', icon: Newspaper },
  { id: 'event', name: 'Événement', icon: PartyPopper }
];

const activeSubscribersCount = computed(() => {
  return subscriberStore.subscribers.filter(s => s.active).length;
});

const selectedCount = computed(() => {
  // Optionnel: On pourrait passer les IDs via le router state/query
  return 0; // À ajuster si on gère la sélection persistante
});

const recipients = computed(() => {
  if (recipientType.value === 'all') {
    return subscriberStore.subscribers.filter(s => s.active);
  }
  return []; // À implémenter si besoin de passer la sélection
});

const canSend = computed(() => {
  return (
    smtpStatus.value.configured &&
    emailData.value.subject.trim() !== '' &&
    emailData.value.content.trim() !== ''
  );
});

const previewHtml = computed(() => {
  const content = emailData.value.content
    .replace(/\n/g, '<br>')
    .replace(/{{name}}/g, '<span style="color: #6366f1; font-weight: bold;">[Nom de l\'abonné]</span>');
  return emailTemplates.getBaseTemplate(content, '[Nom de l\'abonné]');
});

onMounted(async () => {
  if (subscriberStore.subscribers.length === 0) {
    await subscriberStore.fetchSubscribers();
  }
  
  try {
    loadingSmtp.value = true;
    const status = await newsletterService.checkSmtpStatus();
    smtpStatus.value = status;
  } catch (error) {
    smtpStatus.value = { configured: false, message: 'Serveur indisponible' };
  } finally {
    loadingSmtp.value = false;
  }
});

const goBack = () => {
  router.push('/admin/subscribers');
};

const selectTemplate = (templateId) => {
  selectedTemplate.value = templateId;
  const t = templates.find(item => item.id === templateId);
  
  switch (templateId) {
    case 'announcement':
      emailData.value.subject = 'Annonce importante - Magazine RDC';
      emailData.value.content = `Bonjour {{name}},\n\nNous avons une annonce importante à vous partager !\n\n[Votre message ici]\n\nMerci de votre fidélité et à très bientôt sur Magazine RDC !`;
      break;
    case 'article':
      emailData.value.subject = 'Nouvel article publié - Magazine RDC';
      emailData.value.content = `Bonjour {{name}},\n\nNous avons le plaisir de vous informer de la publication d'un nouvel article.\n\n<b>Titre :</b> [Titre]\n\n<b>Résumé :</b>\n[Résumé]\n\nCliquez sur le lien ci-dessous pour lire la suite.`;
      break;
    case 'event':
      emailData.value.subject = 'Événement à venir - Magazine RDC';
      emailData.value.content = `Bonjour {{name}},\n\nNe manquez pas notre prochain événement !\n\n<b>Date :</b> [Date]\n<b>Lieu :</b> [Lieu]\n\nNous espérons vous y voir nombreux !`;
      break;
  }
};

const insertTag = (tag) => {
  const textarea = contentEditor.value;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = emailData.value.content;
  const selectedText = text.substring(start, end);
  const newText = text.substring(0, start) + `<${tag}>${selectedText}</${tag}>` + text.substring(end);
  emailData.value.content = newText;
};

const insertLink = () => {
  const url = prompt('URL du lien:');
  if (url) {
    const textarea = contentEditor.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = emailData.value.content;
    const selectedText = text.substring(start, end) || 'Cliquez ici';
    const newText = text.substring(0, start) + `<a href="${url}" style="color: #6366f1;">${selectedText}</a>` + text.substring(end);
    emailData.value.content = newText;
  }
};

const insertList = () => {
  const list = '\n• Élément 1\n• Élément 2\n• Élément 3';
  emailData.value.content += list;
};

const sendTestEmail = async () => {
  const testEmail = prompt('Email de destination pour le test:');
  if (!testEmail) return;

  sendingTest.value = true;
  try {
    const htmlContent = emailTemplates.getBaseTemplate(emailData.value.content.replace(/\n/g, '<br>'), 'Utilisateur Test');
    await newsletterService.sendTestEmail(testEmail, emailData.value.subject, htmlContent);
    alert('Email de test envoyé avec succès !');
  } catch (error) {
    alert('Erreur: ' + error.message);
  } finally {
    sendingTest.value = false;
  }
};

const sendNewsletter = async () => {
  const targetCount = recipients.value.length;
  if (targetCount === 0) {
    alert('Aucun destinataire actif trouvé.');
    return;
  }

  if (!confirm(`Envoyer cette newsletter à ${targetCount} abonnés ?`)) return;

  sending.value = true;
  try {
    const htmlContent = emailTemplates.getBaseTemplate(emailData.value.content.replace(/\n/g, '<br>'));
    const result = await newsletterService.sendToBulk(recipients.value, emailData.value.subject, htmlContent, emailData.value.content);
    
    sendResult.value = {
      success: result.success || result.results.success > 0,
      title: result.success ? 'Succès !' : 'Envoi partiel',
      message: `${result.results.success} envoyés.`,
      stats: result.results
    };
  } catch (error) {
    sendResult.value = { success: false, title: 'Erreur', message: error.message };
  } finally {
    sending.value = false;
  }
};
</script>

<style scoped>
.admin-compose-newsletter { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 1.5rem 3rem; }

.page-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin: 1.5rem 0 2rem;
  background: white;
  padding: 1.25rem 2rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.header-left { display: flex; align-items: center; gap: 1.5rem; }
.header-actions { display: flex; gap: 0.75rem; }

.page-title { font-size: 1.5rem; font-weight: 700; color: #111827; margin: 0; }
.page-subtitle { font-size: 0.875rem; color: #6b7280; margin-top: 2px; }

.btn-back { 
  background: #f3f4f6; border: none; border-radius: 50%; width: 40px; height: 40px; 
  display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.2s;
}
.btn-back:hover { background: #e5e7eb; }

.btn-primary { 
  background: #6366f1; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; 
  display: flex; align-items: center; gap: 0.625rem; font-weight: 600; cursor: pointer;
}
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-secondary { 
  background: #fff; color: #374151; border: 1px solid #d1d5db; padding: 0.75rem 1.5rem; border-radius: 8px; 
  display: flex; align-items: center; gap: 0.625rem; font-weight: 600; cursor: pointer;
}

.smtp-alert { 
  background: #fff1f2; border: 1px solid #fda4af; color: #9f1239; padding: 1rem 1.5rem; 
  border-radius: 10px; margin-bottom: 2rem; display: flex; align-items: center; gap: 0.75rem; font-weight: 500;
}

.form-container { display: flex; }
.form-main { flex: 1; display: flex; flex-direction: column; gap: 2rem; }
.form-sidebar { width: 350px; margin-left: 2rem; }

.form-section { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.form-section h3 { font-size: 1.125rem; font-weight: 600; color: #111827; margin: 0 0 1.5rem; }

.form-group { margin-bottom: 1.5rem; }
.form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: #374151; }

.title-input { font-size: 1.125rem; font-weight: 600; padding: 1rem; }
.form-control { 
  width: 100%; border: 1px solid #d1d5db; border-radius: 8px; font-size: 1rem; transition: border-color 0.2s; padding: 0.75rem 1rem;
}
.form-control:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1); }

.template-selector { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.template-btn { 
  display: flex; align-items: center; gap: 0.5rem; padding: 0.625rem 1rem; background: #f9fafb; 
  border: 1px solid #e5e7eb; border-radius: 8px; cursor: pointer; font-size: 0.875rem; font-weight: 500; transition: all 0.2s;
}
.template-btn:hover { border-color: #6366f1; color: #6366f1; }
.template-btn.active { background: #eef2ff; border-color: #6366f1; color: #4338ca; }

.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
.section-header h3 { margin: 0; }

.editor-toolbar { display: flex; gap: 0.5rem; background: #f3f4f6; padding: 0.5rem; border-radius: 8px; }
.editor-toolbar button { 
  width: 36px; height: 36px; background: white; border: 1px solid #e5e7eb; border-radius: 6px; 
  cursor: pointer; display: flex; align-items: center; justify-content: center; color: #4b5563; transition: all 0.2s;
}
.editor-toolbar button:hover { color: #6366f1; border-color: #6366f1; }

.newsletter-textarea { min-height: 400px; font-family: inherit; line-height: 1.6; padding: 1.5rem; text-align: left !important; }

.preview-hint { font-size: 0.8125rem; color: #9ca3af; }
.preview-container { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 2rem; display: flex; justify-content: center; }
.preview-frame { width: 100%; max-width: 600px; background: white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border-radius: 8px; min-height: 300px; }

.form-panel { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 1.5rem; }
.form-panel h3 { font-size: 1rem; font-weight: 600; color: #111827; margin: 0 0 1.25rem; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.75rem; }

.recipient-type { display: flex; flex-direction: column; gap: 0.75rem; }
.recipient-type label { 
  display: flex; align-items: center; gap: 1rem; padding: 1rem; border: 1px solid #e5e7eb; border-radius: 10px; cursor: pointer; transition: all 0.2s;
}
.recipient-type label.active { border-color: #6366f1; background: #eef2ff; }
.recipient-type input { width: 18px; height: 18px; accent-color: #6366f1; }
.type-content { display: flex; align-items: center; gap: 0.75rem; flex: 1; }
.type-content strong { display: block; font-size: 0.9375rem; color: #111827; }
.type-content span { font-size: 0.75rem; color: #6b7280; }

.warning-box { margin-top: 1rem; padding: 0.75rem; background: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; display: flex; gap: 0.5rem; color: #92400e; font-size: 0.8125rem; }

.help-panel ul { padding-left: 1.25rem; margin: 0; }
.help-panel li { font-size: 0.875rem; color: #6b7280; margin-bottom: 0.75rem; line-height: 1.5; }
.help-panel code { background: #f3f4f6; padding: 0.125rem 0.25rem; border-radius: 4px; font-family: monospace; }

.spinner-sm { border: 2px solid rgba(255,255,255,0.3); border-top: 2px solid white; border-radius: 50%; width: 18px; height: 18px; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
.modal-content { background: white; border-radius: 16px; padding: 3rem; max-width: 500px; width: 90%; text-align: center; }
.result-icon { margin-bottom: 1.5rem; }
.result-icon.success { color: #10b981; }
.result-icon.error { color: #ef4444; }
.stats-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin: 2rem 0; padding: 1.5rem; background: #f9fafb; border-radius: 12px; }
.stat-item { display: flex; flex-direction: column; gap: 0.5rem; }
.stat-label { font-size: 0.875rem; color: #6b7280; }
.stat-value { font-size: 1.5rem; font-weight: 700; color: #111827; }
.bulk-close-btn { width: 100%; justify-content: center; }
</style>
