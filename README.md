# NHS Patient Case Notes System

A scalable, secure patient case notes management system for NHS hospitals with AI-powered OCR support for scanned documents.

## 🏥 Features

### Core Functionality
- **Manual Note Entry**: Doctors can type patient notes directly into the system
- **AI-Powered OCR**: Upload scanned documents (PDF, images) for automatic text extraction
- **Secure Storage**: GDPR-compliant data storage with encryption
- **Search & Filter**: Advanced search capabilities across all notes
- **Audit Trail**: Complete audit logging for compliance

### Technical Features
- **Scalable Architecture**: Designed to handle millions of notes across all NHS hospitals
- **Real-time Processing**: Live OCR processing with confidence scoring
- **Responsive Design**: Mobile-friendly interface for tablet/phone usage
- **API-First**: RESTful API for integration with existing NHS systems

## 🛠 Tech Stack

### Frontend
- **NextJS 14** with TypeScript
- **Tailwind CSS** for styling
- **React Hook Form** with Zod validation
- **React Dropzone** for file uploads
- **Tesseract.js** for client-side OCR

### Backend
- **NestJS** with TypeScript
- **PostgreSQL** with Prisma ORM
- **Redis** for caching and sessions
- **Multer** for file uploads
- **Sharp** for image processing

### Infrastructure
- **Docker** for containerization
- **AWS** ready for production deployment
- **GitHub Actions** for CI/CD

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker and Docker Compose
- PostgreSQL (if running locally)

### 1. Clone and Install
```bash
git clone <repository-url>
cd nhs-patient-notes-system
npm install
```

### 2. Environment Setup
Create environment files for both frontend and backend:

**Backend (.env)**
```env
DATABASE_URL="postgresql://nhs_user:nhs_password@localhost:5432/nhs_notes"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3001
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. Database Setup
```bash
# Start PostgreSQL and Redis
docker-compose up postgres redis -d

# Run database migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 4. Start Development Servers
```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend  # Frontend on http://localhost:3000
npm run dev:backend   # Backend on http://localhost:3001
```

### 5. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api/docs

## 📋 Usage Guide

### For Doctors

#### Creating Manual Notes
1. Click "New Note" button
2. Select patient from dropdown
3. Enter note title and content
4. Set priority and add tags
5. Click "Create Note"

#### Uploading Scanned Documents
1. Click "Upload Scan" button
2. Drag & drop or select file (PDF, JPEG, PNG, TIFF)
3. Click "Process with OCR"
4. Review extracted text and edit if needed
5. Click "Create Note"

#### Searching Notes
- Use the search bar to find notes by title or content
- Filter by patient, status, or priority
- View note history and audit trail

### For Administrators

#### System Management
- Monitor OCR processing performance
- View audit logs for compliance
- Manage user permissions and roles
- Configure system settings

## 🔒 Security & Compliance

### GDPR Compliance
- **Data Encryption**: All data encrypted at rest and in transit
- **Access Control**: Role-based permissions and NHS Smart Card integration
- **Audit Logging**: Complete audit trail for all data access
- **Data Retention**: Automated data lifecycle management
- **Consent Management**: Patient consent tracking

### NHS Security Standards
- **NHS Digital Compliance**: Meets NHS Digital security requirements
- **Smart Card Integration**: NHS Smart Card authentication
- **Data Classification**: Proper handling of sensitive patient data
- **Incident Response**: Automated security monitoring and alerts

## 📊 Scalability

### Performance Targets
- **Response Time**: < 2 seconds for note retrieval
- **Upload Time**: < 30 seconds for 10MB documents
- **OCR Processing**: < 60 seconds for standard documents
- **Availability**: 99.9% uptime SLA
- **Concurrent Users**: Support 10,000+ concurrent doctors

### Scaling Strategy
- **Horizontal Scaling**: Kubernetes-based auto-scaling
- **Database Scaling**: Read replicas and connection pooling
- **CDN**: Global content delivery for fast access
- **Caching**: Multi-layer caching strategy

## 🏗 Architecture

### System Components
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (NextJS)      │◄──►│   (NestJS)      │◄──►│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         │              │   OCR Service   │              │
         │              │  (Tesseract.js) │              │
         │              └─────────────────┘              │
         │                       │                       │
         │              ┌─────────────────┐              │
         └──────────────►│   File Storage  │◄─────────────┘
                        │     (S3)        │
                        └─────────────────┘
```

### Data Flow
1. **Manual Entry**: Doctor → Frontend → Backend → Database
2. **Scanned Upload**: Doctor → Frontend → Backend → OCR → Database
3. **Search**: Doctor → Frontend → Backend → Database → Frontend

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run frontend tests
npm run test:frontend

# Run backend tests
npm run test:backend

# Run e2e tests
npm run test:e2e
```

### Test Coverage
- **Unit Tests**: Core business logic and utilities
- **Integration Tests**: API endpoints and database operations
- **E2E Tests**: Complete user workflows
- **Security Tests**: Authentication and authorization

## 🚀 Deployment

### Production Deployment
```bash
# Build applications
npm run build

# Start production servers
npm start

# Or use Docker
docker-compose up -d
```

### AWS Deployment
1. **ECS/EKS**: Container orchestration
2. **RDS**: Managed PostgreSQL
3. **S3**: Document storage
4. **CloudFront**: CDN for static assets
5. **WAF**: Web application firewall

## 📈 Monitoring

### Metrics Collection
- **Application Metrics**: Response times, error rates, throughput
- **Infrastructure Metrics**: CPU, memory, disk, network
- **Business Metrics**: Notes created, OCR accuracy, user adoption
- **Security Metrics**: Failed logins, suspicious activity

### Alerting
- **Critical Alerts**: System downtime, security breaches
- **Warning Alerts**: Performance degradation, high error rates
- **Info Alerts**: Usage trends, capacity planning

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Code Standards
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code formatting
- **Conventional Commits**: Standardized commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- [API Documentation](http://localhost:3001/api/docs)
- [Design Document](DESIGN_DOCUMENT.md)
- [Architecture Guide](docs/architecture.md)

### Contact
- **Technical Issues**: Create a GitHub issue
- **Security Issues**: Email security@nhs-digital.gov.uk
- **General Support**: Contact NHS Digital support

## 🔄 Roadmap

### Phase 1 (Current)
- ✅ Basic note creation and management
- ✅ OCR integration for scanned documents
- ✅ Search and filtering capabilities
- ✅ Basic security and audit logging

### Phase 2 (Next)
- 🔄 Advanced analytics and reporting
- 🔄 Integration with NHS Spine
- 🔄 Mobile app development
- 🔄 Advanced OCR with medical terminology

### Phase 3 (Future)
- 📋 AI-powered note summarization
- 📋 Voice-to-text dictation
- 📋 Integration with other NHS systems
- 📋 Advanced compliance features

---

**Built with ❤️ for the NHS** 