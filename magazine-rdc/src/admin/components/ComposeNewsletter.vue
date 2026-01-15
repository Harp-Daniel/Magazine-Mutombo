<template>
  <Transition name="modal-fade">
    <div v-if="modelValue" class="modal-overlay" @click="closeModal">
      <div class="compose-modal" @click.stop>
        <!-- Header -->
        <div class="modal-header">
          <div class="modal-title-section">
            <div class="icon-wrapper">
              <Send :size="24" />
            </div>
            <div>
              <h2 class="modal-title">Composer une Newsletter</h2>
              <p class="modal-subtitle">Envoyez une newsletter à vos abonnés</p>
            </div>
          </div>
          <button class="close-btn" @click="closeModal">
            <X :size="24" />
          </button>
        </div>

        <!-- Statut SMTP -->
        <div class="smtp-status" :class="smtpStatus.configured ? 'connected' : 'disconnected'">
          <div class="status-icon">
            <CheckCircle v-if="smtpStatus.configured" :size="18" />
            <AlertCircle v-else :size="18" />
          </div>
          <span>{{ smtpStatus.message }}</span>
        </div>

        <!-- Formulaire -->
        <div class="compose-form">
          <!-- Destinataires -->
          <div class="form-section">
            <label class="form-label">
              <Users :size="18" />
              Destinataires
            </label>
            <div class="recipient-selector">
              <button
                :class="['recipient-btn', { active: recipientType === 'all' }]"
                @click="recipientType = 'all'"
              >
                <Users :size="16" />
                Tous les abonnés ({{ activeSubscribers.length }})
              </button>
              <button
                :class="['recipient-btn', { active: recipientType === 'selected' }]"
                @click="recipientType = 'selected'"
              >
                <UserCheck :size="16" />
                Sélection ({{ selectedSubscribers.length }})
              </button>
            </div>
            <p v-if="recipientType === 'selected' && selectedSubscribers.length === 0" class="hint warning">
              <AlertCircle :size="14" />
              Aucun abonné sélectionné. Sélectionnez des abonnés depuis la liste.
            </p>
          </div>

          <!-- Sujet -->
          <div class="form-section">
            <label for="subject" class="form-label">
              <Type :size="18" />
              Objet de l'email <span class="required">*</span>
            </label>
            <input
              type="text"
              id="subject"
              v-model="emailData.subject"
              class="form-input"
              placeholder="Ex: Nouvelle publication sur Magazine RDC"
              required
            />
          </div>

          <!-- Template rapide -->
          <div class="form-section">
            <label class="form-label">
              <FileText :size="18" />
              Template rapide
            </label>
            <div class="template-selector">
              <button
                v-for="template in templates"
                :key="template.id"
                :class="['template-btn', { active: selectedTemplate === template.id }]"
                @click="selectTemplate(template.id)"
              >
                <component :is="template.icon" :size="16" />
                {{ template.name }}
              </button>
            </div>
          </div>

          <!-- Contenu -->
          <div class="form-section">
            <label for="content" class="form-label">
              <AlignLeft :size="18" />
              Contenu de la newsletter <span class="required">*</span>
            </label>
            <div class="editor-toolbar">
              <button type="button" @click="insertTag('b')" title="Gras">
                <Bold :size="16" />
              </button>
              <button type="button" @click="insertTag('i')" title="Italique">
                <Italic :size="16" />
              </button>
              <button type="button" @click="insertLink" title="Lien">
                <Link :size="16" />
              </button>
              <button type="button" @click="insertList" title="Liste">
                <List :size="16" />
              </button>
            </div>
            <textarea
              id="content"
              ref="contentEditor"
              v-model="emailData.content"
              class="form-textarea"
              placeholder="Rédigez votre message ici...

