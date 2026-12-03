import process from 'node:process';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1' } });
process.env.MONGODB_URI = mongo.getUri('portfolio_tracker_2_postman');
console.log('Using a temporary MongoDB database for Postman API testing. Data is cleared when this process stops.');
await import('../server/index.js');

const shutdown = async () => {
  await mongo.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
