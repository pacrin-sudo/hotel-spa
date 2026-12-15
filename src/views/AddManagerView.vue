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
          <input type="file" class="form-control" accept="image/*" required @change="onFileChange" />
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

<script>
import AppHeader from '../components/AppHeader.vue'
import { api } from '../api/client'

export default {
  name: 'AddManagerView',
  components: { AppHeader },
  data() {
    return {
      surname: '',
      name: '',
      patronymic: '',
      login: '',
      password: '',
      photoFile: null,
      submitting: false,
      error: '',
    }
  },
  methods: {
    onFileChange(event) {
      this.photoFile = event.target.files?.[0] || null
    },
    async submitManager() {
      this.error = ''
      this.submitting = true
      try {
        const formData = new FormData()
        formData.append('name', this.name)
        formData.append('surname', this.surname)
        formData.append('patronymic', this.patronymic)
        formData.append('login', this.login)
        formData.append('password', this.password)
        if (this.photoFile) {
          formData.append('photo_file', this.photoFile)
        }
        await api.createUser(formData)
        this.$router.push('/manage')
      } catch (err) {
        this.error = err.message || 'Не удалось добавить менеджера'
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>
