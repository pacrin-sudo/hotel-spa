<template>
  <div
    style="
      background-image: url('/assets/images/hotel.jpg');
      background-size: cover;
      background-position: center;
      min-height: 100vh;
    "
  >
    <AppHeader :transparent="true" />

    <div class="container d-flex justify-content-center">
      <form
        class="bg-dark rounded-3 p-5 position-absolute top-50 start-50 translate-middle"
        style="--bs-bg-opacity: .7; min-width: 600px; max-width: 95vw;"
        @submit.prevent="goToBooking"
      >
        <h3 class="text-white mb-4">Бронирование номера</h3>
        <div class="row">
          <div class="col-md-4">
            <div class="form-outline mb-4">
              <label class="form-label text-white-50">Дата заезда*</label>
              <input v-model="arrDate" type="date" class="form-control" required />
            </div>
          </div>
          <div class="col-md-4">
            <div class="form-outline mb-4">
              <label class="form-label text-white-50">Дата выезда*</label>
              <input v-model="depDate" type="date" class="form-control" required />
            </div>
          </div>
          <div class="col-md-4">
            <div class="form-outline mb-4">
              <label class="form-label text-white-50">Количество гостей*</label>
              <select v-model="guests" class="form-select" required>
                <option disabled value="">Количество</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>
          </div>
        </div>
        <div class="d-flex justify-content-end">
          <button type="submit" class="btn btn-success btn-block">Бронировать</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'

const router = useRouter()
const arrDate = ref('')
const depDate = ref('')
const guests = ref('')

function goToBooking() {
  router.push({
    path: '/add-booking',
    query: {
      arr_date: arrDate.value,
      dep_date: depDate.value,
      guests: guests.value || '1',
    },
  })
}
</script>
