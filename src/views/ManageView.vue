<template>
  <div>
    <AppHeader />

    <div class="container my-2">
      <div v-if="error" class="alert alert-danger mt-4">{{ error }}</div>
      <div v-if="successMessage" class="alert alert-success mt-4">{{ successMessage }}</div>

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
              <td>{{ typeof item.room_category === 'string' ? item.room_category : (item.room_category?.name || item.category?.name || item.room_category_id || '—') }}</td>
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

      <hr v-if="showManagers" />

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
                  :src="user.photo_file || user.photo || './assets/images/reviews-user-photo.jpg'"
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
              <td>{{ typeof price.room_category === 'string' ? price.room_category : (price.room_category?.name || price.category?.name || price.room_category_id || '—') }}</td>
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

<script>
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapList } from '../api/client'

export default {
  name: 'ManageView',
  components: { AppHeader },
  data() {
    return {
      bookings: [],
      users: [],
      prices: [],
      loadingBookings: true,
      showManagers: true,
      showPrices: true,
      error: '',
      successMessage: '',
    }
  },
  mounted() {
    this.loadAll()
  },
  methods: {
    async loadAll() {
      this.error = ''
      this.loadingBookings = true

      try {
        const res = await api.getBookings()
        this.bookings = unwrapList(res)
      } catch (err) {
        this.error = err.message || 'Не удалось загрузить заявки'
      } finally {
        this.loadingBookings = false
      }

      try {
        const res = await api.getUsers()
        this.users = unwrapList(res)
      } catch (err) {
        if (err.status === 403 || err.status === 401) {
          this.showManagers = false
        }
      }

      try {
        const res = await api.getPrices()
        this.prices = unwrapList(res)
      } catch (err) {
        if (err.status === 403 || err.status === 401) {
          this.showPrices = false
        }
      }
    },
    async dismiss(id) {
      this.error = ''
      try {
        await api.dismissUser(id)
        await this.loadAll()
      } catch (err) {
        this.error = err.message || 'Не удалось уволить менеджера'
      }
    },
    async savePrice(price) {
      this.error = ''
      this.successMessage = ''
      try {
        await api.updatePrice(price.id, price.value)
        this.successMessage = `Прайс ${price.code || '#' + price.id} обновлён`
      } catch (err) {
        this.error = err.message || 'Не удалось обновить прайс'
      }
    },
  },
}
</script>