Vous pouvez utiliser {{name}} pour personnaliser avec le nom de l'abonné."
              rows="10"
              required
            ></textarea>
          </div>

          <!-- Aperçu -->
          <div class="form-section">
            <button type="button" class="preview-toggle" @click="showPreview = !showPreview">
              <Eye :size="18" />
              {{ showPreview ? 'Masquer' : 'Voir' }} l'aperçu
              <ChevronDown :size="16" :class="{ rotated: showPreview }" />
            </button>
            <Transition name="slide-down">
              <div v-if="showPreview" class="preview-container">
                <div class="preview-frame" v-html="previewHtml"></div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Actions -->
        <div class="modal-actions">
          <button class="btn btn-outline" @click="closeModal">
            Annuler
          </button>
          <button
            class="btn btn-test"
            @click="sendTestEmail"
            :disabled="!canSend || sendingTest"
          >
            <Mail v-if="!sendingTest" :size="18" />
            <div v-else class="spinner"></div>
            {{ sendingTest ? 'Envoi...' : 'Envoyer un test' }}
          </button>
          <button
            class="btn btn-send"
            @click="sendNewsletter"
            :disabled="!canSend || sending"
          >
            <Send v-if="!sending" :size="18" />
            <div v-else class="spinner"></div>
            {{ sending ? 'Envoi en cours...' : 'Envoyer la newsletter' }}
          </button>
        </div>

        <!-- Résultat d'envoi -->
        <Transition name="slide-down">
          <div v-if="sendResult" :class="['send-result', sendResult.success ? 'success' : 'error']">
            <CheckCircle v-if="sendResult.success" :size="20" />
            <AlertCircle v-else :size="20" />
            <div class="result-content">
              <strong>{{ sendResult.title }}</strong>
              <p>{{ sendResult.message }}</p>
              <div v-if="sendResult.stats" class="result-stats">
                <span class="stat success">✓ {{ sendResult.stats.success }} envoyés</span>
                <span v-if="sendResult.stats.failed > 0" class="stat error">✗ {{ sendResult.stats.failed }} échoués</span>
              </div>
            </div>
            <button class="result-close" @click="sendResult = null">
              <X :size="16" />
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import {
  Send, X, CheckCircle, AlertCircle, Users, UserCheck, Type, FileText,
  AlignLeft, Bold, Italic, Link, List, Eye, ChevronDown, Mail,
  Newspaper, Megaphone, PartyPopper
} from 'lucide-vue-next';
import { newsletterService, emailTemplates } from '../../services/newsletterService';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  subscribers: {
    type: Array,
    default: () => []
  },
  selectedSubscribers: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue', 'sent']);

const contentEditor = ref(null);
const smtpStatus = ref({ configured: false, message: 'Vérification...' });
const recipientType = ref('all');
const selectedTemplate = ref(null);
const showPreview = ref(false);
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

// Abonnés actifs uniquement
const activeSubscribers = computed(() => {
  return props.subscribers.filter(s => s.active);
});

// Destinataires finaux
const recipients = computed(() => {
  if (recipientType.value === 'all') {
    return activeSubscribers.value;
  }
  return props.selectedSubscribers.filter(s => s.active);
});

// Peut envoyer ?
const canSend = computed(() => {
  return (
    smtpStatus.value.configured &&
    emailData.value.subject.trim() !== '' &&
    emailData.value.content.trim() !== '' &&
    recipients.value.length > 0
  );
});

// Aperçu HTML
const previewHtml = computed(() => {
  const content = emailData.value.content
    .replace(/\n/g, '<br>')
    .replace(/{{name}}/g, '<span style="color: #1a5af5; font-weight: bold;">[Nom de l\'abonné]</span>');
  return emailTemplates.getBaseTemplate(content, '[Nom de l\'abonné]');
});

// Vérifier le statut SMTP au montage
onMounted(async () => {
  try {
    const status = await newsletterService.checkSmtpStatus();
    smtpStatus.value = status;
  } catch (error) {
    smtpStatus.value = {
      configured: false,
      message: 'Serveur d\'emails non disponible'
    };
  }
});

