import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import { Construct } from 'constructs';

export class ProductOCRStack112820251537 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 Bucket for image storage
    const imageBucket = new s3.Bucket(this, 'ImageBucket112820251537', {
      bucketName: `product-images-112820251537`,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // DynamoDB table for product specifications
    const productTable = new dynamodb.Table(this, 'ProductTable112820251537', {
      tableName: `ProductSpecifications112820251537`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Enable auto-scaling
    productTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });
    productTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    // IAM role for Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole112820251537', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['bedrock:InvokeModel'],
              resources: [
                'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-sonnet-20240229-v1:0'
              ],
            }),
          ],
        }),
        S3Access: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
              resources: [imageBucket.bucketArn + '/*'],
            }),
          ],
        }),
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:PutItem', 'dynamodb:GetItem', 'dynamodb:UpdateItem', 'dynamodb:Scan'],
              resources: [productTable.tableArn],
            }),
          ],
        }),
      },
    });

    // Upload Lambda function
    const uploadFunction = new lambda.Function(this, 'UploadFunction112820251537', {
      functionName: `upload-handler-112820251537`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');

const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const body = JSON.parse(event.body);
    const { fileName, fileType } = body;
    
    const productId = crypto.randomUUID();
    const key = \`images/\${productId}-\${fileName}\`;
    
    const command = new PutObjectCommand({
      Bucket: '${imageBucket.bucketName}',
      Key: key,
      ContentType: fileType,
    });
    
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    
    // Create initial record in DynamoDB
    await dynamodb.send(new PutItemCommand({
      TableName: '${productTable.tableName}',
      Item: {
        productId: { S: productId },
        imageUrl: { S: \`s3://\${process.env.BUCKET_NAME}/\${key}\` },
        processingStatus: { S: 'PENDING' },
        createdAt: { S: new Date().toISOString() },
        updatedAt: { S: new Date().toISOString() }
      }
    }));
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ uploadUrl, productId, key })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};`),
      environment: {
        BUCKET_NAME: imageBucket.bucketName,
        TABLE_NAME: productTable.tableName,
      },
    });

    // OCR Processing Lambda function
    const ocrFunction = new lambda.Function(this, 'OCRFunction112820251537', {
      functionName: `ocr-processor-112820251537`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      timeout: cdk.Duration.minutes(5),
      code: lambda.Code.fromInline(`
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const bedrock = new BedrockRuntimeClient({});
const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  try {
    const record = event.Records[0];
    const bucketName = record.s3.bucket.name;
    const objectKey = record.s3.object.key;
    
    // Extract productId from key
    const productId = objectKey.split('/')[1].split('-')[0];
    
    // Update status to PROCESSING
    await dynamodb.send(new UpdateItemCommand({
      TableName: '${productTable.tableName}',
      Key: { productId: { S: productId } },
      UpdateExpression: 'SET processingStatus = :status, updatedAt = :time',
      ExpressionAttributeValues: {
        ':status': { S: 'PROCESSING' },
        ':time': { S: new Date().toISOString() }
      }
    }));
    
    // Get image from S3
    const getObjectResponse = await s3.send(new GetObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    }));
    
    const imageBytes = await getObjectResponse.Body.transformToByteArray();
    const base64Image = Buffer.from(imageBytes).toString('base64');
    
    // Prepare Claude request
    const prompt = \`Analyze this product image and extract the following information in JSON format:
- productName: The name of the product
- brand: The brand or manufacturer  
- category: Product category or type
- price: Any visible price information
- dimensions: Size or dimension specifications
- weight: Weight information if visible
- description: Product description or key features
- additionalDetails: Any other visible product information

Return only valid JSON. If information is not visible, use null for that field.\`;

    const requestBody = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 1000,
      messages: [{
        role: "user",
        content: [{
          type: "image",
          source: {
            type: "base64",
            media_type: "image/jpeg",
            data: base64Image
          }
        }, {
          type: "text",
          text: prompt
        }]
      }]
    };
    
    const command = new InvokeModelCommand({
      modelId: 'anthropic.claude-3-sonnet-20240229-v1:0',
      body: JSON.stringify(requestBody),
    });
    
    const response = await bedrock.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    let extractedData;
    try {
      const content = responseBody.content[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      extractedData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch (parseError) {
      extractedData = { error: 'Failed to parse extracted data' };
    }
    
    // Update DynamoDB with extracted data
    await dynamodb.send(new UpdateItemCommand({
      TableName: '${productTable.tableName}',
      Key: { productId: { S: productId } },
      UpdateExpression: 'SET extractedData = :data, processingStatus = :status, updatedAt = :time',
      ExpressionAttributeValues: {
        ':data': { S: JSON.stringify(extractedData) },
        ':status': { S: 'COMPLETED' },
        ':time': { S: new Date().toISOString() }
      }
    }));
    
  } catch (error) {
    console.error('Error processing image:', error);
    
    // Update status to FAILED if we can extract productId
    try {
      const record = event.Records[0];
      const objectKey = record.s3.object.key;
      const productId = objectKey.split('/')[1].split('-')[0];
      
      await dynamodb.send(new UpdateItemCommand({
        TableName: '${productTable.tableName}',
        Key: { productId: { S: productId } },
        UpdateExpression: 'SET processingStatus = :status, updatedAt = :time, errorMessage = :error',
        ExpressionAttributeValues: {
          ':status': { S: 'FAILED' },
          ':time': { S: new Date().toISOString() },
          ':error': { S: error.message }
        }
      }));
    } catch (updateError) {
      console.error('Failed to update error status:', updateError);
    }
  }
};`),
      environment: {
        TABLE_NAME: productTable.tableName,
      },
    });

    // Data retrieval Lambda function
    const retrieveFunction = new lambda.Function(this, 'RetrieveFunction112820251537', {
      functionName: `data-retriever-112820251537`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
const { DynamoDBClient, ScanCommand, GetItemCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { pathParameters } = event;
    
    if (pathParameters && pathParameters.id) {
      // Get specific product
      const result = await dynamodb.send(new GetItemCommand({
        TableName: '${productTable.tableName}',
        Key: { productId: { S: pathParameters.id } }
      }));
      
      if (!result.Item) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Product not found' })
        };
      }
      
      const item = {
        productId: result.Item.productId.S,
        imageUrl: result.Item.imageUrl ? result.Item.imageUrl.S : null,
        processingStatus: result.Item.processingStatus.S,
        createdAt: result.Item.createdAt ? result.Item.createdAt.S : null,
        updatedAt: result.Item.updatedAt ? result.Item.updatedAt.S : null,
        extractedData: result.Item.extractedData ? JSON.parse(result.Item.extractedData.S) : null,
        errorMessage: result.Item.errorMessage ? result.Item.errorMessage.S : null
      };
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(item)
      };
    } else {
      // Get all products
      const result = await dynamodb.send(new ScanCommand({
        TableName: '${productTable.tableName}'
      }));
      
      const items = result.Items.map(item => ({
        productId: item.productId.S,
        imageUrl: item.imageUrl ? item.imageUrl.S : null,
        processingStatus: item.processingStatus.S,
        createdAt: item.createdAt ? item.createdAt.S : null,
        updatedAt: item.updatedAt ? item.updatedAt.S : null,
        extractedData: item.extractedData ? JSON.parse(item.extractedData.S) : null,
        errorMessage: item.errorMessage ? item.errorMessage.S : null
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(items)
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};`),
      environment: {
        TABLE_NAME: productTable.tableName,
      },
    });

    // S3 event notification to trigger OCR processing
    imageBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(ocrFunction),
      { prefix: 'images/' }
    );

    // API Gateway
    const api = new apigateway.RestApi(this, 'ProductOCRAPI112820251537', {
      restApiName: `product-ocr-api-112820251537`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // API endpoints
    const uploadIntegration = new apigateway.LambdaIntegration(uploadFunction);
    const retrieveIntegration = new apigateway.LambdaIntegration(retrieveFunction);

    api.root.addResource('upload').addMethod('POST', uploadIntegration);
    
    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', retrieveIntegration);
    productsResource.addResource('{id}').addMethod('GET', retrieveIntegration);

    // Output API Gateway URL
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: imageBucket.bucketName,
      description: 'S3 Bucket Name',
    });
  }
}
