# Road Project Management System - Technical Specifications

## 1. Database Schema Design

### 1.1 Core Database Schema

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums for type safety
CREATE TYPE agency_type AS ENUM ('GHA', 'DUR', 'DFR');
CREATE TYPE user_role AS ENUM ('field_staff', 'regional_manager', 'agency_admin', 'ministry_official', 'super_admin');
CREATE TYPE project_type AS ENUM ('new_construction', 'rehabilitation', 'maintenance', 'upgrade');
CREATE TYPE road_class AS ENUM ('trunk', 'urban', 'feeder', 'highway', 'inter_regional');
CREATE TYPE priority_level AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE project_status AS ENUM ('planning', 'tender', 'construction', 'suspended', 'completed', 'abandoned');
CREATE TYPE ipc_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE media_type AS ENUM ('image', 'video', 'document', 'audio');

-- Agencies table
CREATE TABLE agencies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    type agency_type NOT NULL,
    description TEXT,
    contact_info JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Regions table
CREATE TABLE regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    code VARCHAR(20) NOT NULL,
    boundaries JSONB, -- GeoJSON polygon
    population INTEGER,
    area_km2 DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(agency_id, code)
);

-- Districts table
CREATE TABLE districts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    code VARCHAR(20) NOT NULL,
    boundaries JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(region_id, code)
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    region_id UUID REFERENCES regions(id) ON DELETE SET NULL,
    district_id UUID REFERENCES districts(id) ON DELETE SET NULL,
    role user_role NOT NULL,
    employee_id VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    project_code VARCHAR(50) UNIQUE NOT NULL,
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    district_id UUID REFERENCES districts(id) ON DELETE SET NULL,
    project_type project_type NOT NULL,
    road_classification road_class NOT NULL,
    priority priority_level NOT NULL,
    status project_status DEFAULT 'planning',
    start_date DATE,
    end_date DATE,
    estimated_duration_days INTEGER,
    estimated_budget DECIMAL(15,2),
    actual_budget DECIMAL(15,2),
    location JSONB NOT NULL, -- GPS coordinates, address, landmarks
    contractor_info JSONB, -- Contractor details, contract info
    specifications JSONB, -- Technical specifications
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project milestones
CREATE TABLE project_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_date DATE,
    completion_date DATE,
    percentage_weight DECIMAL(5,2) DEFAULT 0,
    is_critical BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Progress updates
CREATE TABLE progress_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    physical_progress DECIMAL(5,2) CHECK (physical_progress >= 0 AND physical_progress <= 100),
    financial_progress DECIMAL(5,2) CHECK (financial_progress >= 0 AND financial_progress <= 100),
    description TEXT NOT NULL,
    work_completed TEXT,
    challenges TEXT,
    next_phase TEXT,
    weather_conditions VARCHAR(100),
    updated_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Media management
CREATE TABLE media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type media_type NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    width INTEGER, -- For images/videos
    height INTEGER, -- For images/videos
    duration DECIMAL(10,2), -- For videos/audio
    metadata JSONB, -- EXIF data, GPS coordinates, etc.
    thumbnail_path VARCHAR(500),
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Financial management
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    total_budget DECIMAL(15,2) NOT NULL,
    allocated_amount DECIMAL(15,2) NOT NULL,
    spent_amount DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'GHS',
    budget_breakdown JSONB, -- Detailed budget categories
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'GHS',
    expense_date DATE NOT NULL,
    receipt_path VARCHAR(500),
    approved_by UUID REFERENCES users(id),
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Interim Payment Certificates (IPCs)
CREATE TABLE ipcs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    ipc_number VARCHAR(50) UNIQUE NOT NULL,
    work_description TEXT NOT NULL,
    work_period_start DATE NOT NULL,
    work_period_end DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'GHS',
    status ipc_status DEFAULT 'pending',
    submitted_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    payment_date DATE,
    supporting_documents JSONB, -- Array of document paths
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT false,
    data JSONB, -- Additional notification data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 1.2 Indexes for Performance

```sql
-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_agency_id ON users(agency_id);
CREATE INDEX idx_users_region_id ON users(region_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Project indexes
CREATE INDEX idx_projects_agency_id ON projects(agency_id);
CREATE INDEX idx_projects_region_id ON projects(region_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_projects_location ON projects USING GIST ((location->>'coordinates'));

-- Progress indexes
CREATE INDEX idx_progress_updates_project_id ON progress_updates(project_id);
CREATE INDEX idx_progress_updates_created_at ON progress_updates(created_at);

-- Media indexes
CREATE INDEX idx_media_project_id ON media(project_id);
CREATE INDEX idx_media_type ON media(file_type);
CREATE INDEX idx_media_created_at ON media(created_at);

-- Financial indexes
CREATE INDEX idx_budgets_project_id ON budgets(project_id);
CREATE INDEX idx_expenses_project_id ON expenses(project_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_ipcs_project_id ON ipcs(project_id);
CREATE INDEX idx_ipcs_status ON ipcs(status);
CREATE INDEX idx_ipcs_submitted_at ON ipcs(submitted_at);

-- Audit indexes
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Notification indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
```

