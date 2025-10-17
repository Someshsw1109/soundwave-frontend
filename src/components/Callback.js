import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Music } from 'lucide-react'
import spotifyService from '../services/spotifyService'

export default function Callback() {
  const navigate = useNavigate()

  useEffect(() => {
    const handleCallback = async () => {
      // Handle the callback from Spotify
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const error = params.get('error')

      if (error) {
        console.error('❌ Spotify auth error:', error)
        navigate('/login')
        return
      }

      if (code) {
        console.log('✅ Authorization code received, exchanging for access token...')
        // Exchange code for access token
        const token = await spotifyService.exchangeCodeForToken(code)
        
        if (token) {
          console.log('✅ Successfully authenticated with Spotify')
          navigate('/browse')
        } else {
          console.error('❌ Failed to exchange code for token')
          navigate('/login')
        }
      } else {
        navigate('/login')
      }
    }

    handleCallback()
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="text-center">
        <Music className="w-16 h-16 text-purple-500 mx-auto mb-4 animate-pulse" />
        <h1 className="text-2xl font-bold text-white mb-2">Authenticating...</h1>
        <p className="text-gray-400">Please wait while we connect to Spotify</p>
      </div>
    </div>
  )
}