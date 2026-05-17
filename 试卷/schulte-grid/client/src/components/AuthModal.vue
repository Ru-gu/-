<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({ show: Boolean, loading: Boolean })
const emit = defineEmits(['close', 'login', 'register'])

const { t } = useI18n()
const mode = ref('login')
const email = ref('')
const password = ref('')
const nickname = ref('')
const error = ref('')

function submit() {
  error.value = ''
  const payload = {
    email: email.value,
    password: password.value,
    nickname: nickname.value,
    setError: (code) => {
      error.value = t(`auth.errors.${code}`) || code
    },
  }
  emit(mode.value === 'login' ? 'login' : 'register', payload)
}

function switchMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  error.value = ''
}
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="overlay" @click.self="emit('close')">
      <div class="modal card">
        <h2>{{ mode === 'login' ? t('auth.login') : t('auth.register') }}</h2>
        <form @submit.prevent="submit">
          <label>
            <span>{{ t('auth.email') }}</span>
            <input v-model="email" type="email" required autocomplete="email" />
          </label>
          <label v-if="mode === 'register'">
            <span>{{ t('auth.nickname') }}</span>
            <input v-model="nickname" type="text" maxlength="24" />
          </label>
          <label>
            <span>{{ t('auth.password') }}</span>
            <input v-model="password" type="password" required minlength="6" autocomplete="current-password" />
          </label>
          <p v-if="error" class="err">{{ error }}</p>
          <div class="row">
            <button type="submit" class="btn btn-primary" :disabled="loading">
              {{ mode === 'login' ? t('auth.login') : t('auth.register') }}
            </button>
            <button type="button" class="btn btn-ghost" @click="switchMode">
              {{ mode === 'login' ? t('auth.register') : t('auth.login') }}
            </button>
          </div>
        </form>
        <button type="button" class="close" aria-label="close" @click="emit('close')">×</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal {
  position: relative;
  width: 100%;
  max-width: 400px;
}

.modal h2 {
  margin-bottom: 1rem;
  font-size: 1.25rem;
}

label {
  display: block;
  margin-bottom: 0.85rem;
}

label span {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
  color: var(--text-muted);
}

.row {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.err {
  color: #e74c3c;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.close {
  position: absolute;
  top: 0.75rem;
  right: 0.85rem;
  background: none;
  font-size: 1.5rem;
  color: var(--text-muted);
  line-height: 1;
}
</style>
