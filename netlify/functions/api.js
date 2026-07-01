const serverless = require('serverless-http');
const app = require('../../src/app');

// Wrap express app in serverless-http handler
module.exports.handler = serverless(app);
