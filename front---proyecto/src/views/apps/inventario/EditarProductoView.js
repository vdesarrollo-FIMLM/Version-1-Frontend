import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  MenuItem,
  Snackbar,
  Alert,
  CircularProgress,
  Divider,
  Avatar,
  IconButton
} from '@mui/material'
import { 
  ArrowBack as ArrowBackIcon, 
  Save as SaveIcon, 
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon 
} from '@mui/icons-material'
import { productosService } from 'src/services/inventario/productos.service'

const EditarProductoView = () => {
  const router = useRouter()
  const { id } = router.query
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const fileInputRef = useRef(null)
  
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: 'General',
    precio_unitario: 0,
    stock_actual: 0,
    stock_minimo: 5,
    ubicacion: '',
    imagen_url: ''
  })

  const categorias = [
    'General',
    'ALIMENTOS',
    'ASEO',
    'A.HUMANITARIA',
    'A.TECNICAS',
    'BOLSAS PLASTICAS',
    'CAMISETAS VOLUNTARIOS',
    'DIRECCION NACIONAL',
    'F.PRODUCTIVAS',
    'JUGUETERIA',
    'HOGAR',
    'KIT DE INVIERNO',
    'MUEBLES',
    'PAÑALES ACCESORIOS BEBE',
    'PAÑAL ADULTO',
    'PIÑATERIA',
    'ROPA Y CALZADO',
    'HORMY',
    'UNIFORMES',
    'UTILES ESCOLARES Y OTROS',
    'VIVIENDAS',
    'KIT ESCOLARES',
    'SOUVENIR'
  ]

  const isSouvenir = formData.categoria === 'SOUVENIR'

  useEffect(() => {
    if (id) {
      cargarProducto()
    }
  }, [id])

  const cargarProducto = async () => {
    setLoading(true)
    try {
      const producto = await productosService.getById(id)
      if (producto) {
        setFormData({
          codigo: producto.codigo || '',
          nombre: producto.nombre || '',
          descripcion: producto.descripcion || '',
          categoria: producto.categoria || 'General',
          precio_unitario: producto.precio_unitario || 0,
          stock_actual: producto.stock_actual || 0,
          stock_minimo: producto.stock_minimo || 5,
          ubicacion: producto.ubicacion || '',
          imagen_url: producto.imagen_url || ''
        })
      } else {
        setSnackbar({ open: true, message: 'Producto no encontrado', severity: 'error' })
        setTimeout(() => router.push('/inventario/productos'), 1500)
      }
    } catch (error) {
      setSnackbar({ open: true, message: 'Error al cargar producto', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'precio_unitario' || name === 'stock_actual' || name === 'stock_minimo' 
        ? parseFloat(value) || 0 
        : value
    }))
  }

  const handleImageSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    if (!file.type.startsWith('image/')) {
      setSnackbar({ open: true, message: 'Solo se permiten archivos de imagen', severity: 'error' })
      return
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setSnackbar({ open: true, message: 'La imagen no debe superar los 5MB', severity: 'error' })
      return
    }
    
    setUploadingImage(true)
    try {
      // Previsualizar
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imagen_url: reader.result }))
      }
      reader.readAsDataURL(file)
      
      // Subir al backend
      await productosService.subirImagen(id, file)
      setSnackbar({ open: true, message: 'Imagen subida exitosamente', severity: 'success' })
      
    } catch (error) {
      setSnackbar({ open: true, message: 'Error al subir imagen', severity: 'error' })
    } finally {
      setUploadingImage(false)
    }
  }

  const handleRemoveImage = async () => {
    if (window.confirm('¿Eliminar esta imagen?')) {
      setUploadingImage(true)
      try {
        await productosService.eliminarImagen(id)
        setFormData(prev => ({ ...prev, imagen_url: '' }))
        setSnackbar({ open: true, message: 'Imagen eliminada', severity: 'success' })
      } catch (error) {
        setSnackbar({ open: true, message: 'Error al eliminar imagen', severity: 'error' })
      } finally {
        setUploadingImage(false)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    
    try {
      await productosService.update(id, formData)
      setSnackbar({ open: true, message: 'Producto actualizado exitosamente', severity: 'success' })
      
      setTimeout(() => {
        router.push('/inventario/productos')
      }, 1500)
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Error al actualizar producto', 
        severity: 'error' 
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/inventario/productos')}
        >
          Volver
        </Button>
        <Typography variant="h4" fontWeight="bold">
          Editar Producto
        </Typography>
      </Box>

      {/* Form */}
      <Paper sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Código */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Código"
                name="codigo"
                value={formData.codigo}
                onChange={handleChange}
                disabled
                helperText="El código no puede ser modificado"
              />
            </Grid>

            {/* Nombre */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
              />
            </Grid>

            {/* Descripción */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descripción"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                multiline
                rows={3}
              />
            </Grid>

            {/* Categoría */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Categoría"
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
              >
                {categorias.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Imagen - Solo para Souvenir */}
            {isSouvenir && (
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Imagen del Souvenir
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {formData.imagen_url ? (
                    <>
                      <Avatar 
                        src={formData.imagen_url.startsWith('data:') ? formData.imagen_url : `http://localhost:8000${formData.imagen_url}`}
                        sx={{ width: 80, height: 80, borderRadius: 2 }}
                        variant="rounded"
                      />
                      <IconButton color="error" onClick={handleRemoveImage} disabled={uploadingImage}>
                        <DeleteIcon />
                      </IconButton>
                    </>
                  ) : (
                    <Button
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                    >
                      {uploadingImage ? 'Subiendo...' : 'Seleccionar Imagen'}
                    </Button>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={handleImageSelect}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Formatos: JPG, PNG, GIF (máx. 5MB)
                  </Typography>
                </Box>
              </Grid>
            )}

            {/* Precio */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Precio Unitario"
                name="precio_unitario"
                value={formData.precio_unitario}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <Typography>$</Typography>,
                }}
                step="0.01"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Información de Inventario
                </Typography>
              </Divider>
            </Grid>

            {/* Stock Actual */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Stock Actual"
                name="stock_actual"
                value={formData.stock_actual}
                onChange={handleChange}
                InputProps={{ inputProps: { min: 0 } }}
              />
            </Grid>

            {/* Stock Mínimo */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Stock Mínimo"
                name="stock_minimo"
                value={formData.stock_minimo}
                onChange={handleChange}
                InputProps={{ inputProps: { min: 0 } }}
              />
            </Grid>

            {/* Ubicación */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Ubicación"
                name="ubicacion"
                value={formData.ubicacion}
                onChange={handleChange}
              />
            </Grid>

            {/* Botones */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => router.push('/inventario/productos')}
                  disabled={saving}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  )
}

export default EditarProductoView