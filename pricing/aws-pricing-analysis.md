# AWS Pricing Analysis: Product Image OCR Processing System

## Executive Summary

This document provides a comprehensive cost analysis for the Product Image OCR Processing System, a serverless architecture that processes product images and extracts specifications using AI. The system leverages AWS Lambda, Amazon Bedrock (Claude), Amazon S3, Amazon DynamoDB, and Amazon API Gateway.

**Key Cost Drivers:**
- Amazon Bedrock (Claude model) for OCR processing: Primary cost component
- AWS Lambda compute costs: Secondary cost component
- Storage and API costs: Minimal impact

## Architecture Overview

The system follows a serverless, event-driven architecture:

1. **Frontend**: React application (local development)
2. **API Layer**: Amazon API Gateway (RESTful endpoints)
3. **Processing Layer**: AWS Lambda functions + Amazon Bedrock (Claude)
4. **Storage Layer**: Amazon S3 (images) + Amazon DynamoDB (structured data)

## Service-by-Service Pricing Analysis

### 1. Amazon Bedrock (Claude Model)

**Primary Cost Component - AI Processing**

Based on the design document, the system uses Claude for intelligent text extraction from product images.

**Relevant Pricing (US East - N. Virginia):**
- **Claude 3.5 Haiku** (recommended for cost-effectiveness):
  - Input tokens: $0.0008 per 1K tokens
  - Output tokens: $0.0032 per 1K tokens
- **Nova Pro** (higher capability):
  - Input tokens: $0.0004 per 1K tokens  
  - Output tokens: $0.0032 per 1K tokens

**Usage Estimation:**
- Average prompt size: ~500 tokens (image analysis instructions)
- Average response size: ~200 tokens (structured product data)
- Processing time per image: ~2-3 seconds

### 2. AWS Lambda

**Secondary Cost Component - Compute**

Three Lambda functions handle the processing workflow:
- Image Upload Handler
- OCR Processor (calls Bedrock)
- Data Retrieval

**Pricing (US East - N. Virginia):**
- **Requests**: $0.0000002 per request
- **Compute (x86)**: $0.0000166667 per GB-second (Tier 1: 0-6B GB-seconds)
- **Compute (ARM)**: $0.0000133334 per GB-second (Tier 1: 0-7.5B GB-seconds)

**Free Tier Benefits:**
- 1M requests per month (first 12 months)
- 400,000 GB-seconds compute time per month

### 3. Amazon S3

**Storage for Images**

**Pricing (US East - N. Virginia):**
- **Standard Storage**: $0.023 per GB-month (first 50 TB)
- **PUT Requests**: $0.0005 per 1,000 requests
- **GET Requests**: $0.0004 per 1,000 requests

**Usage Patterns:**
- Image uploads (PUT operations)
- Occasional image retrieval for display
- Long-term storage of processed images

### 4. Amazon DynamoDB

**Structured Data Storage**

**Pricing (US East - N. Virginia):**
- **On-Demand Read**: $0.125 per million read request units
- **On-Demand Write**: $0.625 per million write request units
- **Storage**: $0.25 per GB-month (beyond 25 GB free tier)

**Free Tier Benefits:**
- 25 GB storage per month
- 25 read capacity units per month
- 25 write capacity units per month

### 5. Amazon API Gateway

**RESTful API Endpoints**

**Pricing (US East - N. Virginia):**
- **REST API**: $3.50 per million requests (first 333M)
- **HTTP API**: $1.00 per million requests (first 300M)

**Recommendation**: Use HTTP API for cost optimization (71% cost reduction)

## Cost Scenarios

### Scenario 1: Development/Testing (Low Volume)
**Monthly Usage:**
- 1,000 images processed
- 3,000 Lambda invocations
- 1,000 API calls
- 1 GB S3 storage
- 1,000 DynamoDB operations

**Estimated Monthly Cost: $2.50 - $4.00**

**Breakdown:**
- Bedrock (Claude): $1.50 - $2.50
- Lambda: $0.00 (free tier)
- S3: $0.02
- DynamoDB: $0.00 (free tier)
- API Gateway: $0.00 - $0.35 (depending on API type)

