//src/pages/inventario/inicio.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from 'src/hooks/useAuth'
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  Divider
} from '@mui/material'
import {
  Inventory as InventoryIcon,
  SwapHoriz as MovementsIcon,
  ArrowDownward as EntryIcon,
  ArrowUpward as ExitIcon,
  Category as ProductsIcon,
  AdminPanelSettings as AdminIcon,
  Engineering as OperativoIcon,
  Security as SuperAdminIcon
} from '@mui/icons-material'

const InicioView = () => {
  const { user } = useAuth()
  const router = useRouter()

  // Redirigir si no hay usuario
  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  if (!user) return null

  const getRolIcon = () => {
    switch (user.rol) {
      case 'super_admin': return <SuperAdminIcon sx={{ fontSize: 40, color: '#ef4444' }} />
      case 'admin': return <AdminIcon sx={{ fontSize: 40, color: '#f59e0b' }} />
      default: return <OperativoIcon sx={{ fontSize: 40, color: '#10b981' }} />
    }
  }

  const getRolNombre = () => {
    switch (user.rol) {
      case 'super_admin': return 'Super Administrador'
      case 'admin': return 'Administrador'
      default: return 'Operativo'
    }
  }

  const getRolColor = () => {
    switch (user.rol) {
      case 'super_admin': return '#ef4444'
      case 'admin': return '#f59e0b'
      default: return '#10b981'
    }
  }

  // Accesos según rol
  const accesos = {
    super_admin: [
      { titulo: 'Productos', descripcion: 'Gestionar inventario de productos', icono: <ProductsIcon />, ruta: '/inventario/productos', color: '#2563eb' },
      { titulo: 'Entradas', descripcion: 'Registrar entradas al inventario', icono: <EntryIcon />, ruta: '/inventario/entrada', color: '#10b981' },
      { titulo: 'Salidas', descripcion: 'Registrar salidas del inventario', icono: <ExitIcon />, ruta: '/inventario/salida', color: '#f59e0b' },
      { titulo: 'Movimientos', descripcion: 'Ver historial de movimientos', icono: <MovementsIcon />, ruta: '/inventario/movimientos', color: '#8b5cf6' }
    ],
    admin: [
      { titulo: 'Productos', descripcion: 'Consultar productos', icono: <ProductsIcon />, ruta: '/inventario/productos', color: '#2563eb' },
      { titulo: 'Movimientos', descripcion: 'Ver historial de movimientos', icono: <MovementsIcon />, ruta: '/inventario/movimientos', color: '#8b5cf6' }
    ],
    operativo: [
      { titulo: 'Entradas', descripcion: 'Registrar entradas', icono: <EntryIcon />, ruta: '/inventario/entrada', color: '#10b981' },
      { titulo: 'Salidas', descripcion: 'Registrar salidas', icono: <ExitIcon />, ruta: '/inventario/salida', color: '#f59e0b' },
      { titulo: 'Productos', descripcion: 'Consultar productos', icono: <ProductsIcon />, ruta: '/inventario/productos', color: '#2563eb' }
    ]
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Tarjeta de bienvenida */}
      <Paper sx={{ p: 4, mb: 4, textAlign: 'center', bgcolor: '#f8fafc' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <Avatar sx={{ width: 80, height: 80, bgcolor: getRolColor(), mb: 2 }}>
            {getRolIcon()}
          </Avatar>
        </Box>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          ¡Bienvenido, {user.username}!
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tu rol actual es:{' '}
          <Typography component="span" color={getRolColor()} fontWeight="bold">
            {getRolNombre()}
          </Typography>
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {user.rol === 'super_admin' && 'Tienes acceso completo al sistema.'}
          {user.rol === 'admin' && 'Puedes consultar productos y movimientos.'}
          {user.rol === 'operativo' && 'Puedes registrar entradas y salidas.'}
        </Typography>
      </Paper>

      {/* Accesos rápidos */}
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        📋 Accesos Rápidos
      </Typography>

      <Grid container spacing={3}>
        {accesos[user.rol].map((acceso, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6
                }
              }}
              onClick={() => router.push(acceso.ruta)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${acceso.color}20`, color: acceso.color }}>
                    {acceso.icono}
                  </Box>
                  <Typography variant="h6" fontWeight="bold">
                    {acceso.titulo}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {acceso.descripcion}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Información adicional solo para super_admin */}
      {user.rol === 'super_admin' && (
        <>
          <Divider sx={{ my: 4 }} />
          <Typography variant="h5" gutterBottom>
            📊 Resumen Rápido
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <InventoryIcon sx={{ fontSize: 30, color: '#2563eb', mb: 1 }} />
                <Typography variant="h6">Gestión Completa</Typography>
                <Typography variant="caption" color="text.secondary">
                  Productos, ubicaciones, usuarios
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <EntryIcon sx={{ fontSize: 30, color: '#10b981', mb: 1 }} />
                <Typography variant="h6">Entradas/Salidas</Typography>
                <Typography variant="caption" color="text.secondary">
                  Control total de inventario
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <AdminIcon sx={{ fontSize: 30, color: '#ef4444', mb: 1 }} />
                <Typography variant="h6">Administración</Typography>
                <Typography variant="caption" color="text.secondary">
                  Gestión de usuarios y permisos
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  )
}

export default InicioView