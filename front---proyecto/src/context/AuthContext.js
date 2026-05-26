// src/context/AuthContext.js
import { createContext, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import api from 'src/configs/axios'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me')
      setUser(response.data)
    } catch (error) {
      console.error('Error fetching user:', error)
      localStorage.removeItem('accessToken')
      delete api.defaults.headers.common['Authorization']
    } finally {
      setLoading(false)
    }
  }

  // ✅ MODIFICADO: login con email (no username)
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password })
      
      const { access_token, user: userData } = response.data
      localStorage.setItem('accessToken', access_token)
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      setUser(userData)
      
      // Redirigir según rol
      if (userData.rol === 'super_admin') {
        router.push('/inventario/dashboard')
      } else if (userData.rol === 'admin') {
        router.push('/inventario/movimientos')
      } else {
        router.push('/inventario/inicio')
      }
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Error de autenticación' 
      }
    }
  }

  // ✅ NUEVO: login con Google (para cuando lo implementes en backend)
  const loginWithGoogle = () => {
    // Redirigir al endpoint de Google de tu backend
    window.location.href = 'http://localhost:8000/api/auth/google'
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
    router.push('/login')
  }

  const hasPermission = (permission) => {
    if (!user) return false
    
    const permissions = {
      super_admin: ['create_product', 'delete_product', 'edit_product', 'confirm_entries', 'confirm_exits', 'view_movements', 'view_dashboard', 'manage_users', 'view_products'],
      admin: ['view_movements', 'view_dashboard'],
      operativo: ['create_entry', 'create_exit']
    }
    
    return permissions[user.rol]?.includes(permission) || false
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithGoogle, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}