# Road Project Management System - System Architecture Design

## 1. Architecture Overview

The Road Project Management System (RPMS) follows a modern, cloud-native microservices architecture designed for scalability, security, and maintainability. The system implements a hierarchical access control model that aligns with Ghana's road agency structure.

## 2. High-Level Architecture

### 2.1 System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                             │
├─────────────────┬─────────────────┬─────────────────────────────┤
│   Web Portal    │  Mobile App     │    Admin Dashboard          │
│   (NextJs.js)    │  (React Native) │    (NextJs.js)               │
└─────────────────┴─────────────────┴─────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                            │
├─────────────────────────────────────────────────────────────────┤
│  • Authentication & Authorization                              │
│  • Rate Limiting & Throttling                                  │
│  • Request Routing & Load Balancing                           │
│  • API Versioning & Documentation                              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Microservices Layer (FastAPI)                      │
├─────────────┬─────────────┬─────────────┬───────────────────────┤
│   Project   │    User     │   Media     │    Reporting          │
│  Management │  Management │ Management  │    Service            │
│   Service   │   Service   │   Service   │                       │
├─────────────┼─────────────┼─────────────┼───────────────────────┤
│   Financial │   IPC       │   Audit     │    Notification       │
│  Management │ Management  │   Service   │    Service            │
│   Service   │   Service   │             │                       │
└─────────────┴─────────────┴─────────────┴───────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Data Layer                                   │
├─────────────┬─────────────┬─────────────┬───────────────────────┤
│ PostgreSQL  │    Redis    │   S3 Storage│    Elasticsearch     │
│ (Primary DB)│  (Cache)    │  (Media)   │   (Search & Analytics)│
└─────────────┴─────────────┴─────────────┴───────────────────────┘
```

## 3. Detailed Architecture Components

### 3.1 Frontend Architecture

#### 3.1.1 Web Portal (NextJs.js)
- **Framework**: React 18+ with TypeScript
- **State Management**: Redux Toolkit with RTK Query
- **UI Components**: Material-UI (MUI) or Ant Design
- **Routing**: React Router v6
- **Authentication**: JWT with refresh token rotation
- **Features**:
  - Responsive design for desktop and tablet
  - Real-time updates via WebSocket
  - Offline capability with service workers
  - Progressive Web App (PWA) features

#### 3.1.2 Mobile Application (React Native)
- **Framework**: React Native with Expo
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation v6
- **Camera Integration**: Expo Camera
- **GPS Integration**: Expo Location
- **Features**:
  - Offline-first architecture
  - GPS-tagged media capture
  - Push notifications
  - Biometric authentication

#### 3.1.3 Admin Dashboard
- **Framework**: NextJS.js with TypeScript
- **Charts**: Chart.js or D3.js
- **Data Visualization**: Custom dashboards
- **Features**:
  - Real-time analytics
  - Advanced reporting tools
  - User management interface
  - System monitoring

### 3.2 Backend Architecture

#### 3.2.1 API Gateway
- **Technology**: Kong or AWS API Gateway
- **Features**:
  - Authentication and authorization
  - Rate limiting and throttling
  - Request/response transformation
  - API versioning
  - Circuit breaker pattern
  - Request logging and monitoring

#### 3.2.2 Microservices

##### Project Management Service
```typescript
interface ProjectService {
  // Core project operations
  createProject(project: Project): Promise<Project>
  updateProject(id: string, updates: Partial<Project>): Promise<Project>
  getProject(id: string): Promise<Project>
  listProjects(filters: ProjectFilters): Promise<Project[]>
  
  // Progress tracking
  updateProgress(projectId: string, progress: ProgressUpdate): Promise<void>
  getProgressHistory(projectId: string): Promise<ProgressUpdate[]>
  
  // Status management
  changeStatus(projectId: string, status: ProjectStatus): Promise<void>
}
```

##### User Management Service
```typescript
interface UserService {
  // User operations
  createUser(user: User): Promise<User>
  updateUser(id: string, updates: Partial<User>): Promise<User>
  authenticate(credentials: Credentials): Promise<AuthResult>
  