## 2. API Specifications

### 2.1 Authentication API

```typescript
// Login endpoint
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "field_staff",
      "agency": {
        "id": "uuid",
        "name": "Ghana Highway Authority",
        "code": "GHA"
      },
      "region": {
        "id": "uuid",
        "name": "Greater Accra"
      }
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token",
      "expiresIn": 3600
    }
  }
}

// Refresh token endpoint
POST /api/v1/auth/refresh
{
  "refreshToken": "refresh_token"
}

// Logout endpoint
POST /api/v1/auth/logout
{
  "refreshToken": "refresh_token"
}
```

### 2.2 Project Management API

```typescript
// Create project
POST /api/v1/projects
{
  "name": "Accra-Tema Highway Expansion",
  "description": "Expansion of the main highway connecting Accra to Tema",
  "projectCode": "GHA-2024-001",
  "projectType": "rehabilitation",
  "roadClassification": "trunk",
  "priority": "high",
  "startDate": "2024-01-15",
  "endDate": "2024-12-31",
  "estimatedBudget": 50000000.00,
  "location": {
    "coordinates": {
      "lat": 5.6037,
      "lng": -0.1870
    },
    "address": "Accra-Tema Highway",
    "landmarks": ["Tema Port", "Accra Mall"]
  },
  "contractorInfo": {
    "name": "ABC Construction Ltd",
    "contact": "+233123456789",
    "contractNumber": "GHA-CON-2024-001"
  },
  "specifications": {
    "length": "25.5 km",
    "lanes": 4,
    "surfaceType": "asphalt"
  }
}

// Update project progress
POST /api/v1/projects/{projectId}/progress
{
  "physicalProgress": 45.5,
  "financialProgress": 38.2,
  "description": "Completed earthworks and drainage systems",
  "workCompleted": "Excavation, grading, and drainage installation",
  "challenges": "Heavy rainfall delayed work for 3 days",
  "nextPhase": "Road base preparation and asphalt laying",
  "weatherConditions": "sunny"
}

// Upload media
POST /api/v1/projects/{projectId}/media
Content-Type: multipart/form-data

{
  "file": File,
  "type": "image",
  "description": "Progress photo showing completed drainage",
  "location": {
    "lat": 5.6037,
    "lng": -0.1870
  }
}
```

### 2.3 Financial Management API

```typescript
// Create IPC
POST /api/v1/projects/{projectId}/ipcs
{
  "workDescription": "Completed earthworks and drainage for Section A",
  "workPeriodStart": "2024-01-15",
  "workPeriodEnd": "2024-02-15",
  "amount": 2500000.00,
  "supportingDocuments": [
    "document1.pdf",
    "document2.pdf"
  ]
}

// Approve IPC
PUT /api/v1/ipcs/{ipcId}/approve
{
  "approved": true,
  "comments": "Work completed satisfactorily"
}

// Get financial summary
GET /api/v1/projects/{projectId}/financial-summary

// Response
{
  "success": true,
  "data": {
    "totalBudget": 50000000.00,
    "allocatedAmount": 50000000.00,
    "spentAmount": 19100000.00,
    "remainingBudget": 30900000.00,
    "budgetUtilization": 38.2,
    "ipcs": {
      "total": 5,
      "pending": 1,
      "approved": 3,
      "paid": 1
    },
    "expenses": {
      "total": 19100000.00,
      "byCategory": {
        "materials": 12000000.00,
        "labor": 5000000.00,
        "equipment": 2100000.00
      }
    }
  }
}
```

### 2.4 Reporting API