// Sélectionner un template
const selectTemplate = (templateId) => {
  selectedTemplate.value = templateId;
  
  switch (templateId) {
    case 'announcement':
      emailData.value.subject = 'Annonce importante - Magazine RDC';
      emailData.value.content = `Nous avons une annonce importante à vous partager !

[Votre message ici]

Merci de votre fidélité et à très bientôt sur Magazine RDC !`;
      break;
    case 'article':
      emailData.value.subject = 'Nouvel article publié - Magazine RDC';
      emailData.value.content = `Nous avons le plaisir de vous informer de la publication d'un nouvel article.

<b>Titre de l'article :</b> [Titre]

<b>Résumé :</b>
[Résumé de l'article]

Cliquez ci-dessous pour lire l'article complet.`;
      break;
    case 'event':
      emailData.value.subject = 'Événement à venir - Magazine RDC';
      emailData.value.content = `Nous sommes ravis de vous inviter à un événement spécial !

<b>Événement :</b> [Nom de l'événement]
<b>Date :</b> [Date]
<b>Lieu :</b> [Lieu]

Ne manquez pas cette occasion unique !`;
      break;
  }
};

// Insérer une balise HTML
const insertTag = (tag) => {
  const textarea = contentEditor.value;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = emailData.value.content;
  const selectedText = text.substring(start, end);
  
  const newText = text.substring(0, start) + 
    `<${tag}>${selectedText}</${tag}>` + 
    text.substring(end);
  
  emailData.value.content = newText;
};

// Insérer un lien
const insertLink = () => {
  const url = prompt('Entrez l\'URL du lien:');
  if (url) {
    const textarea = contentEditor.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = emailData.value.content;
    const selectedText = text.substring(start, end) || 'Cliquez ici';
    
    const newText = text.substring(0, start) + 
      `<a href="${url}" style="color: #1a5af5;">${selectedText}</a>` + 
      text.substring(end);
    
    emailData.value.content = newText;
  }
};

// Insérer une liste
const insertList = () => {
  emailData.value.content += '\n\n• Point 1\n• Point 2\n• Point 3';
};

// Envoyer un email de test
const sendTestEmail = async () => {
  const testEmail = prompt('Entrez l\'email pour le test:');
  if (!testEmail) return;

  sendingTest.value = true;
  sendResult.value = null;

  try {
    const htmlContent = emailTemplates.getBaseTemplate(
      emailData.value.content.replace(/\n/g, '<br>'),
      'Utilisateur Test'
    );

    await newsletterService.sendTestEmail(testEmail, emailData.value.subject, htmlContent);
    
    sendResult.value = {
      success: true,
      title: 'Test envoyé !',
      message: `Email de test envoyé à ${testEmail}`
    };
  } catch (error) {
    sendResult.value = {
      success: false,
      title: 'Erreur',
      message: error.message
    };
  } finally {
    sendingTest.value = false;
  }
};

// Envoyer la newsletter
const sendNewsletter = async () => {
  if (!confirm(`Êtes-vous sûr de vouloir envoyer cette newsletter à ${recipients.value.length} abonnés ?`)) {
    return;
  }

  sending.value = true;
  sendResult.value = null;

  try {
    const htmlContent = emailTemplates.getBaseTemplate(
      emailData.value.content.replace(/\n/g, '<br>')
    );

    const result = await newsletterService.sendToBulk(
      recipients.value,
      emailData.value.subject,
      htmlContent,
      emailData.value.content
    );

    sendResult.value = {
      success: result.success || result.results.success > 0,
      title: result.success ? 'Newsletter envoyée !' : 'Envoi partiellement réussi',
      message: `${result.results.success} emails envoyés sur ${result.results.total}`,
      stats: result.results
    };

    if (result.success) {
      emit('sent', result);
    }
  } catch (error) {
    sendResult.value = {
      success: false,
      title: 'Erreur d\'envoi',
      message: error.message
    };
  } finally {
    sending.value = false;
  }
};

// Fermer le modal
const closeModal = () => {
  emit('update:modelValue', false);
};

// Reset quand le modal se ferme
watch(() => props.modelValue, (newVal) => {
  if (!newVal) {
    setTimeout(() => {
      emailData.value = { subject: '', content: '' };
      selectedTemplate.value = null;
      showPreview.value = false;
      sendResult.value = null;
    }, 300);
  }
});
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
  z-index: 10000;
  padding: 40px 20px;
}

.compose-modal {
  background: #ffffff;
  border-radius: 20px;
  width: 100%;
  max-width: 800px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

/* Header */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  color: white;
}

.modal-title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.modal-subtitle {
  font-size: 0.9rem;
  opacity: 0.9;
  margin: 4px 0 0;
}

