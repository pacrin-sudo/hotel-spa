<template>
  <header :class="transparent ? 'text-white' : 'bg-primary text-white'">
    <div
      :class="transparent ? 'mask h-100' : ''"
      :style="transparent ? 'background-image: linear-gradient(to bottom,rgba(0,0,0,0.7),rgba(255,255,255,0));' : ''"
    >
      <div class="container d-flex justify-content-between align-items-center py-2">
        <RouterLink to="/" class="navbar-brand text-white">
          <strong>HOTEL</strong>
        </RouterLink>
        <nav class="nav nav-pills">
          <RouterLink to="/" class="nav-link text-white">Главная</RouterLink>
          <RouterLink to="/add-booking" class="nav-link text-white">Бронирование</RouterLink>
          <RouterLink v-if="isAuthenticated" to="/manage" class="nav-link text-white">Управление</RouterLink>
          <RouterLink v-if="!isAuthenticated" to="/login" class="nav-link text-white">Вход</RouterLink>
          <button
            v-else
            type="button"
            class="nav-link text-white btn btn-link text-decoration-none"
            @click="handleLogout"
          >
            Выход
          </button>
        </nav>
        <form class="d-flex my-2" @submit.prevent="handleSearch">
          <div class="input-group">
            <input
              v-model.trim="searchCode"
              class="form-control"
              type="search"
              placeholder="Поиск заявки по коду"
              aria-label="Search"
            />
            <div class="input-group-append">
              <button class="btn btn-outline-light" type="submit">Найти</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </header>
</template>

<script>
import { useAuth } from '../stores/auth'
import { api } from '../api/client'

export default {
  name: 'AppHeader',
  props: {
    transparent: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      searchCode: '',
      auth: useAuth(),
    }
  },
  computed: {
    isAuthenticated() {
      return Boolean(this.auth.state.token)
    },
  },
  methods: {
    handleSearch() {
      if (!this.searchCode) return
      this.$router.push(`/booking/${encodeURIComponent(this.searchCode)}`)
      this.searchCode = ''
    },
    async handleLogout() {
      try {
        await api.logout()
      } catch {
        // Clear local session even if token already expired on server
      } finally {
        this.auth.clearAuth()
        this.$router.push('/login')
      }
    },
  },
}
</script>
