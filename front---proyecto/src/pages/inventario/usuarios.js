// src/pages/inventario/usuarios.js
import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Avatar,
  Switch,
  FormControlLabel,
  Tooltip
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  PersonAdd as PersonAddIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  PowerSettingsNew as PowerIcon
} from '@mui/icons-material'
import { useAuth } from 'src/hooks/useAuth'
import api from 'src/configs/axios'

const UsuariosPage = () => {
  const { user } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    rol: 'operativo',
    password: '',
    confirmPassword: ''
  })

  // Verificar permisos - solo super_admin puede acceder
  if (user?.rol !== 'super_admin') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ maxWidth: 500, mx: 'auto' }}>
          No tienes permisos para acceder a esta página. Solo el Super Administrador puede gestionar usuarios.
        </Alert>
      </Box>
    )
  }

  // Cargar lista de usuarios
  const cargarUsuarios = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/admin/users')
      setUsuarios(response.data)
    } catch (err) {
      console.error('Error cargando usuarios:', err)
      setError(err.response?.data?.detail || 'Error al cargar usuarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  // Activar/Desactivar usuario
  const handleToggleActive = async (usuario) => {
    const newStatus = !usuario.is_active
    const action = newStatus ? 'activar' : 'desactivar'
    
    if (confirm(`¿Estás seguro de ${action} al usuario ${usuario.email}?`)) {
      setLoading(true)
      try {
        await api.put(`/admin/users/${usuario.id}`, {
          is_active: newStatus
        })
        setSuccess(`Usuario ${action}do exitosamente`)
        cargarUsuarios()
        setTimeout(() => setSuccess(''), 3000)
      } catch (err) {
        console.error('Error cambiando estado:', err)
        setError(err.response?.data?.detail || `Error al ${action} usuario`)
        setTimeout(() => setError(''), 3000)
      } finally {
        setLoading(false)
      }
    }
  }

  // Crear/Actualizar usuario
  const handleSubmit = async () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)
    try {
      if (editingUser) {
        // Actualizar usuario existente
        const updateData = {
          username: formData.username,
          rol: formData.rol
        }
        if (formData.password) {
          updateData.password = formData.password
        }
        await api.put(`/admin/users/${editingUser.id}`, updateData)
        setSuccess('Usuario actualizado exitosamente')
      } else {
        // Crear nuevo usuario
        await api.post('/admin/users', {
          email: formData.email,
          username: formData.username,
          rol: formData.rol,
          password: formData.password
        })
        setSuccess('Usuario creado exitosamente')
      }
      handleCloseDialog()
      cargarUsuarios()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Error guardando usuario:', err)
      setError(err.response?.data?.detail || 'Error al guardar usuario')
      setTimeout(() => setError(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  // Eliminar usuario
  const handleDelete = async (usuario) => {
    if (usuario.email === user?.email) {
      setError('No puedes eliminar tu propio usuario')
      setTimeout(() => setError(''), 3000)
      return
    }
    
    if (!confirm(`¿Estás seguro de eliminar al usuario ${usuario.email}? Esta acción no se puede deshacer.`)) return
    
    setLoading(true)
    try {
      await api.delete(`/admin/users/${usuario.id}`)
      setSuccess('Usuario eliminado exitosamente')
      cargarUsuarios()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Error eliminando usuario:', err)
      setError(err.response?.data?.detail || 'Error al eliminar usuario')
      setTimeout(() => setError(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  // Abrir diálogo para editar
  const handleEdit = (usuario) => {
    setEditingUser(usuario)
    setFormData({
      email: usuario.email,
      username: usuario.username || '',
      rol: usuario.rol,
      password: '',
      confirmPassword: ''
    })
    setOpenDialog(true)
  }

  // Abrir diálogo para crear
  const handleCreate = () => {
    setEditingUser(null)
    setFormData({
      email: '',
      username: '',
      rol: 'operativo',
      password: '',
      confirmPassword: ''
    })
    setOpenDialog(true)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingUser(null)
    setFormData({
      email: '',
      username: '',
      rol: 'operativo',
      password: '',
      confirmPassword: ''
    })
    setError('')
  }

  // Obtener color del rol
  const getRolColor = (rol) => {
    switch (rol) {
      case 'super_admin': return 'error'
      case 'admin': return 'warning'
      default: return 'info'
    }
  }

  // Obtener nombre del rol
  const getRolLabel = (rol) => {
    switch (rol) {
      case 'super_admin': return 'Super Administrador'
      case 'admin': return 'Administrador'
      default: return 'Operativo'
    }
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" fontWeight="bold">
          Administración de Usuarios
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Nuevo Usuario
        </Button>
      </Box>

      {/* Mensajes de éxito/error */}
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tabla de usuarios */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Usuario</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell><strong>Rol</strong></TableCell>
              <TableCell><strong>Estado</strong></TableCell>
              <TableCell><strong>Acciones</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && !usuarios.length ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : usuarios.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No hay usuarios registrados</Typography>
                </TableCell>
              </TableRow>
            ) : (
              usuarios.map((usuario) => (
                <TableRow 
                  key={usuario.id}
                  sx={{ 
                    bgcolor: !usuario.is_active ? 'action.disabledBackground' : 'inherit',
                    opacity: !usuario.is_active ? 0.7 : 1
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                        {(usuario.username || usuario.email?.[0] || 'U').toUpperCase()}
                      </Avatar>
                      <Typography>{usuario.username || usuario.email?.split('@')[0]}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{usuario.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={getRolLabel(usuario.rol)}
                      color={getRolColor(usuario.rol)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={usuario.is_active ? 'Activo' : 'Inactivo'}
                        color={usuario.is_active ? 'success' : 'default'}
                        size="small"
                        icon={usuario.is_active ? <CheckCircleIcon /> : <BlockIcon />}
                      />
                      <Tooltip title={usuario.is_active ? 'Desactivar usuario' : 'Activar usuario'}>
                        <IconButton
                          color={usuario.is_active ? 'warning' : 'success'}
                          onClick={() => handleToggleActive(usuario)}
                          size="small"
                          disabled={usuario.email === user?.email}
                        >
                          <PowerIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Editar usuario">
                      <IconButton
                        color="primary"
                        onClick={() => handleEdit(usuario)}
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    {usuario.email !== user?.email && (
                      <Tooltip title="Eliminar usuario">
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(usuario)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Estadísticas */}
      <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Chip
          label={`Total: ${usuarios.length}`}
          color="primary"
          variant="outlined"
        />
        <Chip
          label={`Activos: ${usuarios.filter(u => u.is_active).length}`}
          color="success"
          variant="outlined"
        />
        <Chip
          label={`Inactivos: ${usuarios.filter(u => !u.is_active).length}`}
          color="default"
          variant="outlined"
        />
      </Box>

      {/* Diálogo de crear/editar usuario */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            {!editingUser && (
              <TextField
                label="Correo electrónico"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                fullWidth
                required
                disabled={!!editingUser}
              />
            )}
            <TextField
              label="Nombre de usuario"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              fullWidth
              helperText="Opcional. Si no se proporciona, se usará la parte local del email"
            />
            <FormControl fullWidth>
              <InputLabel>Rol</InputLabel>
              <Select
                value={formData.rol}
                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                label="Rol"
              >
                <MenuItem value="super_admin">Super Administrador</MenuItem>
                <MenuItem value="admin">Administrador</MenuItem>
                <MenuItem value="operativo">Operativo</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={editingUser ? "Nueva contraseña (dejar vacío para no cambiar)" : "Contraseña"}
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              fullWidth
              required={!editingUser}
            />
            <TextField
              label="Confirmar contraseña"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              fullWidth
              required={!editingUser}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : (editingUser ? 'Actualizar' : 'Crear')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

// Proteger la página - solo autenticados pueden acceder
UsuariosPage.authGuard = true
UsuariosPage.guestGuard = false

export default UsuariosPage