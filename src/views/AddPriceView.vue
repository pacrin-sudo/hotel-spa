<template>
  <div>
    <AppHeader />

    <section class="container p-5 border bg-light col-11 col-md-6 col-lg-4 mt-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Добавление прайса</h2>
      </div>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form class="rounded-3" @submit.prevent="submitPrice">
        <div class="mb-3">
          <label class="form-label">Категория номера</label>
          <select v-model="roomCategoryId" class="form-select" required>
            <option disabled value="">Выбор категории номера</option>
            <option v-for="cat in categories" :key="cat.id" :value="String(cat.id)">
              {{ cat.name }}
            </option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label">Сумма</label>
          <input v-model.trim="value" type="text" class="form-control" placeholder="Введите сумму" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Дата начала действия</label>
          <input v-model="startDate" type="date" class="form-control" required />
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapList } from '../api/client'

const router = useRouter()
const categories = ref([])
const roomCategoryId = ref('')
const value = ref('')
const startDate = ref('')
const submitting = ref(false)
const error = ref('')

onMounted(async () => {
  try {
    const res = await api.getCategories()
    categories.value = unwrapList(res)
  } catch (err) {
    error.value = err.message || 'Не удалось загрузить категории'
  }
})

async function submitPrice() {
  error.value = ''
  submitting.value = true
  try {
    await api.createPrice({
      room_category_id: String(roomCategoryId.value),
      value: String(value.value),
      start_date: startDate.value,
    })
    router.push('/manage')
  } catch (err) {
    error.value = err.message || 'Не удалось добавить прайс'
  } finally {
    submitting.value = false
  }
}
</script>
