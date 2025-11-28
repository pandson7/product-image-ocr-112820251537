#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { ProductOCRStack112820251537 } from '../lib/backend-stack';

const app = new cdk.App();
new ProductOCRStack112820251537(app, 'ProductOCRStack112820251537', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
