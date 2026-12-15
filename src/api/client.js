import { useAuth } from '../stores/auth'

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const { state, clearAuth } = useAuth()
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (state.token && !headers.Authorization) {
    headers.Authorization = `Bearer ${state.token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    clearAuth()
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    const isHtml = /^\s*<(!doctype|html)/i.test(text)
    data = isHtml ? null : { message: text }
  }

  if (!response.ok) {
    const fieldErrors = data?.error?.errors || data?.errors
    const details = fieldErrors
      ? Object.entries(fieldErrors)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join('; ')
      : null
    const baseMessage = data?.error?.message || data?.message
    const errorMessage =
      (baseMessage && details ? `${baseMessage} (${details})` : details || baseMessage) ||
      `Ошибка запроса (${response.status})`
    const error = new Error(errorMessage)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  return []
}

export function unwrapItem(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload && !Array.isArray(payload.data)) {
    return payload.data
  }
  return payload
}

export const api = {
  login(login, password) {
    return request('/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
  },

  logout() {
    return request('/logout', { method: 'GET' })
  },

  getCategories() {
    return request('/category', { method: 'GET' })
  },

  getCategory(id) {
    return request(`/category/${encodeURIComponent(id)}`, { method: 'GET' })
  },

  async calculatePrice(arrDate, depDate, roomCategoryId) {
    try {
      return await request('/calculation', {
        method: 'POST',
        body: JSON.stringify({
          arr_date: arrDate,
          dep_date: depDate,
          room_category_id: Number(roomCategoryId),
        }),
      })
    } catch (err) {
      if (err.status === 405) {
        const params = new URLSearchParams({
          arr_date: arrDate,
          dep_date: depDate,
          room_category_id: String(roomCategoryId),
        })
        return request(`/calculation?${params.toString()}`, { method: 'GET' })
      }
      throw err
    }
  },

  createBooking(payload) {
    return request('/booking', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  getBooking(code) {
    return request(`/booking/${encodeURIComponent(code)}`, { method: 'GET' })
  },

  getBookings() {
    return request('/booking', { method: 'GET' })
  },

  updateBookingStatus(id, bookingStatusId) {
    return request(`/booking/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ booking_status_id: String(bookingStatusId) }),
    })
  },

  getUsers() {
    return request('/user', { method: 'GET' })
  },

  createUser(formData) {
    return request('/user', {
      method: 'POST',
      body: formData,
    })
  },

  dismissUser(id) {
    return request(`/user/${encodeURIComponent(id)}/to-dismiss`, { method: 'GET' })
  },

  getPrices() {
    return request('/price', { method: 'GET' })
  },

  createPrice(payload) {
    return request('/price', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updatePrice(id, value) {
    return request(`/price/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ value: String(value) }),
    })
  },
}