.close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

/* SMTP Status */
.smtp-status {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 32px;
  font-size: 0.9rem;
  font-weight: 500;
}

.smtp-status.connected {
  background: #ecfdf5;
  color: #065f46;
}

.smtp-status.disconnected {
  background: #fef2f2;
  color: #991b1b;
}

.status-icon {
  display: flex;
}

/* Formulaire */
.compose-form {
  padding: 32px;
}

.form-section {
  margin-bottom: 24px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
}

.required {
  color: #ef4444;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.95rem;
  font-family: inherit;
  transition: all 0.3s ease;
  outline: none;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #1a5af5;
  box-shadow: 0 0 0 3px rgba(26, 90, 245, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 200px;
}

/* Recipient selector */
.recipient-selector {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.recipient-btn {
  flex: 1;
  min-width: 200px;
  padding: 14px 20px;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.recipient-btn:hover {
  border-color: #1a5af5;
  color: #1a5af5;
}

.recipient-btn.active {
  background: #1a5af5;
  border-color: #1a5af5;
  color: white;
}

/* Template selector */
.template-selector {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.template-btn {
  padding: 10px 16px;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.template-btn:hover {
  border-color: #1a5af5;
  color: #1a5af5;
}

.template-btn.active {
  background: #eff6ff;
  border-color: #1a5af5;
  color: #1a5af5;
}

/* Editor toolbar */
.editor-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  padding: 8px;
  background: #f9fafb;
  border-radius: 8px;
}

.editor-toolbar button {
  width: 32px;
  height: 32px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: all 0.2s ease;
}

.editor-toolbar button:hover {
  background: #1a5af5;
  color: white;
  border-color: #1a5af5;
}

/* Preview */
.preview-toggle {
  background: transparent;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a5af5;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
}

.preview-toggle svg.rotated {
  transform: rotate(180deg);
}

.preview-container {
  margin-top: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}

.preview-frame {
  max-height: 400px;
  overflow-y: auto;
  background: #f5f5f5;
}

.hint.warning {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 10px 14px;
  background: #fffbeb;
  border-radius: 8px;
  color: #92400e;
  font-size: 0.85rem;
}

/* Actions */
.modal-actions {
  display: flex;
  gap: 12px;
  padding: 24px 32px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.btn {
  padding: 14px 24px;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-outline {
  background: white;
  border: 2px solid #e5e7eb;
  color: #374151;
}

.btn-outline:hover:not(:disabled) {
  border-color: #1a5af5;
  color: #1a5af5;
}

.btn-test {
  background: #f5f5f5;
  color: #333;
  margin-left: auto;
}

.btn-test:hover:not(:disabled) {
  background: #e5e5e5;
}

.btn-send {
  background: linear-gradient(135deg, #1a5af5 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(26, 90, 245, 0.3);
}

.btn-send:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 90, 245, 0.4);
}

/* Spinner */
.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Send result */
.send-result {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 32px;
  border-top: 1px solid #e5e7eb;
}

.send-result.success {
  background: #ecfdf5;
  color: #065f46;
}

.send-result.error {
  background: #fef2f2;
  color: #991b1b;
}

.result-content {
  flex: 1;
}

.result-content strong {
  display: block;
  margin-bottom: 4px;
}

.result-content p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.9;
}

.result-stats {
  margin-top: 8px;
  display: flex;
  gap: 16px;
}

.result-stats .stat {
  font-size: 0.85rem;
  font-weight: 600;
}

.result-stats .stat.success { color: #065f46; }
.result-stats .stat.error { color: #991b1b; }

.result-close {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px;
  opacity: 0.6;
}

.result-close:hover {
  opacity: 1;
}

/* Transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Responsive */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 20px 10px;
  }

  .modal-header,
  .compose-form,
  .modal-actions {
    padding: 20px;
  }

  .modal-title {
    font-size: 1.25rem;
  }

  .recipient-selector {
    flex-direction: column;
  }

  .recipient-btn {
    min-width: 100%;
  }

  .modal-actions {
    flex-direction: column;
  }

  .btn-test {
    margin-left: 0;
  }
}
</style>