  // Role and permission management
  assignRole(userId: string, role: Role): Promise<void>
  checkPermission(userId: string, resource: string, action: string): Promise<boolean>
  
  // Agency management
  getAgencyUsers(agencyId: string): Promise<User[]>
  getRegionalUsers(regionId: string): Promise<User[]>
}
```

##### Media Management Service
```typescript
interface MediaService {
  // Media operations
  uploadMedia(file: File, metadata: MediaMetadata): Promise<Media>
  getMedia(id: string): Promise<Media>
  deleteMedia(id: string): Promise<void>
  
  // Project media
  attachToProject(mediaId: string, projectId: string): Promise<void>
  getProjectMedia(projectId: string): Promise<Media[]>
  
  // Processing
  generateThumbnails(mediaId: string): Promise<void>
  extractMetadata(mediaId: string): Promise<MediaMetadata>
}
```

##### Financial Management Service
```typescript
interface FinancialService {
  // Budget management
  setBudget(projectId: string, budget: Budget): Promise<void>
  updateExpenditure(projectId: string, expense: Expense): Promise<void>
  
  // IPC management
  createIPC(projectId: string, ipc: IPC): Promise<IPC>
  approveIPC(ipcId: string, approverId: string): Promise<void>
  processPayment(ipcId: string): Promise<void>
  
  // Financial reporting
  getFinancialSummary(projectId: string): Promise<FinancialSummary>
  getBudgetUtilization(agencyId: string): Promise<BudgetReport>
}
```

##### Reporting Service
```typescript
interface ReportingService {
  // Report generation
  generateProjectReport(filters: ReportFilters): Promise<Report>
  generateFinancialReport(filters: FinancialFilters): Promise<FinancialReport>
  generateProgressReport(filters: ProgressFilters): Promise<ProgressReport>
  
  // Analytics
  getProjectAnalytics(agencyId: string): Promise<Analytics>
  getPerformanceMetrics(regionId: string): Promise<Metrics>
  
