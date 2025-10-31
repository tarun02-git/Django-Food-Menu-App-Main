# Advo AI Contract Drafter Component

This is the integrated version of the AI-powered contract drafting tool designed to work seamlessly with the Advo AI application.

## Features

- **AI-Powered Contract Analysis**: Advanced contract analysis using OpenAI GPT-4
- **Risk Assessment**: Comprehensive risk analysis with percentage scoring
- **Bias Selection**: Choose between client, neutral, or counterparty perspectives
- **Professional UI**: Material-UI based interface that matches Advo AI design
- **API Integration**: RESTful APIs for easy integration with existing systems

## Integration Guide

### 1. Installation

```bash
# Clone the component
git clone <repository-url>
cd integrated

# Install dependencies
npm run install-all
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5001
NODE_ENV=development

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

### 3. API Integration

The component provides the following API endpoints:

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

#### Contract Management
- `GET /api/contracts` - List contracts
- `POST /api/contracts` - Create contract
- `GET /api/contracts/:id` - Get contract details
- `PUT /api/contracts/:id` - Update contract
- `DELETE /api/contracts/:id` - Delete contract

#### AI Analysis
- `POST /api/ai/questions` - Generate questions
- `POST /api/ai/analyze` - Analyze answers
- `POST /api/ai/risk-analysis` - Perform risk analysis
- `POST /api/ai/generate-draft` - Generate contract draft
- `POST /api/ai/recommendations` - Get recommendations

#### Risk Management
- `GET /api/risk/stats/user` - Get user risk statistics
- `POST /api/risk/compare` - Compare contracts
- `GET /api/risk/contract/:id` - Get contract risk assessment

### 4. Frontend Integration

The component can be integrated into the Advo AI frontend in several ways:

#### Option 1: Iframe Integration
```html
<iframe 
  src="http://localhost:5001" 
  width="100%" 
  height="800px"
  frameborder="0">
</iframe>
```

#### Option 2: Component Integration
```javascript
// In your React component
import ContractDrafter from './components/ContractDrafter';

function AdvoApp() {
  return (
    <div>
      <ContractDrafter 
        apiUrl="http://localhost:5001"
        onContractCreated={(contract) => {
          console.log('Contract created:', contract);
        }}
      />
    </div>
  );
}
```

#### Option 3: API Integration
```javascript
// Direct API calls from Advo AI
const createContract = async (contractData) => {
  const response = await fetch('http://localhost:5001/api/contracts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(contractData)
  });
  return response.json();
};
```

### 5. Database Integration

The component uses MongoDB and can either:
- Use a separate database instance
- Share the existing Advo AI database
- Use a dedicated schema within the existing database

### 6. Authentication Integration

The component supports multiple authentication methods:

#### JWT Integration
```javascript
// Use existing Advo AI JWT tokens
const token = await getAdvoAIToken();
const response = await fetch('/api/contracts', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

#### SSO Integration
```javascript
// Single Sign-On with Advo AI
const ssoToken = await getAdvoAISSO();
const response = await fetch('/api/auth/sso', {
  method: 'POST',
  body: JSON.stringify({ ssoToken })
});
```

### 7. Customization

#### Theme Integration
```javascript
// Use Advo AI theme
const theme = {
  palette: {
    primary: {
      main: '#1976d2', // Advo AI primary color
    },
    secondary: {
      main: '#dc004e', // Advo AI secondary color
    }
  }
};
```

#### Branding
```javascript
// Custom branding
const branding = {
  logo: '/advo-logo.png',
  companyName: 'Advo AI',
  primaryColor: '#1976d2'
};
```

## Development

### Running in Development Mode
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### Testing
```bash
npm test
```

## Deployment

### Docker Deployment
```bash
docker build -t advo-contract-drafter .
docker run -p 5001:5001 advo-contract-drafter
```

### Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: advo-contract-drafter
spec:
  replicas: 3
  selector:
    matchLabels:
      app: advo-contract-drafter
  template:
    metadata:
      labels:
        app: advo-contract-drafter
    spec:
      containers:
      - name: contract-drafter
        image: advo-contract-drafter:latest
        ports:
        - containerPort: 5001
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: uri
```

## Security Considerations

1. **API Security**: All endpoints are protected with JWT authentication
2. **Rate Limiting**: Implemented to prevent abuse
3. **Input Validation**: All inputs are validated and sanitized
4. **CORS**: Configured for secure cross-origin requests
5. **Data Encryption**: Sensitive data is encrypted at rest

## Monitoring and Logging

The component includes comprehensive logging and monitoring:

```javascript
// Health check endpoint
GET /api/health

// Metrics endpoint
GET /api/metrics

// Logs
npm run logs
```

## Support

For integration support, contact the Advo AI development team or refer to the API documentation at `/api/docs`.

## License

This component is licensed under the MIT License and is part of the Advo AI ecosystem. 