# AI-Powered Contract Drafting Tool - Deployment Guide

## Quick Start

### Option 1: Automated Setup (Recommended)
```bash
# Clone the repository
git clone <repository-url>
cd ai-powered-drafter

# Run the automated setup script
./setup.sh
```

### Option 2: Manual Setup
Follow the detailed instructions below for manual deployment.

## Prerequisites

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Ubuntu 18.04+
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: 10GB free space
- **Network**: Internet connection for Docker images and API calls

### Required Software
1. **Docker** (v20.10+) and **Docker Compose** (v2.0+)
2. **Node.js** (v16.0+) and **npm** (v8.0+)
3. **Git** (v2.30+)

### API Keys Required
- **OpenAI API Key**: Required for AI functionality
  - Get from: https://platform.openai.com/api-keys
  - Minimum balance: $10 recommended

## Deployment Options

### 1. Standalone Deployment (Complete Application)

#### Step 1: Clone and Setup
```bash
git clone <repository-url>
cd ai-powered-drafter/standalone
```

#### Step 2: Environment Configuration
```bash
# Copy environment template
cp backend/env.example backend/.env

# Edit the .env file with your settings
nano backend/.env
```

Required environment variables:
```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database Configuration
MONGODB_URI=mongodb://admin:password123@mongodb:27017/contract-drafter?authSource=admin

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Step 3: Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

#### Step 4: Build and Deploy
```bash
# Build Docker images
docker build -t contract-drafter-backend ./backend
docker build -t contract-drafter-frontend ./frontend

# Start services with Docker Compose
docker-compose up -d
```

#### Step 5: Verify Deployment
```bash
# Check service status
docker-compose ps

# Check logs
docker-compose logs -f

# Test health endpoints
curl http://localhost:5000/api/health
curl http://localhost:3000
```

### 2. Integrated Deployment (Advo AI Component)

#### Step 1: Setup Component
```bash
cd integrated
npm install
```

#### Step 2: Environment Configuration
```bash
cp env.example .env
nano .env
```

Required environment variables:
```env
# Server Configuration
PORT=5001
NODE_ENV=production

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/advo-contract-drafter

# JWT Configuration
JWT_SECRET=your-jwt-secret-key

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# Advo AI Integration
ADVO_AI_URL=http://localhost:3000
ADVO_AI_API_KEY=your-advo-api-key
```

#### Step 3: Start Component
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Configuration Details

### Database Configuration

#### MongoDB Setup
The application uses MongoDB for data persistence. In the Docker setup, MongoDB is automatically configured with:
- **Database**: contract-drafter
- **Username**: admin
- **Password**: password123
- **Port**: 27017

#### Manual MongoDB Setup (Optional)
```bash
# Install MongoDB
sudo apt-get install mongodb

# Start MongoDB service
sudo systemctl start mongodb

# Create database and user
mongosh
use contract-drafter
db.createUser({
  user: "admin",
  pwd: "password123",
  roles: ["readWrite"]
})
```

### Security Configuration

#### JWT Secret Generation
```bash
# Generate a secure JWT secret
openssl rand -base64 32
```

#### Rate Limiting
The application includes rate limiting to prevent abuse:
- **API Endpoints**: 100 requests per 15 minutes
- **Authentication**: 5 attempts per 15 minutes
- **File Uploads**: 10 files per hour

#### CORS Configuration
```javascript
// Backend CORS settings
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

### AI Configuration

#### OpenAI API Setup
1. Create an account at https://platform.openai.com
2. Generate an API key
3. Add the key to your .env file
4. Ensure sufficient credits (minimum $10 recommended)

#### AI Model Configuration
```javascript
// Default AI model settings
const aiConfig = {
  model: 'gpt-4',
  maxTokens: 4000,
  temperature: 0.7
};
```

## Production Deployment

### Docker Production Setup
```bash
# Build production images
docker build -t contract-drafter-backend:prod ./backend
docker build -t contract-drafter-frontend:prod ./frontend

# Run with production environment
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment
```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: contract-drafter
spec:
  replicas: 3
  selector:
    matchLabels:
      app: contract-drafter
  template:
    metadata:
      labels:
        app: contract-drafter
    spec:
      containers:
      - name: backend
        image: contract-drafter-backend:prod
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: uri
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: openai-secret
              key: api-key
```

### SSL/HTTPS Configuration
```nginx
# nginx-ssl.conf
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    location / {
        proxy_pass http://frontend:3000;
    }
    
    location /api/ {
        proxy_pass http://backend:5000;
    }
}
```

## Monitoring and Maintenance

### Health Checks
```bash
# Check application health
curl http://localhost:5000/api/health

# Check database connectivity
docker exec contract-drafter-mongodb mongosh --eval "db.runCommand('ping')"

# Check frontend accessibility
curl http://localhost:3000
```

### Log Management
```bash
# View application logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb

# Export logs
docker-compose logs > application.log
```

### Backup and Recovery
```bash
# Backup MongoDB data
docker exec contract-drafter-mongodb mongodump --out /backup

# Restore MongoDB data
docker exec contract-drafter-mongodb mongorestore /backup

# Backup Docker volumes
docker run --rm -v contract-drafter_mongodb_data:/data -v $(pwd):/backup alpine tar czf /backup/mongodb-backup.tar.gz -C /data .
```

### Performance Monitoring
```bash
# Monitor resource usage
docker stats

# Monitor API performance
curl -w "@curl-format.txt" -o /dev/null -s "http://localhost:5000/api/health"

# Check memory usage
docker exec contract-drafter-backend ps aux
```

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Check what's using the port
lsof -i :5000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change ports in docker-compose.yml
```

#### 2. MongoDB Connection Issues
```bash
# Check MongoDB status
docker exec contract-drafter-mongodb mongosh --eval "db.runCommand('ping')"

# Restart MongoDB
docker-compose restart mongodb

# Check MongoDB logs
docker-compose logs mongodb
```

#### 3. OpenAI API Issues
```bash
# Test OpenAI API key
curl -H "Authorization: Bearer YOUR_API_KEY" \
     https://api.openai.com/v1/models

# Check API usage
curl -H "Authorization: Bearer YOUR_API_KEY" \
     https://api.openai.com/v1/usage
```

#### 4. Frontend Build Issues
```bash
# Clear node_modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install

# Clear Docker cache
docker system prune -a
```

### Debug Mode
```bash
# Enable debug logging
export DEBUG=*
docker-compose up

# Or run services individually
cd backend && npm run dev
cd frontend && npm start
```

## Security Checklist

- [ ] Change default JWT secret
- [ ] Update MongoDB credentials
- [ ] Configure firewall rules
- [ ] Enable HTTPS/SSL
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Enable security headers
- [ ] Set up monitoring and alerting
- [ ] Regular security updates
- [ ] Data backup strategy

## Support and Resources

### Documentation
- **README.md**: General project information
- **PROJECT_SUMMARY.md**: Detailed implementation guide
- **API Documentation**: Available at `/api/docs` when running

### Community Support
- **GitHub Issues**: Report bugs and feature requests
- **Discord**: Join our community for discussions
- **Email**: support@contract-drafter.com

### Professional Support
- **Enterprise Support**: Available for business customers
- **Custom Development**: Tailored solutions for specific needs
- **Training**: On-site training and workshops

## License

This project is licensed under the MIT License. See LICENSE file for details. 