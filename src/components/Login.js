import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Music } from 'lucide-react'
import spotifyService from '../services/spotifyService'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSpotifyLogin = () => {
    try {
      spotifyService.redirectToSpotifyLogin()
    } catch (err) {
      setError('Failed to redirect to Spotify. Please try again.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Mock API call - Replace with your actual backend
      if (!email || !password) {
        setError('Please fill in all fields')
        setLoading(false)
        return
      }

      if (!email.includes('@')) {
        setError('Please enter a valid email')
        setLoading(false)
        return
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Mock successful login
      const userData = {
        id: Math.random().toString(36).substr(2, 9),
        email: email,
        name: email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        token: 'mock-jwt-token-' + Date.now()
      }

      onLogin(userData)
      navigate('/browse')
    } catch (err) {
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <Music className="w-8 h-8 text-purple-500 mr-2" />
          <h1 className="text-3xl font-bold text-white">SoundWave</h1>
        </div>

        <h2 className="text-2xl font-bold text-white mb-6 text-center">Welcome Back</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 text-red-200 rounded-md text-sm">
            {error}
          </div>
        )}

        {/* Spotify Login Button */}
        <button
          type="button"
          onClick={handleSpotifyLogin}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-md transition-colors mb-6 flex items-center justify-center"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm5.5 17.5c-.2.3-.6.4-.9.2-2.5-1.5-5.7-1.9-9.4-1c-.4 0-.7.2-.8.6-.1.4.2.7.6.8 4 1.1 7.5.6 10.2 1.2.3.1.7 0 .8-.3.2-.4 0-.8-.3-.9zm1.5-3.3c-.3.4-.8.5-1.2.2-2.8-1.7-7-2.3-10.3-1.2-.4.2-.9 0-1.1-.4s0-.9.4-1.1c3.7-1.2 8.3-.6 11.4 1.3.3.2.5.7.2 1.2zm.2-3.5c-3.3-2-8.8-2.2-12 1.2-.3.2-.7.1-1-.1-.3-.3-.1-.7.1-1 3.5-3.6 9.4-3.4 13 1.1.3.2.3.7 0 1-.2.3-.6.3-.9.1z" />
          </svg>
          Login with Spotify
        </button>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gray-800 text-gray-400">or continue with email</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
            <div className="flex items-center bg-gray-700 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-purple-500">
              <Mail className="w-5 h-5 text-gray-500 mr-2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <div className="flex items-center bg-gray-700 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-purple-500">
              <Lock className="w-5 h-5 text-gray-500 mr-2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-2 rounded-md transition-colors mt-6"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Signup Link */}
        <p className="text-center text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-purple-400 hover:text-purple-300 font-semibold">
            Sign up
          </Link>
        </p>

        {/* Demo Credentials */}
        <div className="mt-8 p-4 bg-gray-700 rounded-md">
          <p className="text-xs text-gray-300 mb-2"><strong>Demo Credentials:</strong></p>
          <p className="text-xs text-gray-400">Email: demo@example.com</p>
          <p className="text-xs text-gray-400">Password: any password</p>
        </div>
      </div>
    </div>
  )
}