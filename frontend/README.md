# Connect Frontend

A modern React application for real-time chat with connection-based messaging. Built with Vite for fast development and optimized production builds.

## Technology Stack

- **React 19**
- **Vite 7**
- **React Router DOM 7**
- **Axios** (HTTP client)
- **date-fns** (Date formatting)

## Prerequisites

- Node.js 18+ 
- npm 9+
- Backend server running on http://localhost:8080

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at http://localhost:5173

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

For production, create `.env.production`:

```env
VITE_API_BASE_URL=https://your-backend-url.com/api
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── api/              # Axios instance and API services
│   ├── axios.js      # Axios configuration with interceptors
│   └── services.js   # API functions
├── components/       # Reusable UI components
│   ├── ProtectedRoute.jsx
│   └── ToastContainer.jsx
├── context/          # React Context providers
│   ├── AuthContext.jsx    # Authentication state
│   └── ToastContext.jsx   # Toast notifications
├── pages/            # Page components
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   ├── HomePage.jsx
│   └── ChatPage.jsx
├── App.jsx           # Main app with routing
├── App.css           # Global styles
└── main.jsx          # Entry point
```

## Features

### Authentication
- User registration with validation
- Login with JWT token storage
- Automatic token refresh/logout on expiration
- Persistent sessions via localStorage

### User Search
- Search users by username
- See connection status for each result
- Debounced search for performance

### Connections
- Send connection requests
- View incoming requests
- Accept/Reject requests
- View accepted connections list

### Messaging
- Real-time chat with polling (3-second interval)
- Message history with pagination
- Optimistic updates for sent messages
- Character count (5000 max)

## Design

The application features a premium dark theme with:
- Glassmorphism effects
- Gradient backgrounds
- Smooth animations
- Responsive layout
- Modern typography (Inter font)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## Building for Production

```bash
npm run build
```

The build output will be in the `dist/` folder, ready for deployment to any static hosting service.

## Troubleshooting

### CORS Errors
- Ensure backend is running on port 8080
- Check backend CORS configuration allows localhost:5173

### 401 Unauthorized
- Token may be expired (24-hour lifetime)
- Clear localStorage and login again

### Connection Issues
- Verify backend is running
- Check VITE_API_BASE_URL in .env

## License

MIT License