  // Dashboard data
  getDashboardData(userId: string): Promise<DashboardData>
}
```

### 3.3 Data Architecture

#### 3.3.1 Database Design

##### Core Entities
```sql
-- Users and Organizations
CREATE TABLE agencies (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    type agency_type NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE regions (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    agency_id UUID REFERENCES agencies(id),
    boundaries JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    agency_id UUID REFERENCES agencies(id),
    region_id UUID REFERENCES regions(id),
    role user_role NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    project_code VARCHAR(50) UNIQUE NOT NULL,
    agency_id UUID REFERENCES agencies(id),
    region_id UUID REFERENCES regions(id),
    project_type project_type NOT NULL,
    road_classification road_class NOT NULL,
    priority priority_level NOT NULL,
    status project_status DEFAULT 'planning',
    start_date DATE,
    end_date DATE,
    estimated_budget DECIMAL(15,2),
    actual_budget DECIMAL(15,2),
    location JSONB, -- GPS coordinates and address
    contractor_info JSONB,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Progress Tracking
CREATE TABLE progress_updates (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    physical_progress DECIMAL(5,2), -- percentage
    financial_progress DECIMAL(5,2), -- percentage
    description TEXT,
    challenges TEXT,
    next_phase TEXT,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Media Management
CREATE TABLE media (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT NOT NULL,
    metadata JSONB,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Financial Management
CREATE TABLE budgets (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    total_budget DECIMAL(15,2) NOT NULL,
    allocated_amount DECIMAL(15,2) NOT NULL,
    spent_amount DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'GHS',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ipcs (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    ipc_number VARCHAR(50) UNIQUE NOT NULL,
    work_description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    status ipc_status DEFAULT 'pending',
    submitted_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    submitted_at TIMESTAMP DEFAULT NOW(),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Audit Trail
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### 3.3.2 Data Storage Strategy

##### Primary Database (PostgreSQL)
- **Purpose**: Transactional data, user management, project data
- **Features**: ACID compliance, complex queries, relationships
- **Scaling**: Read replicas, connection pooling

##### Cache Layer (Redis)
- **Purpose**: Session management, frequently accessed data
- **Features**: High performance, pub/sub, data structures
- **Use Cases**: User sessions, project summaries, real-time data

##### Media Storage (S3-compatible)
- **Purpose**: File storage, media assets
- **Features**: Scalable, durable, CDN integration
- **Structure**: Organized by agency/region/project

##### Search & Analytics (Elasticsearch)
- **Purpose**: Full-text search, analytics, reporting
- **Features**: Real-time search, aggregations, visualizations
- **Use Cases**: Project search, advanced reporting, analytics

### 3.4 Security Architecture

#### 3.4.1 Authentication & Authorization

##### JWT-based Authentication
```typescript
interface JWTPayload {
  userId: string;
  email: string;
  agencyId: string;
  regionId?: string;
  role: UserRole;
  permissions: Permission[];
  iat: number;
  exp: number;
}
```

##### Role-Based Access Control (RBAC)
```typescript
enum UserRole {
  FIELD_STAFF = 'field_staff',
  REGIONAL_MANAGER = 'regional_manager',
  AGENCY_ADMIN = 'agency_admin',
  MINISTRY_OFFICIAL = 'ministry_official',
  SUPER_ADMIN = 'super_admin'
}

interface Permission {
  resource: string;
  actions: string[];
  conditions?: PermissionCondition[];
}
```

##### Access Control Matrix
| Role | Project Access | User Management | Reporting | System Admin |
|------|----------------|-----------------|-----------|--------------|
| Field Staff | Own projects only | None | Basic reports | None |
| Regional Manager | Regional projects | Regional users | Regional reports | None |
| Agency Admin | Agency projects | Agency users | Agency reports | Agency settings |
| Ministry Official | All projects | All users | All reports | System settings |
| Super Admin | All projects | All users | All reports | Full access |

#### 3.4.2 Data Security

##### Encryption
- **In Transit**: TLS 1.3 for all communications
- **At Rest**: AES-256 encryption for sensitive data
- **Database**: Transparent Data Encryption (TDE)
- **Media Files**: Server-side encryption

##### Security Measures
- **Multi-Factor Authentication**: Required for admin users
- **API Rate Limiting**: Prevent abuse and DoS attacks
- **Input Validation**: Comprehensive data sanitization
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content Security Policy (CSP)
- **CSRF Protection**: Token-based validation

### 3.5 Integration Architecture

#### 3.5.1 External Integrations

##### Government Systems
- **Payment Gateway**: Government payment processing
- **Identity Management**: National ID integration
- **Mapping Services**: Google Maps/OpenStreetMap
- **Weather API**: Weather data for project planning

##### Communication Services
- **SMS Gateway**: Twilio or local provider
- **Email Service**: SendGrid or AWS SES
- **Push Notifications**: Firebase Cloud Messaging

#### 3.5.2 API Design

##### RESTful API Standards
```typescript
// Project API
GET    /api/v1/projects                    // List projects
POST   /api/v1/projects                    // Create project
GET    /api/v1/projects/{id}               // Get project
PUT    /api/v1/projects/{id}                // Update project
DELETE /api/v1/projects/{id}               // Delete project
POST   /api/v1/projects/{id}/progress       // Update progress
GET    /api/v1/projects/{id}/media         // Get project media
POST   /api/v1/projects/{id}/media         // Upload media

// User API
GET    /api/v1/users                        // List users
POST   /api/v1/users                        // Create user
GET    /api/v1/users/{id}                   // Get user
PUT    /api/v1/users/{id}                   // Update user
DELETE /api/v1/users/{id}                   // Delete user

// Reporting API
GET    /api/v1/reports/projects            // Project reports
GET    /api/v1/reports/financial           // Financial reports
GET    /api/v1/reports/analytics           // Analytics data
```

##### GraphQL API (Alternative)
```graphql
type Query {
  projects(filters: ProjectFilters): [Project]
  project(id: ID!): Project
  users(agencyId: ID): [User]
  reports(type: ReportType!, filters: ReportFilters): Report
}

type Mutation {
  createProject(input: ProjectInput!): Project
  updateProject(id: ID!, input: ProjectUpdateInput!): Project
  uploadMedia(projectId: ID!, file: Upload!): Media
  createIPC(input: IPCInput!): IPC
}
```

### 3.6 Deployment Architecture

#### 3.6.1 Cloud Infrastructure

##### Container Orchestration (Kubernetes)
```yaml
# Example deployment configuration
apiVersion: apps/v1
kind: Deployment
metadata:
  name: project-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: project-service
  template:
    metadata:
      labels:
        app: project-service
    spec:
      containers:
      - name: project-service
        image: rpms/project-service:latest
        ports:
        - containerPort: 8080
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

##### Infrastructure as Code (Terraform)
```hcl
# AWS infrastructure configuration
resource "aws_eks_cluster" "rpms_cluster" {
  name     = "rpms-cluster"
  role_arn = aws_iam_role.eks_cluster.arn

  vpc_config {
    subnet_ids = var.subnet_ids
  }
}

resource "aws_rds_cluster" "postgres" {
  cluster_identifier = "rpms-postgres"
  engine             = "aurora-postgresql"
  engine_version     = "13.7"
  database_name      = "rpms"
  master_username    = "postgres"
  master_password    = var.db_password
}
```

#### 3.6.2 Monitoring and Observability

##### Application Monitoring
- **APM**: New Relic or DataDog
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Metrics**: Prometheus with Grafana
- **Tracing**: Jaeger or Zipkin

##### Health Checks
```typescript
interface HealthCheck {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  responseTime: number;
  dependencies: DependencyHealth[];
}
```

### 3.7 Scalability and Performance

#### 3.7.1 Horizontal Scaling
- **Microservices**: Independent scaling of services
- **Load Balancing**: Application and database load balancing
- **Auto-scaling**: Kubernetes HPA based on metrics
- **CDN**: Global content delivery for media files

#### 3.7.2 Performance Optimization
- **Caching Strategy**: Multi-level caching (Redis, CDN, browser)
- **Database Optimization**: Indexing, query optimization, read replicas
- **Async Processing**: Background jobs for heavy operations
- **Connection Pooling**: Database connection management

### 3.8 Disaster Recovery and Backup

#### 3.8.1 Backup Strategy
- **Database**: Automated daily backups with point-in-time recovery
- **Media Files**: Cross-region replication
- **Configuration**: Infrastructure as Code versioning
- **Application**: Container image versioning

#### 3.8.2 Disaster Recovery
- **RTO (Recovery Time Objective)**: 4 hours
- **RPO (Recovery Point Objective)**: 1 hour
- **Multi-region Deployment**: Active-passive setup
- **Failover Procedures**: Automated failover for critical services

## 4. Implementation Roadmap

### Phase 1: Foundation (Months 1-3)
- Core infrastructure setup
- Basic microservices architecture
- User authentication and authorization
- Project management service
- Basic web portal

### Phase 2: Core Features (Months 4-6)
- Progress tracking functionality
- Media management service
- Financial management service
- Mobile application
- Basic reporting

### Phase 3: Advanced Features (Months 7-9)
- IPC management system
- Advanced reporting and analytics
- Integration capabilities
- Performance optimization

### Phase 4: Production Deployment (Months 10-12)
- Full system deployment
- User training and adoption
- Monitoring and maintenance
- Continuous improvement

## 5. Technology Stack Summary

### Frontend
- **Web**: React.js, TypeScript, Material-UI
- **Mobile**: React Native, Expo
- **State Management**: Redux Toolkit
- **Build Tools**: Webpack, Vite

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js or Fastify
- **ORM**: Prisma or TypeORM
- **Validation**: Joi or Zod

### Infrastructure
- **Cloud**: AWS/Azure/GCP
- **Container**: Docker, Kubernetes
- **Database**: PostgreSQL, Redis
- **Storage**: S3-compatible storage
- **Monitoring**: Prometheus, Grafana, ELK Stack

### DevOps
- **CI/CD**: GitHub Actions or GitLab CI
- **Infrastructure**: Terraform
- **Secrets**: HashiCorp Vault or AWS Secrets Manager
- **Security**: OWASP security practices

This architecture provides a robust, scalable, and secure foundation for the Road Project Management System, ensuring it can handle the complex requirements of Ghana's road infrastructure management while maintaining high performance and security standards.
