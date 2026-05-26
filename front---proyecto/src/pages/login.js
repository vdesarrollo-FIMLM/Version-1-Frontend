// src/pages/login.js
import { useState } from 'react'
import { 
  Box, Button, TextField, Typography, Paper, Alert, 
  Container, CircularProgress, Divider 
} from '@mui/material'
import { useAuth } from 'src/hooks/useAuth'

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, loginWithGoogle } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(email, password)
    
    if (!result.success) {
      setError(result.error)
    }
    
    setLoading(false)
  }

  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Paper sx={{ p: 4, width: '100%' }}>
        <Typography variant="h4" align="center" gutterBottom>
          Inventario FIMLM
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 4 }}>
          Iniciar Sesión
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* BOTÓN DE GOOGLE */}
        <Button
          fullWidth
          variant="outlined"
          onClick={loginWithGoogle}
          sx={{ 
            mb: 2, 
            py: 1.5,
            borderColor: '#4285f4',
            color: '#4285f4',
            '&:hover': {
              borderColor: '#357ae8',
              backgroundColor: 'rgba(66, 133, 244, 0.04)'
            }
          }}
          startIcon={
            <img 
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
              alt="Google" 
              style={{ width: 20, height: 20 }}
            />
          }
        >
          Ingresar con Google
        </Button>

        <Divider sx={{ my: 3 }}>o</Divider>

        {/* FORMULARIO DE EMAIL */}
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            type="email"
            label="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            margin="normal"
            required
            autoComplete="email"
            placeholder="ejemplo@fundacionmarialuisa.org"
          />
          <TextField
            fullWidth
            type="password"
            label="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            margin="normal"
            required
            autoComplete="current-password"
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{ mt: 3 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Ingresar con correo'}
          </Button>
        </form>

        <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 3, display: 'block' }}>
          Credenciales de prueba:<br />
          Super Admin: v.desarrollo@fundacionmarialuisa.org / admin123<br />
          {/* Agrega más credenciales según tengas en tu DB */}
        </Typography>
      </Paper>
    </Container>
  )
}

LoginPage.authGuard = false
LoginPage.guestGuard = true

export default LoginPage