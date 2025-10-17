import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from '../components/Login'
import Signup from '../components/Signup'
import MusicPlayer from '../components/MusicPlayer'
import Browse from '../components/Browse'
import Callback from '../components/Callback'
import '../styles/home.css'

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [currentSong, setCurrentSong] = useState(null)
  const [playlist, setPlaylist] = useState([])

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    setIsAuthenticated(true)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('user')
  }

  const handleSongSelect = (song) => {
    setCurrentSong(song)
  }

  const handleAddToPlaylist = (song) => {
    if (!playlist.find(s => s.id === song.id)) {
      setPlaylist([...playlist, song])
    }
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <Routes>
          {/* Auth Routes */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
                <Navigate to="/browse" /> : 
                <Login onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/signup" 
            element={
              isAuthenticated ? 
                <Navigate to="/browse" /> : 
                <Signup onSignup={handleLogin} />
            } 
          />
          <Route 
            path="/callback" 
            element={<Callback />}
          />

          {/* Protected Routes */}
          <Route 
            path="/browse" 
            element={
              isAuthenticated ? 
                <Browse 
                  user={user} 
                  onLogout={handleLogout}
                  onSongSelect={handleSongSelect}
                  onAddToPlaylist={handleAddToPlaylist}
                  currentSong={currentSong}
                /> : 
                <Navigate to="/login" />
            } 
          />
          <Route 
            path="/player" 
            element={
              isAuthenticated ? 
                <MusicPlayer 
                  user={user} 
                  onLogout={handleLogout}
                  currentSong={currentSong}
                  playlist={playlist}
                  onSongSelect={handleSongSelect}
                /> : 
                <Navigate to="/login" />
            } 
          />

          {/* Default Route */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
                <Navigate to="/browse" /> : 
                <Navigate to="/login" />
            } 
          />
        </Routes>
      </div>
    </Router>
  )
}