<template>
  <div>
    <AppHeader />

    <div class="container my-2">
      <div v-if="error" class="alert alert-danger mt-4">{{ error }}</div>

      <section class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Управление заявками на бронирование</h2>
        </div>
        <div v-if="loadingBookings" class="text-muted">Загрузка заявок...</div>
        <table v-else class="table">
          <thead>
            <tr>
              <th>#</th>
              <th>code</th>
              <th>Дата и время</th>
              <th>Статус</th>
              <th>Дата заезда</th>
              <th>Дата отъезда</th>
              <th>Категория номера</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in bookings" :key="item.id || idx">
              <td>{{ item.id || idx + 1 }}</td>
              <td>{{ item.code || '—' }}</td>
              <td>{{ item.created_at || '—' }}</td>
              <td>{{ item.booking_status?.name || item.status?.name || item.status || '—' }}</td>
              <td>{{ item.arr_date || '—' }}</td>
              <td>{{ item.dep_date || '—' }}</td>
              <td>{{ item.room_category?.name || item.category?.name || item.room_category_id || '—' }}</td>
              <td>
                <RouterLink
                  :to="`/booking/${encodeURIComponent(item.code || item.id)}`"
                  class="btn btn-primary btn-sm"
                >
                  Редактировать
                </RouterLink>
              </td>
            </tr>
            <tr v-if="bookings.length === 0">
              <td colspan="8" class="text-center text-muted">Заявок нет</td>
            </tr>
          </tbody>
        </table>
      </section>

      <hr />

      <section v-if="showManagers" class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Управление менеджерами</h2>
          <RouterLink to="/add-manager" class="btn btn-sm btn-success">Добавить менеджера</RouterLink>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>#</th>
              <th>ФИО</th>
              <th>login</th>
              <th>Статус</th>
              <th>Фото</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, idx) in users" :key="user.id || idx">
              <td>{{ user.id || idx + 1 }}</td>
              <td>{{ [user.surname, user.name, user.patronymic].filter(Boolean).join(' ') || '—' }}</td>
              <td>{{ user.login || '—' }}</td>
              <td>{{ user.status || (user.is_working ? 'working' : '—') }}</td>
              <td>
                <img
                  :src="user.photo_file || user.photo || '/assets/images/reviews-user-photo.jpg'"
                  class="img-thumbnail"
                  width="100"
                  alt=""
                />
              </td>
              <td>
                <button
                  type="button"
                  class="btn btn-danger btn-sm"
                  @click="dismiss(user.id)"
                >
                  Уволить
                </button>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="6" class="text-center text-muted">Менеджеров нет</td>
            </tr>
          </tbody>
        </table>
      </section>

      <hr v-if="showPrices" />

      <section v-if="showPrices" class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Управление прайсами</h2>
          <RouterLink to="/add-price" class="btn btn-sm btn-success">Добавить прайс</RouterLink>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>#</th>
              <th>code</th>
              <th>Категория номера</th>
              <th>Дата начала действия</th>
              <th>Цена за номер в день</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(price, idx) in prices" :key="price.id || idx">
              <td>{{ price.id || idx + 1 }}</td>
              <td>{{ price.code || '—' }}</td>
              <td>{{ price.room_category?.name || price.category?.name || price.room_category_id || '—' }}</td>
              <td>{{ price.start_date || '—' }}</td>
              <td>
                <form class="d-flex d-inline-flex gap-2" @submit.prevent="savePrice(price)">
                  <input v-model="price.value" type="text" class="form-control" />
                  <button type="submit" class="btn btn-primary">Сохранить</button>
                </form>
              </td>
            </tr>
            <tr v-if="prices.length === 0">
              <td colspan="5" class="text-center text-muted">Прайсов нет</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapList } from '../api/client'

const bookings = ref([])
const users = ref([])
const prices = ref([])
const loadingBookings = ref(true)
const showManagers = ref(true)
const showPrices = ref(true)
const error = ref('')

async function loadAll() {
  error.value = ''
  loadingBookings.value = true

  try {
    const res = await api.getBookings()
    bookings.value = unwrapList(res)
  } catch (err) {
    error.value = err.message || 'Не удалось загрузить заявки'
  } finally {
    loadingBookings.value = false
  }

  try {
    const res = await api.getUsers()
    users.value = unwrapList(res)
  } catch (err) {
    if (err.status === 403 || err.status === 401) {
      showManagers.value = false
    }
  }

  try {
    const res = await api.getPrices()
    prices.value = unwrapList(res)
  } catch (err) {
    if (err.status === 403 || err.status === 401) {
      showPrices.value = false
    }
  }
}

async function dismiss(id) {
  error.value = ''
  try {
    await api.dismissUser(id)
    await loadAll()
  } catch (err) {
    error.value = err.message || 'Не удалось уволить менеджера'
  }
}

async function savePrice(price) {
  error.value = ''
  try {
    await api.updatePrice(price.id, price.value)
  } catch (err) {
    error.value = err.message || 'Не удалось обновить прайс'
  }
}

onMounted(loadAll)
</script>
