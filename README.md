# AI-Powered Contract Drafting Tool

## Project Overview

This project implements an AI-powered contract drafting tool with two deployment approaches:

1. **Standalone Model**: Complete web application with its own database and UI
2. **Integrated Model**: Component designed to integrate with the Advo AI app

## Features

### Core Functionality
- **Interactive AI Bot**: Guides users through contract requirements gathering
- **Smart Questioning**: Dynamic questionnaire based on contract type and requirements
- **Risk Analysis**: AI-powered risk assessment with percentage scoring
- **Bias Selection**: Choose between different parties' perspectives
- **Real-time Editing**: Modify details and recommendations during the process

### Key Components
- **Step 1**: Contract Requirements Gathering
- **Step 2**: Risk Analysis & Recommendations
- **Step 3**: Bias Selection & Final Draft

## Technology Stack

### Frontend
- React.js with TypeScript
- Material-UI for professional UI components
- React Router for navigation
- Axios for API communication

### Backend
- Node.js with Express
- MongoDB for data persistence
- OpenAI API for AI functionality
- JWT for authentication

### AI/ML
- OpenAI GPT-4 for natural language processing
- Custom prompt engineering for contract analysis
- Risk assessment algorithms

### Deployment
- Docker for containerization
- Nginx for reverse proxy
- PM2 for process management

## Project Structure

```
ai-powered-drafter/
├── standalone/           # Standalone application
│   ├── frontend/
│   ├── backend/
│   └── docker/
├── integrated/           # Integration-ready component
│   ├── api/
│   ├── components/
│   └── services/
├── shared/              # Shared utilities
└── docs/               # Documentation
```

## Quick Start

### Standalone Version
```bash
cd standalone
docker-compose up -d
```

### Integrated Version
```bash
cd integrated
npm install
npm start
```

## API Documentation

The tool provides RESTful APIs for:
- Contract requirement gathering
- Risk analysis
- Draft generation
- Bias selection

## Security Features

- JWT authentication
- Input validation
- Rate limiting
- Data encryption
- Secure API endpoints

## License

MIT License 