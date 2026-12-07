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
              {{ booking.code || route.params.code }}
            </div>
          </div>

          <div class="my-2">
            <b>Категория номера:</b>
            {{ booking.room_category?.name || booking.category?.name || booking.room_category_name || booking.room_category_id || '—' }}
          </div>
          <div v-if="booking.arr_date || booking.dep_date" class="my-2">
            <b>Даты проживания:</b> {{ booking.arr_date || '—' }} — {{ booking.dep_date || '—' }}
          </div>
          <div class="my-2"><b>Email:</b> {{ booking.email || '—' }}</div>
          <div class="my-2"><b>Телефон:</b> {{ booking.phone || '—' }}</div>
          <div class="my-2"><b>Город:</b> {{ booking.city || '—' }}</div>
          <div v-if="booking.status || booking.booking_status" class="my-2">
            <b>Текущий статус:</b>
            {{ booking.booking_status?.name || booking.status?.name || booking.status || '—' }}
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
                    {{ guest.document_type?.name || guest.document_type_name || guest.document_type_id || '—' }}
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

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapItem } from '../api/client'
import { useAuth } from '../stores/auth'

const route = useRoute()
const { isAuthenticated } = useAuth()

const booking = ref(null)
const loading = ref(true)
const error = ref('')
const selectedStatus = ref('')
const saving = ref(false)
const saveMessage = ref('')
const saveError = ref('')

async function loadBooking(code) {
  loading.value = true
  error.value = ''
  saveMessage.value = ''
  saveError.value = ''
  try {
    const res = await api.getBooking(code)
    booking.value = unwrapItem(res)
    const statusId =
      booking.value?.booking_status_id ||
      booking.value?.booking_status?.id ||
      booking.value?.status_id ||
      ''
    selectedStatus.value = statusId ? String(statusId) : ''
  } catch (err) {
    error.value = err.message || 'Заявка не найдена'
  } finally {
    loading.value = false
  }
}

async function saveStatus() {
  if (!booking.value || !selectedStatus.value) return
  saving.value = true
  saveMessage.value = ''
  saveError.value = ''
  try {
    const targetId = booking.value.id || route.params.code
    await api.updateBookingStatus(targetId, selectedStatus.value)
    saveMessage.value = 'Статус заявки обновлён'
    await loadBooking(route.params.code)
  } catch (err) {
    saveError.value = err.message || 'Не удалось обновить статус'
  } finally {
    saving.value = false
  }
}

onMounted(() => loadBooking(route.params.code))
watch(() => route.params.code, (code) => code && loadBooking(code))
</script>
