# Architecture

## Overview
Frontend-only HTML/CSS/JS client connected to a Node.js/Express REST API backend.

## Structure
forge2-qualifier/

├── index.html        # Frontend - Kanban UI

├── README.md

├── ARCHITECTURE.md

├── agent-log.md

└── backend/

├── server.js     # Express server (port 3001)

├── package.json

├── data.json     # JSON file storage

└── routes/

├── boards.js

├── lists.js

└── cards.js

## Frontend
- Pure HTML, CSS, JavaScript
- Fetch API for backend calls
- Drag and drop for moving cards
- Dark theme UI

## Backend
- Node.js + Express REST API
- JSON file storage (no database)
- CORS enabled for frontend access
- Deployed on Render.com

## Deployment
- Frontend: Vercel (https://forge2-qualifier.vercel.app)
- Backend: Render (https://forge2-qualifier.onrender.com)

## AI Agents
- OpenClaw Bot: generated frontend and backend code
- Hermes: assisted with file operations
- Model: Gemini Flash 2.5 Lite
- Platform: Slack (forge-02-anshika workspace)