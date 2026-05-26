// src/hooks/useAuth.js
import { useContext } from 'react'
import { AuthContext } from 'src/context/AuthContext'

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

// Función auxiliar para verificar permisos
export const useHasPermission = () => {
  const { user } = useAuth()
  
  const permissions = {
    // Dashboard
    canViewDashboard: () => ['super_admin', 'admin'].includes(user?.rol),
    
    // Productos
    canViewProducts: () => ['super_admin', 'admin', 'operativo'].includes(user?.rol),
    canCreateProduct: () => user?.rol === 'super_admin',
    canEditProduct: () => user?.rol === 'super_admin',
    canDeleteProduct: () => user?.rol === 'super_admin',
    
    // Movimientos
    canViewMovements: () => ['super_admin', 'admin'].includes(user?.rol),
    
    // Entradas/Salidas
    canCreateEntry: () => ['super_admin', 'operativo'].includes(user?.rol),
    canCreateExit: () => ['super_admin', 'operativo'].includes(user?.rol),
    canConfirmEntry: () => user?.rol === 'super_admin',
    canConfirmExit: () => user?.rol === 'super_admin',
    
    // Ubicaciones
    canManageLocations: () => user?.rol === 'super_admin',
    
    // Usuarios
    canManageUsers: () => user?.rol === 'super_admin',
    
    // Exportar
    canExport: () => user?.rol === 'super_admin',
  }
  
  return permissions
}