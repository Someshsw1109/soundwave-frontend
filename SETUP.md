# 🎵 SoundWave - Online Music Player

A responsive online music player built with React, featuring user authentication, music browsing, playback, and download capabilities.

## 📋 Features

✅ **User Authentication**
- Login & Signup functionality
- Mock authentication (ready for backend integration)
- User profile with avatar

✅ **Music Discovery**
- Browse and search songs by title, artist, or album
- Beautiful responsive grid layout
- Song preview cards with album artwork

✅ **Music Player**
- Play, pause, skip controls
- Progress bar with time display
- Volume control
- Queue/Playlist management
- Next/Previous track navigation

✅ **Download Functionality**
- Download songs directly to your device
- One-click download from browse or player

✅ **Responsive Design**
- Mobile-friendly interface
- Tablet optimized
- Desktop experience
- Dark theme UI with purple accents

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Start the development server:**
```bash
npm start
```

3. **Open your browser:**
Navigate to `http://localhost:3000`

### First Time Login
Use the demo credentials shown on the login page:
- **Email:** demo@example.com
- **Password:** any password

Or create a new account during signup.

## 📁 Project Structure

```
src/
├── components/
│   ├── Login.js           # Login component
│   ├── Signup.js          # Signup component
│   ├── Browse.js          # Music browse/search page
│   └── MusicPlayer.js     # Music player component
├── screens/
│   └── home.js            # Main router and layout
├── styles/
│   └── home.css           # Custom styles
├── App.js                 # App root component
├── index.js               # Entry point
└── index.css              # Global styles
```

## 🔧 Configuration

### Spotify API Integration (Future)

To integrate Spotify API:

1. Create a Spotify Developer account at https://developer.spotify.com/
2. Get your Client ID and Client Secret
3. Update the API calls in `Browse.js`:

```javascript
// Example: Replace mock songs with Spotify API
const response = await axios.get('https://api.spotify.com/v1/search', {
  params: { q: searchQuery, type: 'track' },
  headers: { 'Authorization': `Bearer ${accessToken}` }
})
```

### Backend Authentication

Currently using mock authentication. To integrate your backend:

1. Update `Login.js` - Replace mock login with API call:
```javascript
const response = await axios.post('YOUR_API_URL/login', {
  email, password
})
```

2. Update `Signup.js` - Replace mock signup with API call:
```javascript
const response = await axios.post('YOUR_API_URL/signup', {
  name, email, password
})
```

3. Store JWT token from response and use in API headers

## 📦 Dependencies

Key dependencies included:
- **react** - UI library
- **react-router-dom** - Routing
- **axios** - HTTP client
- **tailwindcss** - Styling
- **lucide-react** - Icons

## 🎨 Customization

### Colors
Modify colors in `tailwind.config.js`:
```javascript
colors: {
  primary: '#a855f7',      // Purple
  'primary-dark': '#9333ea'
}
```

### Song Data
Mock songs are defined in `Browse.js`. Replace with API data:
```javascript
const mockSongs = [
  {
    id: '1',
    title: 'Song Title',
    artist: 'Artist Name',
    album: 'Album Name',
    duration: '3:20',
    image: 'image-url',
    url: 'mp3-url'
  }
]
```

## 🔐 Security Notes

⚠️ **Important:** This is a demo application with mock authentication.

For production:
- Implement proper backend authentication with JWT
- Never store sensitive data in localStorage
- Use environment variables for API keys
- Implement HTTPS
- Add proper error handling
- Implement rate limiting
- Use secure password hashing

## 🐛 Common Issues

**Issue:** Styles not loading
```bash
npm install -D tailwindcss postcss autoprefixer
```

**Issue:** Music not playing
- Check browser console for CORS issues
- Ensure audio URLs are accessible
- Update your music API endpoints

**Issue:** Download not working
- Browser may have blocked the download
- Check browser console for errors
- Ensure correct file URLs

## 📱 Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## 🤝 Next Steps

1. **Integrate Spotify API** for real music data
2. **Set up backend** for user authentication
3. **Add playlists** - Save user's favorite playlists
4. **Recommendations** - Show personalized music recommendations
5. **Social features** - Share playlists with friends
6. **Premium features** - Implement subscription model

## 📚 Resources

- [React Documentation](https://react.dev/)
- [Spotify API](https://developer.spotify.com/documentation/web-api)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)

## 📄 License

This project is open source and available under the MIT License.

## 💡 Support

For issues, questions, or suggestions, please create an issue in the repository.

---

**Happy Listening! 🎧**