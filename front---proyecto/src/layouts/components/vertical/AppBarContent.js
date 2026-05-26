// src/layouts/components/vertical/AppBarContent.js
import { Box, Typography, Chip } from '@mui/material'
import { useAuth } from 'src/hooks/useAuth'

const AppBarContent = props => {
  const { user } = useAuth()
  
  const getRolColor = () => {
    switch (user?.rol) {
      case 'super_admin': return 'error'
      case 'admin': return 'warning'
      default: return 'info'
    }
  }
  
  const getRolLabel = () => {
    switch (user?.rol) {
      case 'super_admin': return 'Super Admin'
      case 'admin': return 'Administrador'
      default: return 'Operativo'
    }
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      {/* Logo y título - lado izquierdo */}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <img src='/images/logoFimlm.png' width='40' alt='Logo' style={{ marginRight: 8 }} />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Inventario FIMLM
        </Typography>
      </Box>

      {/* SOLO rol y nombre de usuario - nada más */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Chip
          label={getRolLabel()}
          color={getRolColor()}
          size="small"
          sx={{ fontWeight: 'bold' }}
        />
        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
          {user?.username || user?.email?.split('@')[0]}
        </Typography>
      </Box>
    </Box>
  )
}

export default AppBarContent