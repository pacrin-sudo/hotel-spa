<template>
  <div>
    <AppHeader />

    <section class="container p-5 border bg-light col-11 col-md-6 col-lg-4 mt-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Добавление менеджера</h2>
      </div>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form class="rounded-3" @submit.prevent="submitManager">
        <div class="mb-3">
          <label class="form-label">Фамилия</label>
          <input v-model.trim="surname" type="text" class="form-control" placeholder="Фамилия" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Имя*</label>
          <input v-model.trim="name" type="text" class="form-control" placeholder="Имя" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Отчество</label>
          <input v-model.trim="patronymic" type="text" class="form-control" placeholder="Отчество" />
        </div>
        <div class="mb-3">
          <label class="form-label">Логин*</label>
          <input v-model.trim="login" type="text" class="form-control" placeholder="Логин" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Пароль</label>
          <input v-model="password" type="password" class="form-control" placeholder="Пароль" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Фото*</label>
          <input type="file" class="form-control" accept="image/*" @change="onFileChange" />
        </div>
        <div class="d-flex gap-2 mt-3">
          <button type="submit" class="btn btn-success" :disabled="submitting">
            {{ submitting ? 'Добавление...' : 'Добавить' }}
          </button>
          <RouterLink to="/manage" class="btn btn-outline-secondary">Отмена</RouterLink>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { api } from '../api/client'

const router = useRouter()
const surname = ref('')
const name = ref('')
const patronymic = ref('')
const login = ref('')
const password = ref('')
const photoFile = ref(null)
const submitting = ref(false)
const error = ref('')

function onFileChange(event) {
  photoFile.value = event.target.files?.[0] || null
}

async function submitManager() {
  error.value = ''
  submitting.value = true
  try {
    const formData = new FormData()
    formData.append('name', name.value)
    formData.append('surname', surname.value)
    formData.append('patronymic', patronymic.value)
    formData.append('login', login.value)
    formData.append('password', password.value)
    if (photoFile.value) {
      formData.append('photo_file', photoFile.value)
    }
    await api.createUser(formData)
    router.push('/manage')
  } catch (err) {
    error.value = err.message || 'Не удалось добавить менеджера'
  } finally {
    submitting.value = false
  }
}
</script>
