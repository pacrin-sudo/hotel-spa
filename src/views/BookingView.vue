<template>
  <div>
    <AppHeader />

    <div class="container w-75 border bg-light mt-5 mb-5">
      <section class="p-5">
        <div v-if="loading" class="text-center py-4">Загрузка заявки...</div>
        <div v-else-if="error" class="alert alert-danger">{{ error }}</div>
        <template v-else-if="booking">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2>Заявка на бронирование номера</h2>
            <div class="badge bg-primary fs-5">
              {{ booking.code || $route.params.code }}
            </div>
          </div>

          <div class="my-2">
            <b>Категория номера:</b>
            {{ categoryName }}
          </div>
          <div v-if="booking.arr_date || booking.dep_date" class="my-2">
            <b>Даты проживания:</b> {{ booking.arr_date || '—' }} — {{ booking.dep_date || '—' }}
          </div>
          <div class="my-2"><b>Email:</b> {{ booking.email || '—' }}</div>
          <div class="my-2"><b>Телефон:</b> {{ booking.phone || '—' }}</div>
          <div class="my-2"><b>Город:</b> {{ booking.city || '—' }}</div>
          <div v-if="booking.status || booking.booking_status" class="my-2">
            <b>Текущий статус:</b>
            {{ statusLabel }}
          </div>

          <div v-if="Array.isArray(booking.guests) && booking.guests.length" class="row mt-4">
            <div v-for="(guest, idx) in booking.guests" :key="guest.id || idx" class="col-md-6 col-lg-4">
              <div class="card mb-4">
                <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                  <h5 class="card-title mb-0">Гость №{{ idx + 1 }}</h5>
                </div>
                <div class="card-body">
                  <div>
                    <b>ФИО: </b>
                    {{ [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(' ') || '—' }}
                  </div>
                  <div><b>Дата рождения: </b>{{ guest.birthday || '—' }}</div>
                  <div><b>Пол: </b>{{ guest.gender || '—' }}</div>
                  <div>
                    <b>Тип документа: </b>
                    {{ typeof guest.document_type === 'string' ? guest.document_type : (guest.document_type?.name || guest.document_type_name || guest.document_type_id || '—') }}
                  </div>
                  <div><b>Номер документа: </b>{{ guest.document_number || '—' }}</div>
                </div>
              </div>
            </div>
          </div>

          <form v-if="isAuthenticated" class="mt-3" @submit.prevent="saveStatus">
            <div v-if="saveMessage" class="alert alert-success">{{ saveMessage }}</div>
            <div v-if="saveError" class="alert alert-danger">{{ saveError }}</div>
            <label class="form-label"><b>Статус заявки: </b></label>
            <select v-model="selectedStatus" class="form-select" required>
              <option disabled value="">Статус заявки</option>
              <option value="1">Ожидание</option>
              <option value="2">Согласована</option>
              <option value="3">Отклонена</option>
            </select>
            <div class="mt-4 d-flex gap-2">
              <button type="submit" class="btn btn-success" :disabled="saving">
                {{ saving ? 'Сохранение...' : 'Сохранить' }}
              </button>
              <RouterLink to="/manage" class="btn btn-outline-secondary">К управлению</RouterLink>
            </div>
          </form>
        </template>
      </section>
    </div>
  </div>
</template>

<script>
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapItem } from '../api/client'
import { useAuth } from '../stores/auth'

const STATUS_LABELS = {
  1: 'Ожидание',
  2: 'Согласована',
  3: 'Отклонена',
}

export default {
  name: 'BookingView',
  components: { AppHeader },
  data() {
    return {
      auth: useAuth(),
      booking: null,
      loading: true,
      error: '',
      selectedStatus: '',
      saving: false,
      saveMessage: '',
      saveError: '',
    }
  },
  computed: {
    isAuthenticated() {
      return Boolean(this.auth.state.token)
    },
    categoryName() {
      const rc = this.booking?.room_category
      if (typeof rc === 'string' && rc) return rc
      return rc?.name || this.booking?.category?.name || this.booking?.room_category_name || this.booking?.room_category_id || '—'
    },
    statusLabel() {
      const bs = this.booking?.booking_status
      if (bs?.name) return bs.name
      const st = this.booking?.status
      if (typeof st === 'object' && st?.name) return st.name
      return STATUS_LABELS[st] || st || '—'
    },
  },
  watch: {
    '$route.params.code'(code) {
      if (code) this.loadBooking(code)
    },
  },
  mounted() {
    this.loadBooking(this.$route.params.code)
  },
  methods: {
    async loadBooking(code) {
      this.loading = true
      this.error = ''
      this.saveMessage = ''
      this.saveError = ''
      try {
        const res = await api.getBooking(code)
        this.booking = unwrapItem(res)
        const statusId =
          this.booking?.booking_status_id ||
          this.booking?.booking_status?.id ||
          this.booking?.status_id ||
          (typeof this.booking?.status === 'number' || /^\d+$/.test(String(this.booking?.status || ''))
            ? this.booking.status
            : '')
        this.selectedStatus = statusId ? String(statusId) : ''
      } catch (err) {
        this.error = err.message || 'Заявка не найдена'
      } finally {
        this.loading = false
      }
    },
    async saveStatus() {
      if (!this.booking || !this.selectedStatus) return
      this.saving = true
      this.saveMessage = ''
      this.saveError = ''
      try {
        const targetId = this.booking.id || this.$route.params.code
        await api.updateBookingStatus(targetId, this.selectedStatus)
        this.saveMessage = 'Статус заявки обновлён'
        await this.loadBooking(this.$route.params.code)
      } catch (err) {
        this.saveError = err.message || 'Не удалось обновить статус'
      } finally {
        this.saving = false
      }
    },
  },
}
</script>
