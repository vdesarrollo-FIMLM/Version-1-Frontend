import { useState, useRef } from 'react'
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

const CrearProductoView = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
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
    
    // Solo permitir imágenes
    if (!file.type.startsWith('image/')) {
      setSnackbar({ open: true, message: 'Solo se permiten archivos de imagen', severity: 'error' })
      return
    }
    
    // Limitar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setSnackbar({ open: true, message: 'La imagen no debe superar los 5MB', severity: 'error' })
      return
    }
    
    setUploadingImage(true)
    try {
      // Previsualizar imagen localmente
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imagen_url: reader.result }))
      }
      reader.readAsDataURL(file)
      
      // Subir al backend solo si ya existe el producto (cuando se edita)
      // Para creación, la imagen se subirá después de crear el producto
      
    } catch (error) {
      setSnackbar({ open: true, message: 'Error al cargar imagen', severity: 'error' })
    } finally {
      setUploadingImage(false)
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, imagen_url: '' }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      // Primero crear el producto
      const nuevoProducto = await productosService.create(formData)
      
      // Si es Souvenir y tiene imagen, subirla después
      if (isSouvenir && formData.imagen_url && formData.imagen_url.startsWith('data:image')) {
        // Convertir base64 a blob y subir
        const blob = dataURLtoBlob(formData.imagen_url)
        const archivo = new File([blob], `souvenir_${nuevoProducto.codigo}.jpg`, { type: 'image/jpeg' })
        
        const formDataImagen = new FormData()
        formDataImagen.append('archivo', archivo)
        
        await productosService.subirImagen(nuevoProducto.id, archivo)
      }
      
      setSnackbar({ open: true, message: 'Producto creado exitosamente', severity: 'success' })
      
      setTimeout(() => {
        router.push('/inventario/productos')
      }, 1500)
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.detail || 'Error al crear producto', 
        severity: 'error' 
      })
    } finally {
      setLoading(false)
    }
  }

  // Función auxiliar para convertir dataURL a Blob
  const dataURLtoBlob = (dataURL) => {
    const arr = dataURL.split(',')
    const mime = arr[0].match(/:(.*?);/)[1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }
    return new Blob([u8arr], { type: mime })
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
          Crear Nuevo Producto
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
                placeholder="Ej: PROD-001"
                helperText="Código único del producto (puede ser código de barras o QR)"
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
                placeholder="Ej: Laptop HP EliteBook"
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
                placeholder="Descripción detallada del producto"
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
                        src={formData.imagen_url} 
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
                helperText="Cuando el stock baja de este valor, se mostrará alerta"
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
                placeholder="Ej: Estante A-1, Bodega Principal"
              />
            </Grid>

            {/* Botones */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => router.push('/inventario/productos')}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Guardar Producto'}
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

export default CrearProductoView