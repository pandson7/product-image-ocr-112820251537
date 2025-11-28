# Product Image OCR System

A comprehensive AWS-based solution for extracting text from product images using OCR (Optical Character Recognition) technology. This system provides a complete end-to-end solution with a React frontend, AWS CDK infrastructure, and serverless backend processing.

## 🏗️ Architecture Overview

This system leverages AWS services to provide a scalable, serverless OCR solution:

- **Frontend**: React application with modern UI for image upload and text extraction
- **Backend**: AWS Lambda functions for processing
- **Storage**: Amazon S3 for image storage
- **OCR Engine**: Amazon Textract for text extraction
- **API**: Amazon API Gateway for RESTful endpoints
- **Infrastructure**: AWS CDK for Infrastructure as Code

## 📁 Project Structure

```
product-image-ocr-112820251537/
├── frontend/                 # React frontend application
├── backend/                  # AWS CDK infrastructure code
├── generated-diagrams/       # Architecture diagrams
├── pricing/                  # Cost analysis and reports
├── specs/                    # Technical specifications
├── tasks/                    # Development tasks and documentation
├── qr-code/                  # QR code for project access
├── jira-stories-summary.md   # Project management documentation
└── PROJECT_SUMMARY.md        # Comprehensive project overview
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate permissions
- AWS CDK CLI installed globally

### Backend Deployment

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Deploy the infrastructure:
   ```bash
   npm run deploy
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## 🔧 Features

### Core Functionality
- **Image Upload**: Drag-and-drop interface for product images
- **OCR Processing**: Automatic text extraction using Amazon Textract
- **Real-time Results**: Instant display of extracted text
- **Multiple Formats**: Support for various image formats (JPEG, PNG, etc.)

### Technical Features
- **Serverless Architecture**: Cost-effective, auto-scaling infrastructure
- **RESTful API**: Clean API endpoints for integration
- **Error Handling**: Comprehensive error management and user feedback
- **Security**: IAM-based access control and secure file handling

## 📊 Cost Analysis

The system is designed for cost efficiency:

- **Development Environment**: ~$5-10/month
- **Production (Low Volume)**: ~$20-50/month
- **Production (High Volume)**: Scales based on usage

Detailed cost breakdowns are available in the `pricing/` directory.

## 🏛️ Infrastructure Components

### AWS Services Used
- **Amazon S3**: Image storage and static website hosting
- **AWS Lambda**: Serverless compute for OCR processing
- **Amazon Textract**: OCR service for text extraction
- **Amazon API Gateway**: RESTful API endpoints
- **AWS CloudFormation**: Infrastructure deployment via CDK

### Security & Compliance
- IAM roles with least privilege access
- CORS configuration for secure frontend-backend communication
- Encrypted storage and transmission
- Input validation and sanitization

## 📈 Monitoring & Observability

- CloudWatch logs for debugging and monitoring
- API Gateway metrics for performance tracking
- Lambda function monitoring
- Error tracking and alerting

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📚 Documentation

- **Architecture Diagrams**: See `generated-diagrams/` directory
- **API Documentation**: Available in `specs/` directory
- **Cost Analysis**: Detailed reports in `pricing/` directory
- **Development Tasks**: Task breakdown in `tasks/` directory

## 🔄 CI/CD Pipeline

The project includes configuration for:
- Automated testing
- Infrastructure deployment
- Frontend deployment to S3
- Environment-specific configurations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation in the `specs/` directory
- Review the troubleshooting guide
- Open an issue for bug reports or feature requests

## 🔗 Related Resources

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [Amazon Textract Documentation](https://docs.aws.amazon.com/textract/)
- [React Documentation](https://reactjs.org/docs/)

---

**Built with ❤️ using AWS CDK, React, and Amazon Textract**
