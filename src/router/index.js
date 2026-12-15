import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuth } from '../stores/auth'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import AddBookingView from '../views/AddBookingView.vue'
import BookingView from '../views/BookingView.vue'
import CategoryView from '../views/CategoryView.vue'
import ManageView from '../views/ManageView.vue'
import AddManagerView from '../views/AddManagerView.vue'
import AddPriceView from '../views/AddPriceView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/add-booking', name: 'add-booking', component: AddBookingView },
  { path: '/booking/:code', name: 'booking', component: BookingView },
  { path: '/category/:id', name: 'category', component: CategoryView },
  { path: '/manage', name: 'manage', component: ManageView, meta: { requiresAuth: true } },
  { path: '/add-manager', name: 'add-manager', component: AddManagerView, meta: { requiresAuth: true } },
  { path: '/add-price', name: 'add-price', component: AddPriceView, meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to) => {
  const { isAuthenticated } = useAuth()
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { path: '/login' }
  }
  return true
})

export default router
