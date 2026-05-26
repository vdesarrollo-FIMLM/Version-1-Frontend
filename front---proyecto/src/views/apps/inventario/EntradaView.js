import { useState, useEffect, useRef } from 'react'
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  MenuItem,
  IconButton,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Alert,
  Snackbar,
  CircularProgress,
  Chip,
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
  Checkbox,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  FormHelperText
} from '@mui/material'
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Camera as CameraIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  LocationOn as LocationIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon
} from '@mui/icons-material'
import { entradasService } from 'src/services/inventario/entradas.service'
import QRScannerModal from './components/QRScannerModal'
import { useAuth } from 'src/hooks/useAuth'
import { usePermissions } from 'src/hooks/usePermissions'


const EntradaView = () => {
  const { user } = useAuth()
  const { canCreateEntry, isSuperAdmin } = usePermissions()
  const canConfirmEntry = isSuperAdmin

  // Estado principal
  const [productosSeleccionados, setProductosSeleccionados] = useState([])
  const [entradasPendientes, setEntradasPendientes] = useState([])
  const [ultimasEntradas, setUltimasEntradas] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [detalleModalOpen, setDetalleModalOpen] = useState(false)
  const [detalleEntrada, setDetalleEntrada] = useState(null)
  const [selectedEntradas, setSelectedEntradas] = useState([])
  const [confirmacionEnProceso, setConfirmacionEnProceso] = useState(false)
  const [ubicacionesDisponibles, setUbicacionesDisponibles] = useState([])
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState('ALMACEN_GENERAL')
  const [cargandoUbicaciones, setCargandoUbicaciones] = useState(false)
  const [showUbicacionSelector, setShowUbicacionSelector] = useState(false)
  const [productoActual, setProductoActual] = useState(null)


  // Formulario
  const [formData, setFormData] = useState({
    motivo: 'Compra',
    origen_nombre: '',
    ubicacion: '',
    notas: '',
    fecha: new Date().toISOString().slice(0, 16)
  })

  const motivos = ['Compra', 'Donación', 'Devolución', 'Traslado', 'Ajuste de Inventario', 'Otro']

  // Cargar historial al iniciar
  useEffect(() => {
    cargarUltimasEntradas()
  }, [])

  const cargarUltimasEntradas = async () => {
    try {
      const entradas = await entradasService.getUltimasEntradas(10)
      setUltimasEntradas(entradas)
    } catch (error) {
      console.error('Error cargando historial:', error)
    }
  }
  
    // Cargar ubicaciones disponibles para un producto
const cargarUbicacionesProducto = async (productoId) => {
  setCargandoUbicaciones(true)
  try {
    const response = await fetch(`http://localhost:8000/api/productos/${productoId}/con-ubicaciones`)
    const data = await response.json()
    console.log('📍 Ubicaciones cargadas:', data)
    
    if (data && data.ubicaciones) {
      // Asegurar que no haya duplicados
      const ubicacionesUnicas = data.ubicaciones.filter((ub, index, self) => 
        index === self.findIndex(u => u.ubicacion === ub.ubicacion)
      )
      setUbicacionesDisponibles(ubicacionesUnicas)
    } else {
      setUbicacionesDisponibles([])
    }
  } catch (error) {
    console.error('Error cargando ubicaciones:', error)
    setUbicacionesDisponibles([])
  } finally {
    setCargandoUbicaciones(false)
  }
}
  // Búsqueda de productos
  const handleSearch = async () => {
    if (!searchTerm.trim()) return
    
    try {
    const results = await entradasService.buscarProducto(searchTerm)
    console.log('🔍 Resultados de búsqueda:', results)
    results.forEach(p => {
      console.log(`  - ${p.nombre}: código=${p.codigo}, id=${p.id}`)
    })
    setSearchResults(results)
    setShowSearchResults(true)
  } catch (error) {
    setSnackbar({ open: true, message: 'Error al buscar producto', severity: 'error' })
  }
}

  const handleSelectProduct = async (producto) => {
  console.log('🟢 Producto seleccionado:', producto)
  console.log('  - Código del producto:', producto.codigo)  
  console.log('  - ObjectId:', producto.id)
  

  setUbicacionesDisponibles([])
  // Cargar ubicaciones disponibles para este producto
  await cargarUbicacionesProducto(producto.codigo)
  
  const codigoProducto = producto.codigo
  
  // Ubicación seleccionada (se usará la que elija el usuario en el Select)
  const ubicacion = ubicacionSeleccionada || 'ALMACEN_GENERAL'
  
  const existente = productosSeleccionados.find(p => p.producto_id === codigoProducto && p.ubicacion === ubicacion)
  
  if (existente) {
    setProductosSeleccionados(prev =>
      prev.map(p =>
        p.producto_id === codigoProducto && p.ubicacion === ubicacion 
          ? { ...p, cantidad: p.cantidad + 1 } 
          : p
      )
    )
    const msgUbicacion = ubicacion ? ` en ${ubicacion}` : ''
    setSnackbar({ open: true, message: `${producto.nombre}: +1 unidad${msgUbicacion}`, severity: 'success' })
  } else {
    setProductosSeleccionados(prev => [
      ...prev,
      {
        producto_id: codigoProducto,
        producto_nombre: producto.nombre,
        producto_codigo: producto.codigo,
        ubicacion: ubicacion,
        cantidad: 1,
        stock_actual: producto.stock_actual
      }
    ])
    const msgUbicacion = ubicacion ? ` (${ubicacion})` : ''
    setSnackbar({ open: true, message: `${producto.nombre} agregado a la lista${msgUbicacion}`, severity: 'success' })
  }
  
  setProductoActual(producto)
  setShowUbicacionSelector(true)
  setSearchTerm('')
  setShowSearchResults(false)
}

  const handleUpdateCantidad = (index, nuevaCantidad) => {
  setProductosSeleccionados(prev =>
    prev.map((p, i) => {
      if (i === index) {
        // Permitir string vacío temporalmente
        if (nuevaCantidad === '') {
          return { ...p, cantidad: '' }
        }
        // Asegurar que sea número válido
        let cantidad = typeof nuevaCantidad === 'number' ? nuevaCantidad : parseInt(nuevaCantidad, 10)
        if (isNaN(cantidad) || cantidad < 1) {
          cantidad = 1
        }
        return { ...p, cantidad: cantidad }
      }
      return p
    })
  )
}
const handleConfirmarUbicacion = (ubicacion) => {
  const producto = productoActual
  if (!producto) return
  
  const codigoProducto = producto.codigo
  
  // Verificar si ya existe el mismo producto con la misma ubicación
  const existente = productosSeleccionados.find(p => 
    p.producto_id === codigoProducto && p.ubicacion === ubicacion
  )
  
  if (existente) {
    // Si existe, aumentar cantidad
    setProductosSeleccionados(prev =>
      prev.map(p =>
        p.producto_id === codigoProducto && p.ubicacion === ubicacion 
          ? { ...p, cantidad: p.cantidad + 1 } 
          : p
      )
    )
    setSnackbar({ open: true, message: `${producto.nombre}: +1 unidad en ${ubicacion}`, severity: 'success' })
  } else {
    // Verificar si ya existe el mismo producto en otra ubicación
    const existeEnOtraUbicacion = productosSeleccionados.find(p => p.producto_id === codigoProducto)
    
    if (existeEnOtraUbicacion) {
      // Si ya existe en otra ubicación, preguntar si quiere agregar como item separado
      const confirmar = window.confirm(
        `El producto "${producto.nombre}" ya está en la lista con ubicación "${existeEnOtraUbicacion.ubicacion}".\n\n` +
        `¿Deseas agregar otra línea con ubicación "${ubicacion}"?`
      )
      if (!confirmar) {
        setShowUbicacionSelector(false)
        setProductoActual(null)
        return
      }
    }
    
    // Agregar nuevo producto con la ubicación seleccionada
    setProductosSeleccionados(prev => [
      ...prev,
      {
        producto_id: codigoProducto,
        producto_nombre: producto.nombre,
        producto_codigo: producto.codigo,
        ubicacion: ubicacion,
        cantidad: 1,
        stock_actual: producto.stock_actual
      }
    ])
    setSnackbar({ open: true, message: `${producto.nombre} agregado a la lista (${ubicacion})`, severity: 'success' })
  }
  
  setShowUbicacionSelector(false)
  setProductoActual(null)
  setUbicacionesDisponibles([])  // Limpiar ubicaciones
}
  const handleRemoveProducto = (index) => {
    const producto = productosSeleccionados[index]
    setProductosSeleccionados(prev => prev.filter((_, i) => i !== index))
    setSnackbar({ open: true, message: `${producto.nombre} eliminado de la lista`, severity: 'info' })
  }

  const handleClearLista = () => {
    if (productosSeleccionados.length > 0) {
      setProductosSeleccionados([])
      setSnackbar({ open: true, message: 'Lista de productos limpiada', severity: 'info' })
    }
  }

  // Agregar a entradas pendientes
  const handleAgregarAListaPendientes = () => {
  if (productosSeleccionados.length === 0) {
    setSnackbar({ open: true, message: '❌ Selecciona al menos un producto', severity: 'error' })
    return
  }
  
  if (!formData.origen_nombre.trim()) {
    setSnackbar({ open: true, message: '❌ Ingresa el proveedor/donante', severity: 'error' })
    return
  }
  
  // Verificar que todos los productos tengan ubicación
  const productosSinUbicacion = productosSeleccionados.filter(p => !p.ubicacion)
  if (productosSinUbicacion.length > 0) {
    setSnackbar({ open: true, message: `❌ Los siguientes productos no tienen ubicación asignada: ${productosSinUbicacion.map(p => p.producto_nombre).join(', ')}`, severity: 'error' })
    return
  }
  
  const totalUnidades = productosSeleccionados.reduce((sum, p) => sum + p.cantidad, 0)
  
  const nuevaEntrada = {
    id: Date.now(),
    tipo: productosSeleccionados.length === 1 ? 'individual' : 'multiple',
    productos: productosSeleccionados.map(p => ({
      producto_id: p.producto_id,
      producto_nombre: p.producto_nombre,
      producto_codigo: p.producto_codigo,
      ubicacion: p.ubicacion,
      cantidad: p.cantidad,
      stock_actual: p.stock_actual
    })),
    total_productos: productosSeleccionados.length,
    total_unidades: totalUnidades,
    motivo: formData.motivo,
    origen_nombre: formData.origen_nombre,
    notas: formData.notas,
    fecha: formData.fecha
  }
  
  console.log('✅ Nueva entrada pendiente:', nuevaEntrada)
  
  setEntradasPendientes(prev => [...prev, nuevaEntrada])
  setProductosSeleccionados([])
  setSnackbar({ open: true, message: `✅ Entrada agregada a pendientes`, severity: 'success' })
}

  const handleEliminarEntradaPendiente = (index) => {
  const entrada = entradasPendientes[index]
  if (window.confirm(`¿Eliminar esta entrada de ${entrada.productos?.length || 1} producto(s)?`)) {
    setEntradasPendientes(prev => prev.filter((_, i) => i !== index))
    setSnackbar({ open: true, message: 'Entrada eliminada de la lista', severity: 'success' })
  }
}
const handleLimpiarListaPendientes = () => {
  if (entradasPendientes.length === 0) {
    setSnackbar({ open: true, message: 'No hay entradas pendientes para limpiar', severity: 'info' })
    return
  }
  
  if (window.confirm(`¿Eliminar todas las ${entradasPendientes.length} entrada(s) pendientes?`)) {
    setEntradasPendientes([])
    setSnackbar({ open: true, message: 'Lista de entradas limpiada', severity: 'success' })
  }
}
const handleToggleSelect = (id) => {
  setSelectedEntradas(prev => 
    prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
  )
}

const handleSelectAll = () => {
  if (selectedEntradas.length === entradasPendientes.length) {
    setSelectedEntradas([])
  } else {
    setSelectedEntradas(entradasPendientes.map(e => e.id))
  }
}
  const handleVerDetalleEntrada = (entrada) => {
    setDetalleEntrada(entrada)
    setDetalleModalOpen(true)
  }

  // registrar entrada

const handleRegistrarEntradas = async () => {
  // Determinar qué entradas registrar
  let entradasARegistrar = []
  let mensajeConfirmacion = ''
  
  if (selectedEntradas.length > 0) {
    // Registrar solo las seleccionadas
    entradasARegistrar = entradasPendientes.filter(e => selectedEntradas.includes(e.id))
    mensajeConfirmacion = `¿Registrar ${entradasARegistrar.length} entrada(s) seleccionada(s)?`
  } else {
    // Registrar todas
    entradasARegistrar = entradasPendientes
    mensajeConfirmacion = `¿Registrar todas las ${entradasPendientes.length} entrada(s) pendientes?`
  }
  
  if (entradasARegistrar.length === 0) {
    setSnackbar({ open: true, message: 'No hay entradas pendientes para registrar', severity: 'warning' })
    return
  }

  const totalUnidades = entradasARegistrar.reduce((sum, e) => sum + e.total_unidades, 0)
  mensajeConfirmacion = `¿Registrar ${entradasARegistrar.length} entrada(s) con un total de ${totalUnidades} unidades?`
  
  if (!window.confirm(mensajeConfirmacion)) return
  
  setLoading(true)
  
  try {
    for (let i = 0; i < entradasARegistrar.length; i++) {
      const entrada = entradasARegistrar[i]
      console.log(`\n🔵 === PROCESANDO ENTRADA ${i+1} ===`)
      
      if (entrada.tipo === 'multiple') {
        const data = {
          productos: entrada.productos.map(p => ({
            producto_id: p.producto_id,
            cantidad: p.cantidad,
            ubicacion: p.ubicacion
          })),
          tipo_origen: entrada.motivo?.toLowerCase().includes('donación') ? 'donacion' :
                      entrada.motivo?.toLowerCase().includes('compra') ? 'compra' :
                      entrada.motivo?.toLowerCase().includes('devolución') ? 'devolucion' :
                      entrada.motivo?.toLowerCase().includes('traslado') ? 'traslado' : 'ajuste',
          origen_nombre: entrada.origen_nombre,
          ubicacion: producto.ubicacion,
          observaciones: entrada.notas || '',
          usuario: 'admin'
        }
        await entradasService.registrarEntradaMultiple(data)
      } else {
        const producto = entrada.productos[0]
        console.log('📍 Ubicación a enviar:', producto.ubicacion)
        const data = {
          producto_id: producto.producto_id,
          tipo: 'entrada',
          cantidad: producto.cantidad,
          motivo: entrada.motivo,
          tipo_origen: entrada.motivo?.toLowerCase().includes('donación') ? 'donacion' :
                      entrada.motivo?.toLowerCase().includes('compra') ? 'compra' :
                      entrada.motivo?.toLowerCase().includes('devolución') ? 'devolucion' :
                      entrada.motivo?.toLowerCase().includes('traslado') ? 'traslado' : 'ajuste',
          origen_nombre: entrada.origen_nombre,
          ubicacion: producto.ubicacion,
          notas: entrada.notas || '',
          usuario: 'admin'
        }
        await entradasService.registrarEntrada(data)
      }
    }
    
    setSnackbar({ open: true, message: `✅ ${entradasARegistrar.length} entrada(s) registrada(s) exitosamente`, severity: 'success' })
    
    // Eliminar SOLO las registradas de la lista
    setEntradasPendientes(prev => prev.filter(e => !entradasARegistrar.some(er => er.id === e.id)))
    setSelectedEntradas([])
    await cargarUltimasEntradas()
    
  } catch (error) {
    console.error('❌ ERROR COMPLETO:', error)
    let errorMsg = 'Error al registrar entradas'
    if (error.response?.data?.detail) {
      errorMsg = error.response.data.detail
    } else if (error.message) {
      errorMsg = error.message
    }
    setSnackbar({ open: true, message: errorMsg, severity: 'error' })
  } finally {
    setLoading(false)
  }
}

  const handleScan = async (codigo) => {
    try {
      const results = await entradasService.buscarProducto(codigo)
      
      if (results.length === 0) {
        if (window.confirm(`El código "${codigo}" no existe. ¿Deseas crear un nuevo producto?`)) {
          window.location.href = `/inventario/productos/crear?codigo=${encodeURIComponent(codigo)}`
        }
        return
      }
      
      if (results.length === 1) {
        handleSelectProduct(results[0])
      } else {
        setSearchResults(results)
        setShowSearchResults(true)
      }
    } catch (error) {
      setSnackbar({ open: true, message: 'Error al buscar producto', severity: 'error' })
    }
  }

  const totalUnidadesSeleccionadas = productosSeleccionados.reduce((sum, p) => {
  const cantidad = typeof p.cantidad === 'number' ? p.cantidad : (parseInt(p.cantidad, 10) || 0)
  return sum + cantidad
}, 0)
  const totalPendientes = entradasPendientes.length
  const totalUnidadesPendientes = entradasPendientes.reduce((sum, e) => sum + e.total_unidades, 0)

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            📥 Entrada de Productos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registra la entrada de productos al inventario
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<CameraIcon />}
            onClick={() => setScannerOpen(true)}
          >
            Escanear Entrada
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={cargarUltimasEntradas}
          >
            Actualizar
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Columna Izquierda - Formulario */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            {/* Búsqueda de productos */}
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SearchIcon /> Buscar Producto
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Ingresa código o nombre del producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
              <Button variant="contained" onClick={handleSearch}>
                Buscar
              </Button>
            </Box>
            
            {/* Resultados de búsqueda */}
            {showSearchResults && searchResults.length > 0 && (
              <Paper sx={{ mb: 2, maxHeight: 300, overflow: 'auto' }}>
                {searchResults.map((producto) => (
                  <ListItem
                    key={producto.id}
                    component="div" 
                    onClick={() => handleSelectProduct(producto)}
                    sx={{ '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer' }}
                  >
                    <ListItemText
                      primary={producto.nombre}
                      secondary={`${producto.codigo} • Stock: ${producto.stock_actual}`}
                    />
                  </ListItem>
                ))}
              </Paper>
            )}
            
            {showSearchResults && searchResults.length === 0 && searchTerm && (
              <Alert severity="info" sx={{ mb: 2 }}>
                No se encontraron productos
              </Alert>
            )}
            
            {/* Productos Seleccionados */}
            {productosSeleccionados.length > 0 && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'primary.50', borderRadius: 2, border: '1px solid', borderColor: 'primary.main' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    📦 Productos para esta entrada
                  </Typography>
                  <Chip label={productosSeleccionados.length} size="small" color="primary" />
                </Box>
                
                {productosSeleccionados.map((producto, index) => (
  <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
    <Box sx={{ flex: 1 }}>
      <Typography variant="body2" fontWeight="medium">{producto.producto_nombre}</Typography>
      <Typography variant="caption" color="text.secondary">{producto.codigo}</Typography>
      {/* ✅ AGREGAR ESTE CHIP PARA MOSTRAR LA UBICACIÓN */}
      <Chip 
        label={producto.ubicacion || 'Sin ubicación'} 
        size="small" 
        color="primary" 
        variant="outlined"
        sx={{ ml: 1, mt: 0.5 }}
      />
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <TextField
        type="number"
        size="small"
        value={producto.cantidad === 0 ? '' : producto.cantidad}
        onChange={(e) => {
          const value = e.target.value
          
          if (value === '') {
            handleUpdateCantidad(index, '')
            return
          }
          
          if (/^\d+$/.test(value)) {
            const numValue = parseInt(value, 10)
            if (numValue >= 1) {
              handleUpdateCantidad(index, numValue)
            }
          }
        }}
        onBlur={() => {
          const currentValue = producto.cantidad
          if (currentValue === '' || currentValue === 0 || currentValue < 1) {
            handleUpdateCantidad(index, 1)
          }
        }}
        sx={{ width: 80 }}
        inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', style: { textAlign: 'center' } }}
      />
      <Typography variant="body2">unid.</Typography>
      <IconButton size="small" color="error" onClick={() => handleRemoveProducto(index)}>
        <DeleteIcon />
      </IconButton>
    </Box>
  </Box>
))}
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2">Total unidades: <strong>{totalUnidadesSeleccionadas}</strong></Typography>
                  <Button size="small" color="error" onClick={handleClearLista}>
                    Limpiar todo
                  </Button>
                </Box>
              </Box>
            )}
            
            <Divider sx={{ my: 3 }} />
            
            {/* Detalles de la Entrada */}
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              ✏️ Detalles de la Entrada
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Motivo de Entrada *"
                  value={formData.motivo}
                  onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                >
                  {motivos.map((m) => (
                    <MenuItem key={m} value={m}>{m}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Proveedor / Donante / Tercero *"
                  value={formData.origen_nombre}
                  onChange={(e) => setFormData({ ...formData, origen_nombre: e.target.value })}
                  placeholder="Ej: Proveedor XYZ, Donante ABC"
                />
              </Grid>
                            
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Notas Adicionales"
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  placeholder="Observaciones, número de factura, etc."
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Fecha de Entrada"
                  value={formData.fecha}
                  onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                />
              </Grid>
            </Grid>
            
            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAgregarAListaPendientes}
                disabled={productosSeleccionados.length === 0}
              >
                Agregar a la Lista
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setProductosSeleccionados([])
                  setFormData({
                    ...formData,
                    origen_nombre: '',
                    ubicacion: '',
                    notas: '',
                    fecha: new Date().toISOString().slice(0, 16)
                  })
                }}
              >
                Limpiar
              </Button>
            </Box>
          </Paper>
        </Grid>
        
        {/* Columna Derecha - Lista de Entradas Pendientes */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    📋 Entradas Pendientes
    <Chip label={totalPendientes} size="small" color="primary" />
  </Typography>
  
  <Box sx={{ display: 'flex', gap: 1 }}>
    {entradasPendientes.length > 0 && (
      <Button
        size="small"
        variant="outlined"
        onClick={handleSelectAll}
        disabled={loading}
      >
        {selectedEntradas.length === entradasPendientes.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
      </Button>
    )}
    
    {selectedEntradas.length > 0 && (
      <Button
        size="small"
        variant="contained"
        color="success"
        startIcon={<SaveIcon />}
        onClick={handleRegistrarEntradas}
        disabled={loading || !isSuperAdmin}
      >
        Registrar {selectedEntradas.length} seleccionada(s)
      </Button>
    )}
  </Box>
</Box>
            
            {entradasPendientes.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  No hay entradas pendientes
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Agrega productos usando el formulario
                </Typography>
              </Box>
            ) : (
              <>
                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
  {entradasPendientes.map((entrada, index) => (
    <Paper key={entrada.id} sx={{ mb: 2, p: 2, bgcolor: entrada.tipo === 'multiple' ? 'info.50' : 'grey.50' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        {/* CHECKBOX para seleccionar */}
        <Checkbox
          checked={selectedEntradas.includes(entrada.id)}
          onChange={() => handleToggleSelect(entrada.id)}
          disabled={confirmacionEnProceso || loading}
        />
        
        {/* Contenido existente */}
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {entrada.tipo === 'multiple' ? '📦 Entrada Múltiple' : '📦 ' + entrada.productos[0].producto_nombre}
            {entrada.tipo === 'multiple' && (
              <Chip label={`${entrada.total_productos} prod.`} size="small" />
            )}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            🏢 {entrada.origen_nombre} • 📍 {entrada.ubicacion || 'Sin ubicación'}
          </Typography>
          {entrada.tipo === 'multiple' && (
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              📦 {entrada.productos.map(p => `${p.producto_nombre} (${p.cantidad})`).join(', ').substring(0, 60)}...
            </Typography>
          )}
        </Box>
        
        {/* Botones existentes */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip label={`${entrada.total_unidades} unid.`} size="small" color="success" />
          <IconButton size="small" onClick={() => handleVerDetalleEntrada(entrada)}>
            <VisibilityIcon />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => handleEliminarEntradaPendiente(index)}>
            <DeleteIcon />
          </IconButton>
        </Box>
      </Box>
    </Paper>
  ))}
</List>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography variant="body2">
                      Productos: <strong>{totalPendientes}</strong>
                    </Typography>
                    <Typography variant="body2">
                      Unidades: <strong>{totalUnidadesPendientes}</strong>
                    </Typography>
                    <Typography variant="body2">
                      Proveedor: <strong>{entradasPendientes.length === 1 ? entradasPendientes[0].origen_nombre : 'Varios'}</strong>
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={handleLimpiarListaPendientes}
                    >
                      Limpiar Todo
                    </Button>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                      onClick={handleRegistrarEntradas}
                      disabled={entradasPendientes.length === 0 || loading || !isSuperAdmin}
                    >
                      {loading ? 'Registrando...' : 'Registrar Entradas (Solo Super Admin)'}
                    </Button>
                  </Box>
                </Box>
              </>
            )}
          </Paper>
          
          {/* Historial de Últimas Entradas */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              🕐 Últimas Entradas
            </Typography>
            
            {ultimasEntradas.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography color="text.secondary">No hay entradas registradas</Typography>
              </Box>
            ) : (
              <List dense>
                {ultimasEntradas.map((mov) => (
                  <ListItem key={mov.id} divider>
                    <ListItemText
                      primary={mov.producto?.nombre || 'Producto'}
                      secondary={`${new Date(mov.fecha_movimiento).toLocaleString()} • +${mov.cantidad} unid.`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
      
      {/* Modal de Escáner */}
      <QRScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleScan}
      />
      
      {/* Modal de Detalle de Entrada */}
      <Dialog open={detalleModalOpen} onClose={() => setDetalleModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Detalle de Entrada
          <IconButton
            sx={{ position: 'absolute', right: 8, top: 8 }}
            onClick={() => setDetalleModalOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {detalleEntrada && (
            <>
              <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2"><strong>Proveedor:</strong> {detalleEntrada.origen_nombre}</Typography>
                <Typography variant="body2"><strong>Motivo:</strong> {detalleEntrada.motivo}</Typography>
                <Typography variant="body2"><strong>Fecha:</strong> {new Date(detalleEntrada.fecha).toLocaleString()}</Typography>
                {detalleEntrada.notas && <Typography variant="body2"><strong>Notas:</strong> {detalleEntrada.notas}</Typography>}
                {/* Resumen de ubicaciones */}
                <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>Ubicaciones involucradas:</strong>{' '}
                {[...new Set(detalleEntrada.productos.map(p => p.ubicacion || 'Sin ubicación'))].join(', ')}
                </Typography>
              </Box>
              
              <Typography variant="subtitle1" gutterBottom>Productos:</Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Producto</TableCell>
                      <TableCell>Código</TableCell>
                      <TableCell>Ubicación</TableCell>
                      <TableCell align="right">Cantidad</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {detalleEntrada.productos.map((p, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{p.producto_nombre}</TableCell>
                        <TableCell>{p.producto_codigo}</TableCell>
                        <TableCell>
                        <Chip 
                          label={p.ubicacion || 'No especificada'} 
                          size="small" 
                          color={p.ubicacion === 'ALMACEN_GENERAL' ? 'default' : 'primary'}
                          variant={p.ubicacion === 'ALMACEN_GENERAL' ? 'outlined' : 'filled'}
                          icon={p.ubicacion !== 'ALMACEN_GENERAL' ? <LocationIcon /> : undefined}
                        />
                     </TableCell>
                     <TableCell align="right">{p.cantidad}</TableCell>
                     </TableRow>
                    ))}
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell colSpan={2}><strong>Total</strong></TableCell>
                      <TableCell align="right"><strong>{detalleEntrada.total_unidades}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetalleModalOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
      {/* Modal de selección de ubicación */}
{/* Modal de selección de ubicación */}
<Dialog open={showUbicacionSelector} onClose={() => {
  setShowUbicacionSelector(false)
  setProductoActual(null)
  setUbicacionesDisponibles([])
}} maxWidth="sm" fullWidth>
  <DialogTitle>
    Seleccionar ubicación para {productoActual?.nombre}
  </DialogTitle>
  <DialogContent>
    <Box sx={{ mt: 2 }}>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Stock disponible por ubicación:
      </Typography>
      {ubicacionesDisponibles.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No hay ubicaciones disponibles.
          <Button 
            size="small" 
            sx={{ ml: 2 }}
            onClick={() => {
              setShowUbicacionSelector(false)
              router.push(`/inventario/productos/${productoActual?.id}`)
              setProductoActual(null)
              setUbicacionesDisponibles([])
            }}
          >
            Gestionar Ubicaciones
          </Button>
        </Alert>
      ) : (
        <List>
          <ListItem 
            button
            onClick={() => handleConfirmarUbicacion('ALMACEN_GENERAL')}
          >
            <ListItemText 
              primary="🏠 ALMACEN GENERAL"
              secondary="Ubicación por defecto para nuevas entradas"
            />
          </ListItem>
          {ubicacionesDisponibles.map((ub) => (
            <ListItem 
              key={ub.ubicacion}
              button
              onClick={() => handleConfirmarUbicacion(ub.ubicacion)}
            >
              <ListItemText 
                primary={`📍 ${ub.ubicacion}`}
                secondary={`Stock disponible: ${ub.stock_disponible || ub.stock_fisico} unidades`}
              />
              <Chip 
                label={`${ub.stock_fisico} unid.`} 
                size="small" 
                color="primary"
                variant="outlined"
              />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => {
      setShowUbicacionSelector(false)
      setProductoActual(null)
      setUbicacionesDisponibles([])
    }}>Cancelar</Button>
  </DialogActions>
</Dialog>
      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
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

export default EntradaView