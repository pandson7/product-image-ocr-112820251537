# Product Image OCR Processing System - Architecture Diagrams

This directory contains AWS architecture diagrams for the Product Image OCR Processing System, generated based on the technical design specifications.

## Generated Diagrams

### 1. Main Architecture Diagram
**File:** `diagram_76ea0a0e.png`
**Purpose:** High-level system architecture showing the complete data flow from user interaction through image processing to result retrieval.

**Components Illustrated:**
- User interaction with React frontend
- API Gateway REST endpoints
- Lambda functions for upload, OCR processing, and data retrieval
- Amazon Bedrock with Claude model for text extraction
- S3 bucket for image storage
- DynamoDB for structured product data storage

### 2. Data Flow Sequence Diagram
**File:** `diagram_67ece358.png`
**Purpose:** Detailed sequence diagram showing the three main operational flows in chronological order.

**Flows Illustrated:**
1. **Image Upload Flow:** User → React App → API Gateway → Upload Lambda → S3
2. **OCR Processing Flow:** S3 Event → OCR Lambda → Bedrock → DynamoDB
3. **Data Retrieval Flow:** React App → API Gateway → Retrieval Lambda → DynamoDB

### 3. Infrastructure Components Diagram
**File:** `diagram_25d26788.png`
**Purpose:** Comprehensive view of all AWS services and their configurations, including security and monitoring aspects.

**Components Detailed:**
- Development environment (React dev server)
- API layer with CORS and rate limiting
- Serverless compute with Node.js 18.x runtime
- AI/ML services (Amazon Bedrock with Claude 3)
- Storage services with auto-scaling
- Security (IAM roles with least privilege)
- Monitoring (CloudWatch logs and metrics)

### 4. CDK Deployment Stack Diagram
**File:** `diagram_71b6b4b9.png`
**Purpose:** Infrastructure as Code representation showing how the system is deployed using AWS CDK.

**CDK Constructs Shown:**
- Storage resources (S3 and DynamoDB constructs)
- Compute resources (Lambda function constructs)
- API resources (API Gateway construct with CORS)
- Security resources (IAM roles and permissions)
- AI/ML permissions (Bedrock model access)
- Development environment integration

## Architecture Highlights

### Serverless Design
- **Event-driven processing:** S3 events trigger OCR processing automatically
- **Auto-scaling:** All services scale based on demand
- **Cost-effective:** Pay-per-use pricing model

### Security Best Practices
- **IAM roles:** Least-privilege access for all services
- **Encryption:** Data encrypted at rest and in transit
- **API security:** Rate limiting and input validation

### AI/ML Integration
- **Amazon Bedrock:** Claude 3 model for intelligent text extraction
- **Structured output:** JSON format for consistent data processing
- **Error handling:** Graceful degradation for AI service failures

### Data Storage Strategy
- **S3:** Scalable image storage with lifecycle policies
- **DynamoDB:** Fast NoSQL database for product specifications
- **Single-table design:** Efficient query patterns for product data

## Technical Specifications

### API Endpoints
- `POST /upload` - Handle image file uploads
- `GET /products` - Retrieve list of processed products
- `GET /products/{id}` - Get specific product details
- `GET /status/{id}` - Check processing status

### Database Schema
**DynamoDB Table: ProductSpecifications**
- Partition Key: `productId`
- Attributes: `imageUrl`, `extractedData`, `processingStatus`, `createdAt`, `updatedAt`

### Lambda Functions
1. **Upload Handler:** Processes file uploads to S3
2. **OCR Processor:** Extracts text using Bedrock and stores results
3. **Data Retrieval:** Fetches processed results from DynamoDB

## Development and Testing

### Local Development
- React application runs on localhost:3000
- API Gateway provides CORS-enabled endpoints
- Sample images available in `~/ea_sample_docs/ocr` directory

### Deployment
- AWS CDK (TypeScript) for infrastructure deployment
- Automated resource provisioning and configuration
- Environment-specific configurations supported

## Monitoring and Observability

### CloudWatch Integration
- Lambda function logs and metrics
- API Gateway request/response logging
- DynamoDB performance metrics
- S3 access and error logs

### Error Handling
- Retry logic for transient failures
- Dead letter queues for failed processing
- Comprehensive error logging for debugging

---

**Generated on:** 2025-11-28
**Based on:** `/home/pandson/echo-architect-artifacts/product-image-ocr-112820251537/specs/design.md`
**Architecture Pattern:** Serverless Event-Driven Processing
