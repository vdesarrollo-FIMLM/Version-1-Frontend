// src/hooks/usePermissions.js
import { useAuth } from './useAuth'

export const usePermissions = () => {
  const { user } = useAuth()

  // Definir todos los permisos según el rol
  const hasPermission = (permission) => {
    if (!user) return false

    const permissions = {
      // Super Admin tiene todos los permisos
      super_admin: [
        // Productos
        'create_product', 'delete_product', 'edit_product', 'view_products',
        // Movimientos
        'view_movements', 'confirm_entries', 'confirm_exits',
        // Dashboard
        'view_dashboard',
        // Usuarios
        'manage_users',
        // Entradas/Salidas
        'create_entry', 'create_exit',
        // Ubicaciones
        'manage_locations',
        // Exportar
        'export_data'
      ],
      // Admin solo puede ver
      admin: [
        'view_products', 'view_movements', 'view_dashboard'
      ],
      // Operativo solo puede crear entradas/salidas y ver productos
      operativo: [
        'view_products', 'create_entry', 'create_exit'
      ]
    }

    return permissions[user.rol]?.includes(permission) || false
  }

  // Funciones específicas para facilitar el uso
  const canViewProducts = () => hasPermission('view_products')
  const canCreateProduct = () => hasPermission('create_product')
  const canEditProduct = () => hasPermission('edit_product')
  const canDeleteProduct = () => hasPermission('delete_product')
  const canViewMovements = () => hasPermission('view_movements')
  const canViewDashboard = () => hasPermission('view_dashboard')
  const canCreateEntry = () => hasPermission('create_entry')
  const canCreateExit = () => hasPermission('create_exit')
  const canManageUsers = () => hasPermission('manage_users')
  const canExport = () => hasPermission('export_data')

  return {
    hasPermission,
    canViewProducts,
    canCreateProduct,
    canEditProduct,
    canDeleteProduct,
    canViewMovements,
    canViewDashboard,
    canCreateEntry,
    canCreateExit,
    canManageUsers,
    canExport,
    // Información del rol
    isSuperAdmin: user?.rol === 'super_admin',
    isAdmin: user?.rol === 'admin',
    isOperativo: user?.rol === 'operativo'
  }
}