```typescript
// Get project reports
GET /api/v1/reports/projects?agencyId=uuid&regionId=uuid&status=construction&startDate=2024-01-01&endDate=2024-12-31

// Response
{
  "success": true,
  "data": {
    "summary": {
      "totalProjects": 150,
      "completed": 45,
      "inProgress": 80,
      "planned": 25
    },
    "byAgency": {
      "GHA": {
        "total": 60,
        "completed": 20,
        "inProgress": 30,
        "planned": 10
      },
      "DUR": {
        "total": 50,
        "completed": 15,
        "inProgress": 25,
        "planned": 10
      },
      "DFR": {
        "total": 40,
        "completed": 10,
        "inProgress": 25,
        "planned": 5
      }
    },
    "byRegion": {
      "Greater Accra": 45,
      "Ashanti": 35,
      "Western": 25,
      "Northern": 20,
      "Eastern": 15,
      "Volta": 10
    },
    "financialSummary": {
      "totalBudget": 5000000000.00,
      "allocatedAmount": 4500000000.00,
      "spentAmount": 1800000000.00,
      "utilizationRate": 40.0
    }
  }
}

// Get analytics dashboard
GET /api/v1/analytics/dashboard?userId=uuid

// Response
{
  "success": true,
  "data": {
    "userProjects": {
      "total": 12,
      "completed": 3,
      "inProgress": 7,
      "planned": 2
    },
    "recentActivity": [
      {
        "type": "progress_update",
        "projectName": "Accra-Tema Highway",
        "description": "Updated progress to 45%",
        "timestamp": "2024-01-15T10:30:00Z"
      }
    ],
    "notifications": {
      "unread": 5,
      "recent": [
        {
          "id": "uuid",
          "title": "IPC Approval Required",
          "message": "IPC #GHA-IPC-001 requires your approval",
          "type": "ipc_approval",
          "createdAt": "2024-01-15T09:00:00Z"
        }
      ]
    },
    "performanceMetrics": {
      "averageCompletionTime": 180,
      "budgetUtilization": 85.5,
      "qualityScore": 92.3
    }
  }
}
```

## 3. Security Specifications

### 3.1 Authentication & Authorization

```typescript
// JWT Token Structure
interface JWTPayload {
  userId: string;
  email: string;
  agencyId: string;
  regionId?: string;
  role: UserRole;
  permissions: Permission[];
  sessionId: string;
  iat: number;
  exp: number;
}

// Permission System
interface Permission {
  resource: string; // 'projects', 'users', 'reports', etc.
  actions: string[]; // ['create', 'read', 'update', 'delete']
  conditions?: {
    field: string;
    operator: 'equals' | 'in' | 'not_in';
    value: any;
  }[];
}

// Access Control Rules
const ACCESS_RULES = {
  field_staff: {
    projects: {
      actions: ['create', 'read', 'update'],
      conditions: [
        { field: 'created_by', operator: 'equals', value: '${userId}' }
      ]
    },
    media: {
      actions: ['create', 'read'],
      conditions: [
        { field: 'project.created_by', operator: 'equals', value: '${userId}' }
      ]
    }
  },
  regional_manager: {
    projects: {
      actions: ['read', 'update'],
      conditions: [
        { field: 'region_id', operator: 'equals', value: '${regionId}' }
      ]
    },
    users: {
      actions: ['read', 'update'],
      conditions: [
        { field: 'region_id', operator: 'equals', value: '${regionId}' }
      ]
    }
  },
  agency_admin: {
    projects: {
      actions: ['create', 'read', 'update', 'delete'],
      conditions: [
        { field: 'agency_id', operator: 'equals', value: '${agencyId}' }
      ]
    },
    users: {
      actions: ['create', 'read', 'update', 'delete'],
      conditions: [
        { field: 'agency_id', operator: 'equals', value: '${agencyId}' }
      ]
    }
  },
  ministry_official: {
    projects: {
      actions: ['read'],
      conditions: []
    },
    reports: {
      actions: ['read'],
      conditions: []
    }
  }
};
```

### 3.2 Data Encryption

```typescript
// Encryption Configuration
const ENCRYPTION_CONFIG = {
  // Database encryption
  database: {
    algorithm: 'AES-256-GCM',
    keyRotation: '90 days'
  },
  
  // Media file encryption
  media: {
    algorithm: 'AES-256-CBC',
    keyDerivation: 'PBKDF2',
    iterations: 100000
  },
  
  // API communication
  transport: {
    protocol: 'TLS 1.3',
    cipherSuites: [
      'TLS_AES_256_GCM_SHA384',
      'TLS_CHACHA20_POLY1305_SHA256'
    ]
  }
};

// Sensitive data fields to encrypt
const ENCRYPTED_FIELDS = [
  'users.password_hash',
  'users.phone',
  'projects.contractor_info',
  'expenses.receipt_path',
  'ipcs.supporting_documents'
];
```

## 4. Performance Specifications

### 4.1 Response Time Requirements

```typescript
// Performance Targets
const PERFORMANCE_TARGETS = {
  // API Response Times
  api: {
    authentication: '< 500ms',
    projectCRUD: '< 1s',
    progressUpdate: '< 2s',
    mediaUpload: '< 10s',
    reportGeneration: '< 5s',
    search: '< 2s'
  },
  
  // Database Performance
  database: {
    simpleQueries: '< 100ms',
    complexQueries: '< 1s',
    aggregations: '< 2s',
    fullTextSearch: '< 500ms'
  },
  
  // Media Processing
  media: {
    imageThumbnail: '< 5s',
    videoProcessing: '< 30s',
    documentIndexing: '< 10s'
  }
};
```

