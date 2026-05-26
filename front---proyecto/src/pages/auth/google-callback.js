// src/pages/auth/google-callback.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { CircularProgress, Box, Typography } from '@mui/material'

const GoogleCallback = () => {
  const router = useRouter()
  const { token } = router.query

  useEffect(() => {
    if (token) {
      localStorage.setItem('accessToken', token)
      router.push('/inventario/inicio')
    }
  }, [token, router])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <CircularProgress size={60} />
      <Typography sx={{ mt: 3 }}>Iniciando sesión con Google...</Typography>
    </Box>
  )
}

GoogleCallback.authGuard = false
GoogleCallback.guestGuard = true

export default GoogleCallback