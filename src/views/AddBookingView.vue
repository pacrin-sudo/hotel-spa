<template>
  <div>
    <AppHeader />

    <div class="container w-75 border bg-light mt-5 mb-5">
      <section class="p-5">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Заявка на бронирование номера</h2>
        </div>

        <div v-if="error" class="alert alert-danger">{{ error }}</div>

        <form @submit.prevent="submitBooking">
          <div class="row">
            <div class="col-md-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Дата заезда*</label>
                <input v-model="arrDate" type="date" class="form-control" required />
              </div>
            </div>
            <div class="col-md-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Дата отъезда*</label>
                <input v-model="depDate" type="date" class="form-control" required />
              </div>
            </div>
          </div>

          <div class="form-outline mb-4">
            <div v-if="loadingCategories" class="text-muted py-3">Загрузка категорий номеров...</div>
            <div v-else-if="categories.length === 0" class="alert alert-warning">
              Категории номеров не найдены
            </div>
            <div v-else class="row">
              <div v-for="cat in categories" :key="cat.id" class="col-md-6 col-lg-3">
                <div class="card mb-3" :class="{ 'border-warning border-2': selectedCategoryId === cat.id }">
                  <img
                    class="card-img-top"
                    :src="cat.image || cat.photo || '/assets/images/placeholder-blue.png'"
                    :alt="cat.name || 'Категория'"
                  />
                  <div class="card-img-overlay" style="pointer-events: none;">
                    <div class="d-flex justify-content-between">
                      <span class="badge bg-info mb-3">
                        {{ calculatedPrices[cat.id] ?? cat.price ?? '—' }} руб
                      </span>
                      <div style="pointer-events: auto;">
                        <input
                          :id="`category-${cat.id}`"
                          v-model="selectedCategoryId"
                          type="radio"
                          class="btn-check"
                          name="category"
                          :value="cat.id"
                          autocomplete="off"
                        />
                        <label class="btn btn-outline-warning btn-sm" :for="`category-${cat.id}`">
                          {{ selectedCategoryId === cat.id ? 'Выбрано' : 'Выбрать' }}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div class="card-body">
                    <p class="card-text">
                      <small class="text-muted">{{ cat.code || `ID: ${cat.id}` }}</small>
                    </p>
                    <h5 class="card-title">{{ cat.name }}</h5>
                    <div class="d-flex flex-wrap flex-row mb-2">
                      <div class="m-1">
                        <small>{{ cat.area || cat.square || 12 }} кв.м</small>
                      </div>
                      <div class="m-1">
                        <small>{{ cat.rooms_count || cat.rooms || 1 }} комн.</small>
                      </div>
                      <div class="m-1">
                        <small>до {{ cat.capacity || cat.places || cat.guests_count || 2 }} мест.</small>
                      </div>
                    </div>
                    <div v-if="cat.free_rooms !== undefined">Свободных номеров: {{ cat.free_rooms }}</div>
                    <RouterLink
                      :to="`/category/${cat.id}`"
                      class="btn btn-link mt-2 p-0"
                      style="position: relative;"
                    >
                      Подробнее
                    </RouterLink>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-for="(guest, idx) in guests" :key="idx" class="row mb-4">
            <div class="col-12">
              <div class="card">
                <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                  <h5 class="card-title mb-0">Данные гостя №{{ idx + 1 }}</h5>
                  <button
                    type="button"
                    class="btn-close btn-close-white"
                    aria-label="Close"
                    :disabled="guests.length === 1"
                    @click="removeGuest(idx)"
                  ></button>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="form-outline mb-4 col-md-4">
                      <label class="form-label">Фамилия</label>
                      <input v-model.trim="guest.surname" type="text" class="form-control" />
                    </div>
                    <div class="form-outline mb-4 col-md-4">
                      <label class="form-label">Имя*</label>
                      <input v-model.trim="guest.name" type="text" class="form-control" required />
                    </div>
                    <div class="form-outline mb-4 col-md-4">
                      <label class="form-label">Отчество</label>
                      <input v-model.trim="guest.patronymic" type="text" class="form-control" />
                    </div>
                  </div>
                  <div class="row">
                    <div class="col-md-6 mb-3">
                      <div class="form-outline mb-2">
                        <label class="form-label">Дата рождения*</label>
                        <input v-model="guest.birthday" type="date" class="form-control" required />
                      </div>
                    </div>
                    <div class="col-md-6 mb-3">
                      <label class="form-label">Пол*</label>
                      <div class="d-flex flex-row border p-2 rounded bg-white">
                        <div class="form-check mx-2">
                          <input
                            :id="`gender-m-${idx}`"
                            v-model="guest.gender"
                            class="form-check-input"
                            type="radio"
                            :name="`gender-${idx}`"
                            value="м"
                          />
                          <label class="form-check-label" :for="`gender-m-${idx}`">мужской</label>
                        </div>
                        <div class="form-check mx-2">
                          <input
                            :id="`gender-f-${idx}`"
                            v-model="guest.gender"
                            class="form-check-input"
                            type="radio"
                            :name="`gender-${idx}`"
                            value="ж"
                          />
                          <label class="form-check-label" :for="`gender-f-${idx}`">женский</label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="row">
                    <label class="form-label">Документ, удостоверяющий личность*</label>
                    <div class="input-group mb-3">
                      <select v-model="guest.document_type_id" class="form-select" required>
                        <option disabled value="">Выбор типа документа</option>
                        <option value="1">Паспорт РФ</option>
                        <option value="2">Загранпаспорт</option>
                        <option value="3">Свидетельство о рождении</option>
                      </select>
                      <input
                        v-model.trim="guest.document_number"
                        type="text"
                        class="form-control"
                        placeholder="Номер документа"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="d-grid gap-2">
            <button type="button" class="btn btn-outline-primary small" @click="addGuest">
              Добавить гостя
            </button>
          </div>

          <div class="row mt-5">
            <div class="col-md-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Email</label>
                <input v-model.trim="email" type="email" class="form-control" required />
              </div>
            </div>
            <div class="col-md-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Телефон</label>
                <input v-model.trim="phone" type="text" class="form-control" required />
              </div>
            </div>
          </div>

          <div class="form-outline mb-4">
            <label class="form-label">Город</label>
            <input v-model.trim="city" type="text" class="form-control" required />
          </div>

          <button type="submit" class="btn btn-success mt-3" :disabled="submitting">
            {{ submitting ? 'Отправка...' : 'Бронировать' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapList, unwrapItem } from '../api/client'

const route = useRoute()
const router = useRouter()

function createGuest() {
  return {
    surname: '',
    name: '',
    patronymic: '',
    birthday: '',
    gender: 'м',
    document_type_id: '1',
    document_number: '',
  }
}

const arrDate = ref(String(route.query.arr_date || ''))
const depDate = ref(String(route.query.dep_date || ''))
const email = ref('')
const phone = ref('')
const city = ref('')

const initialCount = Math.max(1, Number(route.query.guests) || 1)
const guests = ref(Array.from({ length: initialCount }, () => createGuest()))

const categories = ref([])
const loadingCategories = ref(true)
const selectedCategoryId = ref(null)
const calculatedPrices = reactive({})
const submitting = ref(false)
const error = ref('')

function addGuest() {
  guests.value.push(createGuest())
}

function removeGuest(idx) {
  if (guests.value.length > 1) {
    guests.value.splice(idx, 1)
  }
}

async function recalculateAll() {
  if (!arrDate.value || !depDate.value || categories.value.length === 0) return
  await Promise.all(
    categories.value.map(async (cat) => {
      try {
        const res = await api.calculatePrice(arrDate.value, depDate.value, cat.id)
        const item = unwrapItem(res)
        const total = item?.price ?? item?.total ?? item?.cost ?? item?.sum
        if (total !== undefined && total !== null) {
          calculatedPrices[cat.id] = total
        }
      } catch {
        // Keep default category price if calculation fails
      }
    }),
  )
}

async function loadCategories() {
  loadingCategories.value = true
  try {
    const res = await api.getCategories()
    categories.value = unwrapList(res)
    if (categories.value.length > 0 && !selectedCategoryId.value) {
      selectedCategoryId.value = categories.value[0].id
    }
    await recalculateAll()
  } catch (err) {
    error.value = err.message || 'Не удалось загрузить категории номеров'
  } finally {
    loadingCategories.value = false
  }
}

async function submitBooking() {
  error.value = ''
  if (!selectedCategoryId.value) {
    error.value = 'Выберите категорию номера'
    return
  }
  submitting.value = true
  try {
    const payload = {
      arr_date: arrDate.value,
      dep_date: depDate.value,
      room_category_id: selectedCategoryId.value,
      email: email.value,
      phone: phone.value,
      city: city.value,
      guests: guests.value.map((g) => ({
        name: g.name,
        surname: g.surname,
        patronymic: g.patronymic,
        birthday: g.birthday,
        gender: g.gender,
        document_type_id: String(g.document_type_id),
        document_number: g.document_number,
      })),
    }
    const res = await api.createBooking(payload)
    const item = unwrapItem(res)
    const code = item?.code || item?.id
    if (code) {
      router.push(`/booking/${encodeURIComponent(code)}`)
    } else {
      router.push('/')
    }
  } catch (err) {
    error.value = err.message || 'Не удалось создать заявку'
  } finally {
    submitting.value = false
  }
}

watch([arrDate, depDate], () => {
  recalculateAll()
})

onMounted(loadCategories)
</script>