### 4.2 Caching Strategy

```typescript
// Cache Configuration
const CACHE_CONFIG = {
  // Redis Cache TTL
  redis: {
    userSessions: '24h',
    projectSummaries: '1h',
    reportData: '30m',
    mediaMetadata: '7d',
    systemSettings: '1d'
  },
  
  // CDN Cache
  cdn: {
    staticAssets: '1y',
    mediaFiles: '30d',
    apiResponses: '5m'
  },
  
  // Application Cache
  application: {
    userPermissions: '1h',
    projectLists: '30m',
    dashboardData: '15m'
  }
};
```

## 5. Integration Specifications

### 5.1 External APIs

```typescript
// Government Payment Gateway Integration
interface PaymentGateway {
  baseUrl: string;
  apiKey: string;
  endpoints: {
    initiatePayment: '/api/v1/payments/initiate';
    verifyPayment: '/api/v1/payments/verify';
    getPaymentStatus: '/api/v1/payments/status';
  };
}

// SMS Gateway Integration
interface SMSGateway {
  provider: 'twilio' | 'africastalking' | 'local';
  apiKey: string;
  senderId: string;
  endpoints: {
    sendSMS: '/api/v1/sms/send';
    getDeliveryStatus: '/api/v1/sms/status';
  };
}

// Mapping Service Integration
interface MappingService {
  provider: 'google' | 'openstreetmap' | 'mapbox';
  apiKey: string;
  endpoints: {
    geocode: '/geocoding/v1/geocode';
    reverseGeocode: '/geocoding/v1/reverse';
    directions: '/directions/v1/directions';
  };
}
```

### 5.2 Webhook Specifications

```typescript
// Webhook Events
interface WebhookEvent {
  id: string;
  type: string;
  timestamp: string;
  data: any;
  signature: string;
}

// Event Types
const WEBHOOK_EVENTS = {
  PROJECT_CREATED: 'project.created',
  PROJECT_UPDATED: 'project.updated',
  PROGRESS_UPDATED: 'progress.updated',
  IPC_CREATED: 'ipc.created',
  IPC_APPROVED: 'ipc.approved',
  MEDIA_UPLOADED: 'media.uploaded',
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated'
};

// Webhook Payload Example
interface ProjectCreatedEvent {
  type: 'project.created';
  timestamp: '2024-01-15T10:30:00Z';
  data: {
    projectId: string;
    projectName: string;
    agencyId: string;
    regionId: string;
    createdBy: string;
    budget: number;
  };
}
```

## 6. Monitoring and Logging

### 6.1 Application Metrics

```typescript
// Metrics to Track
const METRICS = {
  // Business Metrics
  business: {
    projectsCreated: 'counter',
    progressUpdates: 'counter',
    mediaUploads: 'counter',
    ipcsProcessed: 'counter',
    userLogins: 'counter'
  },
  
  // Performance Metrics
  performance: {
    apiResponseTime: 'histogram',
    databaseQueryTime: 'histogram',
    mediaProcessingTime: 'histogram',
    reportGenerationTime: 'histogram'
  },
  
  // System Metrics
  system: {
    cpuUsage: 'gauge',
    memoryUsage: 'gauge',
    diskUsage: 'gauge',
    networkTraffic: 'counter',
    activeUsers: 'gauge'
  }
};
```

### 6.2 Logging Configuration

```typescript
// Log Levels and Categories
const LOGGING_CONFIG = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4
  },
  
  categories: {
    authentication: 'auth',
    authorization: 'authz',
    database: 'db',
    api: 'api',
    media: 'media',
    financial: 'finance',
    audit: 'audit'
  },
  
  // Sensitive fields to mask
  sensitiveFields: [
    'password',
    'password_hash',
    'token',
    'api_key',
    'phone',
    'email'
  ]
};
```

## 7. Deployment Specifications

### 7.1 Container Configuration

```yaml
# Docker Compose for Development
version: '3.8'
services:
  api-gateway:
    image: rpms/api-gateway:latest
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://user:pass@postgres:5432/rpms
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  project-service:
    image: rpms/project-service:latest
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/rpms
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=rpms
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### 7.2 Kubernetes Configuration

```yaml
# Kubernetes Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: rpms-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: rpms-api
  template:
    metadata:
      labels:
        app: rpms-api
    spec:
      containers:
      - name: api
        image: rpms/api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: rpms-secrets
              key: database-url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: rpms-secrets
              key: redis-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

This technical specification provides a comprehensive foundation for implementing the Road Project Management System with robust security, performance, and scalability considerations.
