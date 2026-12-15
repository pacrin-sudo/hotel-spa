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
                <div
                  class="card mb-3"
                  :class="{
                    'border-warning border-2': selectedCategoryId === cat.id && !isCategoryUnavailable(cat),
                    'opacity-50': isCategoryUnavailable(cat),
                  }"
                >
                  <img
                    class="card-img-top"
                    :src="cat.image || cat.photo || './assets/images/placeholder-blue.png'"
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
                          :disabled="isCategoryUnavailable(cat)"
                          autocomplete="off"
                        />
                        <label
                          class="btn btn-sm"
                          :class="isCategoryUnavailable(cat) ? 'btn-secondary' : 'btn-outline-warning'"
                          :for="`category-${cat.id}`"
                        >
                          {{
                            isCategoryUnavailable(cat)
                              ? 'Нет мест'
                              : selectedCategoryId === cat.id
                                ? 'Выбрано'
                                : 'Выбрать'
                          }}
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
                        <small>{{ cat.number_of_rooms || cat.rooms_count || cat.rooms || 1 }} комн.</small>
                      </div>
                      <div class="m-1">
                        <small>до {{ getMaxGuests(cat) }} мест.</small>
                      </div>
                    </div>
                    <div
                      v-if="getAvailableRooms(cat) !== null"
                      :class="{ 'text-danger fw-semibold': isCategoryUnavailable(cat) }"
                    >
                      {{ isCategoryUnavailable(cat) ? 'Нет свободных номеров' : `Свободных номеров: ${getAvailableRooms(cat)}` }}
                    </div>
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
            <div v-if="!loadingCategories && categories.length > 0 && !hasAvailableCategories" class="alert alert-warning mt-2">
              На выбранные даты в отеле нет свободных номеров.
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
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="maxGuests && guests.length > maxGuests" class="alert alert-warning">
            В выбранной категории максимум {{ maxGuests }} гостей (сейчас добавлено {{ guests.length }}). Удалите лишних гостей или выберите другую категорию.
          </div>

          <div class="d-grid gap-2">
            <button
              type="button"
              class="btn btn-outline-primary small"
              :disabled="!canAddGuest"
              @click="addGuest"
            >
              {{ canAddGuest ? 'Добавить гостя' : `Достигнут лимит мест (макс. ${maxGuests})` }}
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

          <button
            type="submit"
            class="btn btn-success mt-3"
            :disabled="submitting || !hasAvailableCategories || (selectedCategory && isCategoryUnavailable(selectedCategory))"
          >
            {{ submitting ? 'Отправка...' : 'Бронировать' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script>
import AppHeader from '../components/AppHeader.vue'
import { api, unwrapList, unwrapItem } from '../api/client'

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

export default {
  name: 'AddBookingView',
  components: { AppHeader },
  data() {
    const initialCount = Math.max(1, Number(this.$route.query.guests) || 1)
    return {
      arrDate: String(this.$route.query.arr_date || ''),
      depDate: String(this.$route.query.dep_date || ''),
      email: '',
      phone: '',
      city: '',
      guests: Array.from({ length: initialCount }, () => createGuest()),
      categories: [],
      loadingCategories: true,
      selectedCategoryId: null,
      calculatedPrices: {},
      calculatedAvailable: {},
      submitting: false,
      error: '',
    }
  },
  computed: {
    selectedCategory() {
      return this.categories.find((cat) => cat.id === this.selectedCategoryId) || null
    },
    maxGuests() {
      return this.selectedCategory ? this.getMaxGuests(this.selectedCategory) : null
    },
    hasAvailableCategories() {
      return this.categories.some((cat) => !this.isCategoryUnavailable(cat))
    },
    canAddGuest() {
      if (!this.maxGuests) return true
      return this.guests.length < this.maxGuests
    },
  },
  watch: {
    arrDate() {
      this.recalculateAll()
    },
    depDate() {
      this.recalculateAll()
    },
  },
  mounted() {
    this.loadCategories()
  },
  methods: {
    getAvailableRooms(cat) {
      const value = this.calculatedAvailable[cat.id] ?? cat.free_rooms ?? cat.number_of_apartments
      return value === undefined || value === null ? null : Number(value)
    },
    getMaxGuests(cat) {
      return Number(cat.guests || cat.capacity || cat.places || cat.guests_count || 2)
    },
    isCategoryUnavailable(cat) {
      const avail = this.getAvailableRooms(cat)
      return avail !== null && avail <= 0
    },
    ensureValidSelectedCategory() {
      if (this.selectedCategory && !this.isCategoryUnavailable(this.selectedCategory)) {
        return
      }
      const firstAvailable = this.categories.find((cat) => !this.isCategoryUnavailable(cat))
      this.selectedCategoryId = firstAvailable ? firstAvailable.id : null
    },
    addGuest() {
      if (!this.canAddGuest) {
        this.error = `В выбранной категории максимум ${this.maxGuests} гостей`
        return
      }
      this.guests.push(createGuest())
    },
    removeGuest(idx) {
      if (this.guests.length > 1) {
        this.guests.splice(idx, 1)
      }
    },
    async recalculateAll() {
      this.calculatedPrices = {}
      this.calculatedAvailable = {}
      if (!this.arrDate || !this.depDate || this.categories.length === 0) return
      if (this.depDate <= this.arrDate) {
        this.error = 'Дата отъезда должна быть позже даты заезда'
        return
      }
      this.error = ''
      let calcError = ''
      await Promise.all(
        this.categories.map(async (cat) => {
          try {
            const res = await api.calculatePrice(this.arrDate, this.depDate, cat.id)
            const days = unwrapList(res)
            if (days.length > 0) {
              this.calculatedPrices[cat.id] = days.reduce(
                (sum, d) => sum + Number(d.value ?? d.price ?? d.cost ?? 0),
                0,
              )
              const availValues = days
                .map((d) => d.available_rooms ?? d.free_rooms)
                .filter((v) => v !== undefined && v !== null && !Number.isNaN(Number(v)))
                .map(Number)
              if (availValues.length > 0) {
                this.calculatedAvailable[cat.id] = Math.min(...availValues)
              }
              return
            }
            const item = unwrapItem(res)
            const total = item?.price ?? item?.total ?? item?.cost ?? item?.sum ?? item?.value
            if (total !== undefined && total !== null) {
              this.calculatedPrices[cat.id] = total
            }
            const avail = item?.available_rooms ?? item?.free_rooms
            if (avail !== undefined && avail !== null && !Number.isNaN(Number(avail))) {
              this.calculatedAvailable[cat.id] = Number(avail)
            }
          } catch (err) {
            calcError = err.message || 'Не удалось рассчитать стоимость'
          }
        }),
      )
      if (calcError && Object.keys(this.calculatedPrices).length === 0) {
        this.error = `Ошибка расчёта цены: ${calcError}`
      }
      this.ensureValidSelectedCategory()
    },
    async loadCategories() {
      this.loadingCategories = true
      try {
        const res = await api.getCategories()
        this.categories = unwrapList(res)
        this.ensureValidSelectedCategory()
        await this.recalculateAll()
      } catch (err) {
        this.error = err.message || 'Не удалось загрузить категории номеров'
      } finally {
        this.loadingCategories = false
      }
    },
    async submitBooking() {
      this.error = ''
      if (this.arrDate && this.depDate && this.depDate <= this.arrDate) {
        this.error = 'Дата отъезда должна быть позже даты заезда'
        return
      }
      if (!this.hasAvailableCategories) {
        this.error = 'На выбранные даты в отеле нет свободных номеров'
        return
      }
      if (!this.selectedCategoryId || !this.selectedCategory) {
        this.error = 'Выберите категорию номера'
        return
      }
      if (this.isCategoryUnavailable(this.selectedCategory)) {
        this.error = 'В выбранной категории нет свободных номеров на эти даты'
        return
      }
      if (this.maxGuests && this.guests.length > this.maxGuests) {
        this.error = `В выбранной категории максимум ${this.maxGuests} гостей. Удалите лишних гостей или выберите другую категорию.`
        return
      }
      this.submitting = true
      try {
        const payload = {
          arr_date: this.arrDate,
          dep_date: this.depDate,
          room_category_id: this.selectedCategoryId,
          email: this.email,
          phone: this.phone,
          city: this.city,
          guests: this.guests.map((g) => ({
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
          this.$router.push(`/booking/${encodeURIComponent(code)}`)
        } else {
          this.$router.push('/')
        }
      } catch (err) {
        this.error = err.message || 'Не удалось создать заявку'
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>
