# Design Document

## Architecture Overview

The Product Image OCR Processing System follows a serverless architecture pattern using AWS services to provide scalable, cost-effective image processing and data extraction capabilities. The system uses event-driven processing to automatically handle image uploads and extract product specifications using AI.

## System Components

### Frontend Layer
- **React Application**: Single-page application hosted locally for development
- **File Upload Interface**: Drag-and-drop functionality for image uploads
- **Real-time Status Display**: Shows processing progress and results
- **Product Data Viewer**: Displays extracted specifications in structured format

### API Layer
- **Amazon API Gateway**: RESTful API endpoints for frontend communication
- **CORS Configuration**: Proper cross-origin resource sharing setup for local development

### Processing Layer
- **AWS Lambda Functions**:
  - Image Upload Handler: Processes file uploads to S3
  - OCR Processor: Triggered by S3 events to process images
  - Data Retrieval: Fetches processed results from DynamoDB
- **Amazon Bedrock**: Claude model integration for intelligent text extraction and analysis

### Storage Layer
- **Amazon S3**: Image file storage with event notifications
- **Amazon DynamoDB**: Structured product data storage with fast retrieval

## Technical Architecture

### Data Flow Sequence

1. **Image Upload Flow**:
   ```
   User -> React App -> API Gateway -> Lambda (Upload) -> S3 Bucket
   ```

2. **OCR Processing Flow**:
   ```
   S3 Event -> Lambda (OCR) -> Bedrock (Claude) -> DynamoDB -> Status Update
   ```

3. **Data Retrieval Flow**:
   ```
   React App -> API Gateway -> Lambda (Retrieve) -> DynamoDB -> Response
   ```

### API Endpoints

- `POST /upload` - Handle image file uploads
- `GET /products` - Retrieve list of processed products
- `GET /products/{id}` - Get specific product details
- `GET /status/{id}` - Check processing status

### Database Schema (DynamoDB)

**Table: ProductSpecifications**
- **Partition Key**: `productId` (String)
- **Attributes**:
  - `imageUrl` (String) - S3 object URL
  - `extractedData` (Map) - JSON structure containing:
    - `productName` (String)
    - `brand` (String)
    - `category` (String)
    - `price` (String)
    - `dimensions` (String)
    - `weight` (String)
    - `description` (String)
    - `additionalDetails` (Map)
  - `processingStatus` (String) - PENDING, PROCESSING, COMPLETED, FAILED
  - `createdAt` (String) - ISO timestamp
  - `updatedAt` (String) - ISO timestamp

### Claude Prompt Design

The system uses a structured prompt for Claude to ensure consistent extraction:

```
Analyze this product image and extract the following information in JSON format:
- productName: The name of the product
- brand: The brand or manufacturer
- category: Product category or type
- price: Any visible price information
- dimensions: Size or dimension specifications
- weight: Weight information if visible
- description: Product description or key features
- additionalDetails: Any other visible product information

Return only valid JSON. If information is not visible, use null for that field.
```

## Implementation Considerations

### Performance Optimization
- **Asynchronous Processing**: OCR processing runs independently of user interface
- **Efficient Image Storage**: S3 with appropriate lifecycle policies
- **DynamoDB Optimization**: Single-table design with efficient query patterns

### Error Handling
- **Retry Logic**: Automatic retry for transient failures in Lambda functions
- **Graceful Degradation**: Frontend continues to function even if some services are unavailable
- **Comprehensive Logging**: CloudWatch logs for debugging and monitoring

### Security Design
- **IAM Roles**: Least-privilege access for all services
- **API Security**: Rate limiting and input validation
- **Data Encryption**: Encryption at rest and in transit

### Scalability Considerations
- **Serverless Architecture**: Automatic scaling based on demand
- **Event-Driven Processing**: Decoupled components for independent scaling
- **DynamoDB Auto-scaling**: Automatic capacity adjustment

## Technology Stack

### Backend Services
- **Runtime**: Node.js 18.x for Lambda functions
- **Infrastructure**: AWS CDK for deployment
- **AI/ML**: Amazon Bedrock with Claude 3 model
- **Storage**: S3 for images, DynamoDB for structured data

### Frontend Technology
- **Framework**: React 18 with functional components
- **State Management**: React hooks for local state
- **HTTP Client**: Fetch API for backend communication
- **UI Components**: Native HTML5 drag-and-drop with custom styling

### Development Tools
- **Infrastructure as Code**: AWS CDK (TypeScript)
- **Testing**: Sample images from ~/ea_sample_docs/ocr directory
- **Local Development**: React development server with API proxy configuration

## Deployment Architecture

### CDK Stack Structure
```
ProductOCRStack/
├── S3Bucket (with event notifications)
├── DynamoDBTable (with auto-scaling)
├── LambdaFunctions (upload, process, retrieve)
├── APIGateway (with CORS configuration)
├── IAMRoles (minimal permissions)
└── BedrockPermissions
```

### Environment Configuration
- **Development**: Local React server with API Gateway endpoints
- **AWS Resources**: Deployed via CDK with appropriate naming conventions
- **Testing**: Real sample images for end-to-end validation

This design ensures a robust, scalable solution that meets all functional requirements while maintaining security best practices and optimal performance characteristics.