### Scenario 2: Small Business (Medium Volume)
**Monthly Usage:**
- 10,000 images processed
- 30,000 Lambda invocations
- 15,000 API calls
- 10 GB S3 storage
- 25,000 DynamoDB operations

**Estimated Monthly Cost: $18.00 - $28.00**

**Breakdown:**
- Bedrock (Claude): $15.00 - $25.00
- Lambda: $0.50 - $1.00
- S3: $0.25
- DynamoDB: $0.50 - $1.00
- API Gateway: $0.15 - $0.53

### Scenario 3: Enterprise (High Volume)
**Monthly Usage:**
- 100,000 images processed
- 300,000 Lambda invocations
- 150,000 API calls
- 100 GB S3 storage
- 250,000 DynamoDB operations

**Estimated Monthly Cost: $170.00 - $270.00**

**Breakdown:**
- Bedrock (Claude): $150.00 - $250.00
- Lambda: $8.00 - $12.00
- S3: $2.50
- DynamoDB: $5.00 - $8.00
- API Gateway: $1.50 - $5.25

## Cost Optimization Recommendations

### Immediate Optimizations

1. **Use HTTP API instead of REST API**
   - 71% cost reduction on API calls
   - Simpler configuration for basic use cases

2. **Optimize Claude Model Selection**
   - Use Claude 3.5 Haiku for cost-effectiveness
   - Consider Nova Lite for even lower costs if accuracy requirements permit

3. **Implement Prompt Optimization**
   - Minimize input token usage through efficient prompts
   - Use structured output formats to reduce response tokens

4. **Lambda Memory Optimization**
   - Start with 512 MB memory allocation
   - Monitor and adjust based on actual performance needs
   - Consider ARM-based Lambda for 20% cost savings

### Advanced Optimizations

1. **Implement Caching Strategy**
   - Cache common OCR results in DynamoDB
   - Use API Gateway caching for frequently accessed data
   - Implement client-side caching for UI responses

2. **Batch Processing**
   - Process multiple images in single Lambda invocation
   - Use SQS for queuing and batch processing during off-peak hours

3. **Storage Lifecycle Management**
   - Move older images to S3 Infrequent Access after 30 days
   - Archive processed images to Glacier after 90 days

4. **Reserved Capacity (for predictable workloads)**
   - DynamoDB Reserved Capacity for consistent usage patterns
   - Consider Savings Plans for Lambda compute

## Free Tier Benefits

**First 12 Months:**
- Lambda: 1M requests + 400,000 GB-seconds per month
- DynamoDB: 25 GB storage + 25 RCU/WCU per month
- S3: 5 GB storage + 20,000 GET + 2,000 PUT requests per month
- API Gateway: No free tier, but HTTP API significantly cheaper

**Always Free:**
- DynamoDB: 25 GB storage per month (permanent)

## Monitoring and Cost Control

### Recommended CloudWatch Metrics
- Lambda duration and memory utilization
- Bedrock token usage and costs
- DynamoDB consumed capacity
- S3 storage and request metrics
- API Gateway request counts and latency

### Cost Alerts
- Set up billing alerts at $10, $50, $100 thresholds
- Monitor Bedrock costs closely as primary cost driver
- Track Lambda cold starts and optimize accordingly

### Budget Recommendations
- Development: $10-20/month
- Small Business: $50-100/month  
- Enterprise: $200-500/month

## Conclusion

The Product Image OCR Processing System is designed as a cost-effective serverless solution with Amazon Bedrock being the primary cost driver. The architecture leverages AWS free tiers effectively for development and small-scale usage.

**Key Takeaways:**
1. **Bedrock costs dominate** - Focus optimization efforts here
2. **Serverless architecture scales cost with usage** - No fixed infrastructure costs
3. **Free tier provides significant value** for development and small deployments
4. **HTTP API Gateway** offers substantial savings over REST API
5. **ARM-based Lambda** provides additional 20% compute cost savings

**Next Steps:**
1. Implement the system with recommended optimizations
2. Monitor actual usage patterns and costs
3. Adjust model selection and configuration based on real-world performance
4. Consider batch processing for high-volume scenarios

---

*This analysis is based on AWS pricing as of November 2025 in the US East (N. Virginia) region. Actual costs may vary based on usage patterns, data transfer, and other factors not covered in this analysis.*
