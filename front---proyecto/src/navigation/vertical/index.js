// src/navigation/vertical/index.js

// Definir la navegación completa con roles
const allNavigation = [
  {
    title: 'Inicio',
    path: '/inventario/inicio',
    icon: 'mdi:home',
    roles: ['super_admin', 'admin', 'operativo']
  },
  {
    title: 'Dashboard',
    path: '/inventario/dashboard',
    icon: 'mdi:view-dashboard',
    roles: ['super_admin', 'admin']  // Solo super_admin y admin
  },
  {
    title: 'Productos',
    path: '/inventario/productos',
    icon: 'mdi:package-variant',
    roles: ['super_admin', 'admin', 'operativo']  // Todos pueden ver productos
  },
  {
    title: 'Entradas',
    path: '/inventario/entrada',
    icon: 'mdi:arrow-down-bold',
    roles: ['super_admin', 'operativo']  // Solo super_admin y operativo
  },
  {
    title: 'Salidas',
    path: '/inventario/salida',
    icon: 'mdi:arrow-up-bold',
    roles: ['super_admin', 'operativo']  // Solo super_admin y operativo
  },
  {
    title: 'Movimientos',
    path: '/inventario/movimientos',
    icon: 'mdi:swap-horizontal',
    roles: ['super_admin', 'admin']  // Solo super_admin y admin
  },
  {
    title: 'Usuarios',
    path: '/inventario/usuarios',
    icon: 'mdi:account-group',
    roles: ['super_admin']  // Solo super_admin
  }
]

// Función para obtener navegación filtrada por rol
const getNavigation = (userRole) => {
  if (!userRole) return []
  return allNavigation.filter(item => item.roles.includes(userRole))
}

export default getNavigation