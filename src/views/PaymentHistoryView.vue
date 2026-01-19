<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
    <!-- Navigation -->
    <nav class="bg-white/5 backdrop-blur-xl border-b border-white/10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                </svg>
              </div>
              <span class="text-xl font-bold text-white">Komite Sekolah</span>
            </div>
          </div>
          
          <div class="flex items-center space-x-4">
            <div class="text-right">
              <p class="text-sm text-white font-medium">{{ user?.name }}</p>
              <p v-if="!isAdmin" class="text-xs text-slate-400">NIS: {{ user?.nis }}</p>
            </div>
            <div class="relative">
              <button 
                @click="showDropdown = !showDropdown"
                class="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all"
              >
                {{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}
              </button>
              
              <!-- Dropdown -->
              <div 
                v-if="showDropdown"
                class="absolute right-0 mt-2 w-48 bg-slate-800 rounded-xl shadow-lg border border-white/10 py-2 z-50"
              >
                <router-link 
                  to="/change-password"
                  class="flex items-center px-4 py-2 text-sm text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path>
                  </svg>
                  Ubah Password
                </router-link>
                <button 
                  @click="handleLogout"
                  class="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors"
                >
                  <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                  </svg>
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-white mb-2">Riwayat Pembayaran</h1>
        <p class="text-slate-400">Selamat datang, {{ user?.name }}!</p>
      </div>

      <!-- Virtual Account Card -->
      <div class="bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-2xl p-6 mb-8 border border-cyan-500/30">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <p class="text-slate-400 text-sm mb-1">
              {{ isAdmin ? 'Nomor Induk Siswa (NIS)' : 'Virtual Account Number' }}
            </p>

            <!-- Admin search -->
            <div v-if="isAdmin" class="flex items-center space-x-3 pt-2 md:pt-0">
              <input v-model="searchNIS" @keyup.enter="searchByNIS" placeholder="Masukkan NIS"
                class="px-3 py-2 bg-slate-800 rounded-lg text-white w-64 mr-2" />
              <button @click="searchByNIS" :disabled="!searchNIS || loading" class="px-3 py-2 bg-cyan-500 rounded-lg text-white">
                Cari
              </button>
              <button v-if="selectedStudent" @click="clearSelection" class="px-3 py-2 bg-white/10 rounded-lg text-white ml-2">
                Reset
              </button>
            </div>

            <div class="flex items-center space-x-3 mt-3">
              <div>
                <p v-if="isAdmin && selectedStudent" class="text-sm text-slate-300">{{ selectedStudent.name }} — NIS: {{ selectedStudent.nis }}</p>
                <p v-if="!isAdmin" class="text-3xl font-bold text-white tracking-wider">{{ serverVirtualAccount }}</p>
              </div>
              <button 
                v-if="serverVirtualAccount && !isAdmin"
                @click="copyVA"
                class="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
                title="Salin nomor VA"
              >
                <svg v-if="!copied" class="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
                <svg v-else class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </button>
            </div>

            <p v-if="!isAdmin" class="text-slate-500 text-sm mt-2">Gunakan nomor ini untuk melakukan pembayaran</p>
            <p v-if="searchError" class="text-sm text-rose-400 mt-2">{{ searchError }}</p>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Total Pembayaran</p>
              <p class="text-2xl font-bold text-white mt-1">{{ formatCurrency(totalPembayaran) }}</p>
            </div>
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>


        <div class="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Jumlah Transaksi</p>
              <p class="text-2xl font-bold text-white mt-1">{{ paymentHistory.length }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Payment History Table -->
      <div class="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div class="p-6 border-b border-white/10">
          <h2 class="text-lg font-semibold text-white">Daftar Transaksi</h2>
        </div>
        <div v-if="isAdmin && selectedStudent?.id" class="flex items-center px-6 pt-6 pb-0">
          <button @click="openAddModal()" class="ml-auto px-4 py-2 bg-white/10 hover:bg-white/20 rounded-md text-sm text-white">Tambah</button>
        </div>
        
        <!-- Table / Loading / Error / Empty states -->
        <div class="p-6">
          <div v-if="loading" class="p-12 text-center text-slate-400">Memuat riwayat pembayaran...</div>
          <div v-else-if="error" class="p-6 text-center text-red-400">Terjadi error: {{ error }}</div>
          <div v-else-if="paymentHistory.length > 0" class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="bg-white/5">
                  <th class="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">No</th>
                  <th class="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tanggal Pembayaran</th>
                  <th class="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Nominal</th>
                  <th v-if="isAdmin" class="px-6 py-4 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5">
                <tr v-for="(payment, index) in paymentHistory" :key="payment.id" class="hover:bg-white/5 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{{ index + 1 }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-white">{{ formatDate(payment.tanggal) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">{{ formatCurrency(payment.nominal) }}</td>
                  <td v-if="isAdmin" class="px-6 py-4 whitespace-nowrap text-sm text-center flex gap-2">
                    <button @click="openEditModal(payment)" class="flex-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-md text-sm text-white">Edit</button>
                    <button @click="openDeleteModal(payment)" class="flex-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-md text-sm text-red-500">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="p-12 text-center">
            <div class="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
              </svg>
            </div>
            <p class="text-slate-400">
              <span>Belum ada riwayat pembayaran</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Edit Payment Modal -->
      <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-slate-800 rounded-2xl p-6 w-full max-w-lg border border-white/10">
          <h3 class="text-lg font-semibold text-white mb-4">Edit Pembayaran</h3>
          <div class="space-y-3">
            <div>
              <label class="text-sm text-slate-300">Tanggal</label>
              <div class="relative">
                <input ref="editDateInput" v-model="editForm.tanggal" type="date" class=" mt-1 w-full px-3 py-2 pr-10 bg-slate-900 rounded-md text-white" />
                <button type="button" @click="focusEditDate" aria-label="Open date picker" class="date-icon absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 z-30 pointer-events-auto w-8 h-8 flex items-center justify-center">                </button>
              </div>
            </div>
            <div>
              <label class="text-sm text-slate-300">Nominal</label>
              <input v-model.number="editForm.nominal" type="number" min="0" class="mt-1 w-full px-3 py-2 bg-slate-900 rounded-md text-white" />
            </div>
            <div>
              <label class="text-sm text-slate-300">Keterangan (opsional)</label>
              <textarea v-model="editForm.keterangan" rows="2" class="mt-1 w-full px-3 py-2 bg-slate-900 rounded-md text-white"></textarea>
            </div>
            <p v-if="editError" class="text-sm text-rose-400">{{ editError }}</p>
          </div>
          <div class="mt-6 flex gap-2 justify-end space-x-2">
            <button @click="closeEditModal" class="px-4 py-2 bg-white/10 rounded-md text-white">Batal</button>
            <button @click="submitEdit" :disabled="editLoading" class="px-4 py-2 bg-cyan-500 rounded-md text-white">
              <span v-if="!editLoading">Simpan</span>
              <span v-else>Memproses...</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Add Payment Modal -->
      <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-slate-800 rounded-2xl p-6 w-full max-w-lg border border-white/10">
          <h3 class="text-lg font-semibold text-white mb-4">Tambah Pembayaran</h3>

          <div class="space-y-3">
            <div>
              <label class="text-sm text-slate-300">Tanggal</label>
              <div class="relative">
                <input
                  ref="addDateInput"
                  v-model="addForm.tanggal"
                  type="date"
                  class="mt-1 w-full px-3 py-2 pr-10 bg-slate-900 rounded-md text-white"
                />
                <button
                  type="button"
                  @click="focusAddDate"
                  aria-label="Open date picker"
                  class="date-icon absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 z-30 pointer-events-auto w-8 h-8 flex items-center justify-center">
                </button>
              </div>
            </div>

            <div>
              <label class="text-sm text-slate-300">Nominal</label>
              <input
                v-model.number="addForm.nominal"
                type="number"
                min="0"
                class="mt-1 w-full px-3 py-2 bg-slate-900 rounded-md text-white"
              />
            </div>

            <div>
              <label class="text-sm text-slate-300">Keterangan (opsional)</label>
              <textarea
                v-model="addForm.keterangan"
                rows="2"
                class="mt-1 w-full px-3 py-2 bg-slate-900 rounded-md text-white">
              </textarea>
            </div>

            <p v-if="addError" class="text-sm text-rose-400">{{ addError }}</p>
          </div>

          <div class="mt-6 flex justify-end gap-2">
            <button
              @click="closeAddModal"
              class="px-4 py-2 bg-white/10 rounded-md text-white">
              Batal
            </button>

            <button
              @click="submitAdd"
              :disabled="addLoading"
              class="px-4 py-2 bg-cyan-500 rounded-md text-white">
              <span v-if="!addLoading">Simpan</span>
              <span v-else>Memproses...</span>
            </button>
          </div>
        </div>
      </div>


      <!-- Delete Payment Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="bg-slate-800 rounded-2xl p-6 w-full max-w-lg border border-white/10">
          <h3 class="text-lg font-semibold text-white mb-4">Hapus Pembayaran</h3>
          <div class="space-y-3">
            <div>
              <label class="text-sm text-slate-300">Apakah Anda yakin ingin menghapus data pembayaran ini?</label>
            </div>
            <p v-if="deleteError" class="text-sm text-rose-400">{{ deleteError }}</p>
          </div>
          <div class="mt-6 flex justify-end space-x-2">
            <button @click="closeDeleteModal" class="px-4 py-2 bg-white/10 rounded-md text-white">Batal</button>
            <button @click="submitDelete" :disabled="deleteLoading" class="px-4 py-2 bg-cyan-500 rounded-md text-white">
              <span v-if="!deleteLoading">Hapus</span>
              <span v-else>Memproses...</span>
            </button>
          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import api, { authService } from '../services/api'

const router = useRouter()
const user = computed(() => authService.getUser())
const showDropdown = ref(false)
const copied = ref(false)

// Edit payment (admin)
const showEditModal = ref(false)
const editLoading = ref(false)
const editError = ref('')
const editForm = ref({ payment_id: 0, tanggal: '', nominal: 0, keterangan: '' })

// Hapus payment (admin)
const showDeleteModal = ref(false)
const deleteLoading = ref(false)
const deleteError = ref('')
const deleteForm = ref({ payment_id: 0, tanggal: '', nominal: 0, keterangan: '' })

// Tambah payment (admin)
const showAddModal = ref(false)
const addLoading = ref(false)
const addError = ref('')
const addForm = ref({ payment_id: 0, tanggal: '', nominal: 0, keterangan: '' })

// Simple helper: convert various date formats to YYYY-MM-DD for <input type="date">
const toISODate = (s) => {
  if (!s) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0,10)
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (m) return `${m[3]}-${m[2]}-${m[1]}`
  const d = new Date(s)
  if (!isNaN(d)) return d.toISOString().slice(0,10)
  return ''
}

const openEditModal = (payment) => {
  editError.value = ''
  editForm.value.payment_id = payment.id
  editForm.value.tanggal = toISODate(payment.tanggal)
  editForm.value.nominal = payment.nominal
  editForm.value.keterangan = payment.keterangan || ''
  showEditModal.value = true
}

const openAddModal = () => {
  addError.value = ''
  addForm.value = {
    tanggal: '',
    nominal: 0,
    keterangan: ''
  }
  showAddModal.value = true
}

const openDeleteModal = (payment) => {
  deleteError.value = ''
  deleteForm.value.payment_id = payment.id
  showDeleteModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editError.value = ''
}
const closeDeleteModal = () => {
  showDeleteModal.value = false
  deleteError.value = ''
}

const closeAddModal = () => {
  showAddModal.value = false
  addError.value = ''
}

const editDateInput = ref(null)
const focusEditDate = () => {
  editDateInput.value && editDateInput.value.focus()
}

const submitAdd = async () => {
  addLoading.value = true
  try {
    const payload = {
      user_id: selectedStudent.value?.id,
      tanggal: addForm.value.tanggal,
      nominal: addForm.value.nominal,
      keterangan: addForm.value.keterangan
    }

    const res = await api.post('/admin/payments', payload)
    const created = res.data

    // normalize date for display
    created.tanggal = toISODate(created.tanggal)

    // langsung push ke tabel
    paymentHistory.value.unshift(created)

    recalcTotal()
    closeAddModal()
  } catch (err) {
    console.error('Failed to add payment:', err)
    addError.value = err.response?.data?.error || 'Gagal menambah pembayaran'
  } finally {
    addLoading.value = false
  }
}

const submitEdit = async () => {
  if (!editForm.value.payment_id) {
    editError.value = 'payment_id is required'
    return
  }
  editLoading.value = true
  editError.value = ''
  try {
    const payload = {
      payment_id: editForm.value.payment_id,
      tanggal: editForm.value.tanggal,
      nominal: editForm.value.nominal,
      keterangan: editForm.value.keterangan || ''
    }

    const res = await api.put('/admin/payments/edit', payload)
    const updated = res.data

    // Update payment in the list
    const idx = paymentHistory.value.findIndex(p => p.id === editForm.value.payment_id)
    if (idx !== -1) {
      updated.tanggal = toISODate(updated.tanggal)
      paymentHistory.value[idx] = updated
    }

    recalcTotal()
    closeEditModal()
  } catch (err) {
    console.error('Failed to update payment:', err)
    editError.value = err.response?.data?.error || 'Gagal mengupdate pembayaran'
  } finally {
    editLoading.value = false
  }
}

const submitDelete = async () => {
  if (!deleteForm.value.payment_id) {
    deleteError.value = 'payment_id is required'
    return
  }
  deleteLoading.value = true
  try {
    const param = { payment_id: deleteForm.value.payment_id }
    const res = await api.delete('/admin/payments/delete', { params: param });
    const idx = paymentHistory.value.findIndex(p => p.id === deleteForm.value.payment_id)
    if (idx !== -1) paymentHistory.value.splice(idx, 1)
    recalcTotal()
    closeDeleteModal()
  } catch (err) {
    console.error('Failed to delete payment:', err)
    deleteError.value = err.response?.data?.error || 'Gagal menghapus pembayaran'
  } finally {
    deleteLoading.value = false
  }
}

// Server-provided virtual account (no client-side generation)
const serverVirtualAccount = ref('')
const loading = ref(false)
const error = ref('')
const searchError = ref('')

// Admin helpers
const isAdmin = computed(() => user.value?.role === 'admin')
const searchNIS = ref('')
const selectedStudent = ref(null)

// Total pembayaran (sum of payments)
const totalPembayaran = ref(0)

// Payment history (fetched from API)
const paymentHistory = ref([])

// Calculate total pembayaran from history
const recalcTotal = () => {
  totalPembayaran.value = paymentHistory.value
    .reduce((sum, p) => sum + (p.nominal || 0), 0)
}

const clearSelection = async () => {
  // Reset search and results — do not auto-load data for admin
  searchNIS.value = ''
  error.value = ''
  searchError.value = ''
  selectedStudent.value = null
  serverVirtualAccount.value = ''
  paymentHistory.value = []
  totalPembayaran.value = 0
}

const searchByNIS = async () => {
  if (!searchNIS.value) return
  loading.value = true
  error.value = ''
  searchError.value = ''
  try {
    const res = await api.get('/admin/payments/by-nis', { params: { nis: searchNIS.value } })
    const data = res.data
    if (!isAdmin.value) serverVirtualAccount.value = data.virtual_account || ''
    paymentHistory.value = data.payments || []
    // errors are cleared at the start of the search; no additional action needed here
    recalcTotal()
    selectedStudent.value = data.user || { name: '', nis: searchNIS.value }
  } catch (err) {
    console.error('Failed to search by NIS:', err)
    const status = err.response?.status
    const serverErr = err.response?.data?.error
    if (status === 404) {
      // server says resource not found (prefer HTTP status over message text)
      searchError.value = 'NIS tidak ditemukan'
      error.value = ''
    } else {
      searchError.value = ''
      error.value = serverErr || 'Gagal mencari user atau riwayat pembayaran'
    }
    paymentHistory.value = []
    serverVirtualAccount.value = ''
    totalPembayaran.value = 0
    selectedStudent.value = null
  } finally {
    loading.value = false
  }
}

const handleLogout = () => {
  authService.logout()
  router.push('/login')
}

const copyVA = async () => {
  try {
    await navigator.clipboard.writeText(serverVirtualAccount.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

// Fetch payment history and VA from API
const fetchPaymentHistory = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('/payments/my-history')
    const data = res.data
    serverVirtualAccount.value = data.virtual_account || ''
    paymentHistory.value = data.payments || []
    recalcTotal()
  } catch (err) {
    console.error('Failed to fetch payment history:', err)
    error.value = err?.response?.data?.error || err.message || String(err)
    paymentHistory.value = []
    totalPembayaran.value = 0
  } finally {
    loading.value = false
  }
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

onMounted(() => {
  if (!isAdmin.value) {
    fetchPaymentHistory()
  }
})
</script>
