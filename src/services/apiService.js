const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

// Get token from localStorage
const getToken = () => localStorage.getItem('auth_token')

// Fetch with auth header
const fetchWithAuth = async (endpoint, options = {}) => {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'API Error')
  }

  return response.json()
}

// Auth APIs
export const authAPI = {
  register: (email, password, name) =>
    fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    }).then(r => r.json()),

  login: (email, password) =>
    fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then(r => r.json()),

  verify: () => fetchWithAuth('/auth/verify', { method: 'POST' })
}

// User APIs
export const userAPI = {
  getMe: () => fetchWithAuth('/user/me'),
  
  getUser: (userId) =>
    fetch(`${API_URL}/user/${userId}`).then(r => r.json()),

  updateProfile: (data) =>
    fetchWithAuth('/user/me', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  searchUsers: (query) =>
    fetch(`${API_URL}/user/search/${query}`).then(r => r.json())
}

// Playlist APIs
export const playlistAPI = {
  create: (name, description, isPublic) =>
    fetchWithAuth('/playlists', {
      method: 'POST',
      body: JSON.stringify({ name, description, isPublic })
    }),

  getUserPlaylists: (userId) =>
    fetch(`${API_URL}/playlists/user/${userId}`).then(r => r.json()),

  getPlaylist: (playlistId) =>
    fetch(`${API_URL}/playlists/${playlistId}`).then(r => r.json()),

  addTrack: (playlistId, track) =>
    fetchWithAuth(`/playlists/${playlistId}/tracks`, {
      method: 'POST',
      body: JSON.stringify({ track })
    }),

  removeTrack: (playlistId, trackId) =>
    fetchWithAuth(`/playlists/${playlistId}/tracks/${trackId}`, {
      method: 'DELETE'
    }),

  update: (playlistId, data) =>
    fetchWithAuth(`/playlists/${playlistId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  delete: (playlistId) =>
    fetchWithAuth(`/playlists/${playlistId}`, {
      method: 'DELETE'
    })
}

// Favorite APIs
export const favoriteAPI = {
  getAll: () => fetchWithAuth('/favorites'),

  add: (track) =>
    fetchWithAuth('/favorites', {
      method: 'POST',
      body: JSON.stringify({ track })
    }),

  remove: (trackId) =>
    fetchWithAuth(`/favorites/${trackId}`, {
      method: 'DELETE'
    }),

  check: (trackId) =>
    fetchWithAuth(`/favorites/check/${trackId}`)
}

// Social APIs
export const socialAPI = {
  follow: (userId) =>
    fetchWithAuth(`/social/follow/${userId}`, {
      method: 'POST'
    }),

  unfollow: (userId) =>
    fetchWithAuth(`/social/unfollow/${userId}`, {
      method: 'POST'
    }),

  getFollowers: (userId) =>
    fetch(`${API_URL}/social/followers/${userId}`).then(r => r.json()),

  getFollowing: (userId) =>
    fetch(`${API_URL}/social/following/${userId}`).then(r => r.json()),

  getRecommendations: () =>
    fetchWithAuth('/social/recommendations')
}

export default {
  authAPI,
  userAPI,
  playlistAPI,
  favoriteAPI,
  socialAPI
}