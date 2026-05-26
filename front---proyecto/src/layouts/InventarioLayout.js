// src/layouts/InventarioLayout.js
import { Box, Container, AppBar, Toolbar, Typography, Button } from '@mui/material'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuth } from 'src/hooks/useAuth'
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown'

const InventarioLayout = ({ children }) => {
  const router = useRouter()
  const { user } = useAuth()
  
  // Definir menús con roles
  const allMenuItems = [
    { path: '/inventario/inicio', label: 'Inicio', roles: ['super_admin', 'admin', 'operativo'] },
    { path: '/inventario/productos', label: 'Productos', roles: ['super_admin', 'admin', 'operativo'] },
    { path: '/inventario/entrada', label: 'Entradas', roles: ['super_admin', 'operativo'] },
    { path: '/inventario/salida', label: 'Salidas', roles: ['super_admin', 'operativo'] },
    { path: '/inventario/movimientos', label: 'Movimientos', roles: ['super_admin', 'admin'] },
    { path: '/inventario/dashboard', label: 'Dashboard', roles: ['super_admin', 'admin'] },
    { path: '/inventario/usuarios', label: 'Usuarios', roles: ['super_admin'] }
  ]
  
  // Filtrar menús según el rol del usuario
  const menuItems = allMenuItems.filter(item => 
    !user || item.roles.includes(user.rol)
  )
  
  const isActive = (path) => router.pathname === path
  
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Inventario FIMLM
          </Typography>
          
          {menuItems.map((item) => (
            <Button
              key={item.path}
              color="inherit"
              component={Link}
              href={item.path}
              sx={{
                bgcolor: isActive(item.path) ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
              }}
            >
              {item.label}
            </Button>
          ))}
          
          <UserDropdown />
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  )
}

export default InventarioLayout