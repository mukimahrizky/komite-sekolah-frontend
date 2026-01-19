import { createRouter, createWebHistory } from 'vue-router'
import { authService } from '../services/api'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/change-password',
    name: 'ChangePassword',
    component: () => import('../views/ChangePasswordView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/payment-history',
    name: 'PaymentHistory',
    component: () => import('../views/PaymentHistoryView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = authService.isAuthenticated()
  const mustChangePassword = authService.mustChangePassword()

  // Redirect to login if not authenticated
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
    return
  }

  // Redirect to payment history if already authenticated and trying to access login
  if (to.meta.requiresGuest && isAuthenticated) {
    if (mustChangePassword) {
      next('/change-password')
    } else {
      next('/payment-history')
    }
    return
  }

  // Force change password if needed
  if (isAuthenticated && mustChangePassword && to.name !== 'ChangePassword') {
    next('/change-password')
    return
  }

  next()
})

export default router

