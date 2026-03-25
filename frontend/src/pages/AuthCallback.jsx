import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AuthCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { refreshUser } = useAuth()

  useEffect(() => {
    const token = params.get('token')
    const error = params.get('error')

    if (error) {
      toast.error('Erreur lors de la connexion Google')
      navigate('/login')
      return
    }

    if (token) {
      localStorage.setItem('immo_token', token)
      const rawUser = params.get('user')
      if (rawUser) {
        try {
          const user = JSON.parse(decodeURIComponent(rawUser))
          localStorage.setItem('immo_user', JSON.stringify(user))
        } catch {}
      }
      refreshUser().then(() => {
        toast.success('Connexion Google réussie !')
        navigate('/dashboard')
      })
    } else {
      navigate('/login')
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 size={36} className="animate-spin text-primary-500" />
      <p className="text-gray-600">Connexion en cours...</p>
    </div>
  )
}
