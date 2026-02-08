# Clara UI - Student Web Interface

Modern web interface for Clara AI Tutor, designed for students in grades 5-9.

## Overview

Clara UI is a React-based single-page application that provides a clean, student-friendly interface to interact with Clara, the AI tutoring system. Built with accessibility and simplicity in mind for young learners.

## Features

- 💬 **Interactive Chat Interface** - Natural conversation with Clara
- 📊 **Study Dashboard** - Track learning progress and goals
- 📝 **Quiz Interface** - Interactive assessments and feedback
- 🎯 **Study Plan Visualization** - See your learning path
- 🌐 **Multi-language Support** - Swedish and English
- 📱 **Mobile Responsive** - Works on phones, tablets, and desktops
- 🎨 **Student-Friendly Design** - Age-appropriate UI for grades 5-9

## Technology Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: CSS Modules (or Tailwind CSS)
- **State Management**: React Context API
- **API Client**: Fetch API / Axios
- **Deployment**: Kubernetes + ArgoCD

## Architecture

```
┌─────────────────┐
│  Student        │
│  Browser        │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  Clara UI       │
│  (React SPA)    │
│  Port: 5173     │
└────────┬────────┘
         │ REST API
         ▼
┌─────────────────┐
│  Clara Backend  │
│  (Google ADK)   │
│  Port: 6060     │
└─────────────────┘
```

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Local Development

```bash
# Install dependencies
npm install

# Start Clara backend (separate terminal)
# cd ../clara
# uv run adk web . --host 0.0.0.0 --port 6060

# Start development server
npm run dev

# Access at http://localhost:5173
```

### Environment Variables

Create a `.env` file (or `.env.local`) if you want to override defaults:

```bash
VITE_CLARA_API_URL=http://localhost:6060
VITE_CLARA_APP_NAME=agents
VITE_CLARA_USER_ID=user
VITE_APP_LANGUAGE=en  # or 'sv' for Swedish

```

By default, the dev server proxies `/adk/*` to `http://localhost:6060` to avoid CORS.
```

### Build for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

## Deployment

### Docker

```bash
# Build image
docker build -t ghcr.io/pdaxh/clara-ui:latest .

# Run locally
docker run -p 3000:80 ghcr.io/pdaxh/clara-ui:latest
```

### Kubernetes (via ArgoCD)

```bash
# Deploy via ArgoCD
kubectl apply -f ../argocd-ULP/template/clara-ui.yaml

# Or use Makefile
make clara-ui

# Port forward to access locally
make clara-ui-port-forward
# Access at http://localhost:3000
```

## Project Structure

```
clara-ui/
├── src/
│   ├── components/        # React components
│   │   ├── Chat/         # Chat interface
│   │   ├── Dashboard/    # Study dashboard
│   │   ├── Quiz/         # Quiz components
│   │   └── Layout/       # Layout components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API service layer
│   ├── context/          # React Context providers
│   ├── types/            # TypeScript types
│   ├── utils/            # Utility functions
│   ├── App.tsx           # Main App component
│   └── main.tsx          # Entry point
├── public/               # Static assets
├── k8s/                  # Kubernetes manifests
├── Dockerfile            # Docker build
├── nginx.conf            # Nginx configuration
└── package.json          # Dependencies
```

## API Integration

Clara UI communicates directly with the ADK backend (SSE streaming):

### Endpoints

```text
# Create a session
POST /apps/{app_name}/users/{user_id}/sessions

# Stream a response
POST /run_sse
Body: { appName, userId, sessionId, newMessage: { role, parts }, streaming: true }
```

In development, these calls are proxied via `/adk`.

## UI Components

### Chat Interface
- Message history
- Input field with send button
- Typing indicators
- Message timestamps
- Auto-scroll to latest message

### Dashboard
- Current study session info
- Progress bars
- Completed sections
- Next learning goals
- Recent activity

### Quiz Component
- Question display
- Multiple choice options
- Text input for open questions
- Submit button
- Feedback display
- Score tracking

## Styling Guidelines

- **Colors**: Bright, welcoming colors suitable for young students
- **Typography**: Clear, readable fonts (minimum 14px)
- **Spacing**: Generous padding and margins
- **Buttons**: Large, easy to click targets
- **Icons**: Simple, recognizable icons
- **Feedback**: Clear success/error messages

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support
- High contrast mode
- Focus indicators

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## CI/CD

GitHub Actions workflow automatically:
1. Runs tests and linting
2. Builds Docker image
3. Pushes to GitHub Container Registry
4. Updates Kubernetes deployment

## Monitoring

- Health check endpoint: `/health`
- Metrics endpoint: `/metrics`
- Logging: Structured JSON logs

## Contributing

This is part of the ULP (Ultimate Learning Platform) project.

## License

MIT

## Related Services

- **Clara Backend**: AI tutoring engine (Port 6060)
- **Classroom Optimizer**: Seating optimization for teachers (Port 7070)

## Support

For issues or questions, see the main ULP documentation.

## Quick Links

- Clara Backend Repo: https://github.com/pdaxh/clara
- ULP Main Repo: /Users/danielaxhammar/projects/ULP
- Backstage Catalog: http://localhost:7007/catalog

---

**Target Users**: Students (Grades 5-9)  
**Status**: 🚧 In Development  
**Version**: 0.1.0
