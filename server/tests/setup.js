import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterEach, afterAll } from '@jest/globals';
import { env } from '../config/env.js';

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  env.nodeEnv = 'test';
  env.jwtSecret = 'test-jwt-secret-key-for-jest';
  env.tavilyApiKey = 'test-tavily-key';
  env.geminiApiKey = 'test-gemini-key';

  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 120000);

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
