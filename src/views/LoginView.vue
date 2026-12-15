<template>
  <div>
    <AppHeader />

    <div class="d-flex justify-content-center mt-5">
      <section class="p-5 border bg-light col-11 col-sm-8 col-md-5 col-lg-3">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Вход</h2>
        </div>

        <div v-if="error" class="alert alert-danger">{{ error }}</div>

        <form class="rounded-3" @submit.prevent="submitLogin">
          <div class="mb-3">
            <label class="form-label">Логин</label>
            <input
              v-model.trim="login"
              type="text"
              class="form-control"
              placeholder="Логин"
              required
            />
          </div>
          <div class="mb-3">
            <label class="form-label">Пароль</label>
            <input
              v-model="password"
              type="password"
              class="form-control"
              placeholder="Пароль"
              required
            />
          </div>
          <button type="submit" class="btn btn-success" :disabled="loading">
            {{ loading ? 'Вход...' : 'Войти' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script>
import AppHeader from '../components/AppHeader.vue'
import { api } from '../api/client'
import { useAuth } from '../stores/auth'

export default {
  name: 'LoginView',
  components: { AppHeader },
  data() {
    return {
      login: '',
      password: '',
      loading: false,
      error: '',
      auth: useAuth(),
    }
  },
  methods: {
    async submitLogin() {
      this.error = ''
      this.loading = true
      try {
        const res = await api.login(this.login, this.password)
        const token =
          res?.token ||
          res?.data?.token ||
          res?.user_token ||
          res?.access_token ||
          res?.data?.user_token

        if (!token) {
          throw new Error('Сервер не вернул токен авторизации')
        }

        this.auth.setAuth(token, this.login)
        this.$router.push('/manage')
      } catch (err) {
        this.error = err.message || 'Неверный логин или пароль'
      } finally {
        this.loading = false
      }
    },
  },
}
</script>
