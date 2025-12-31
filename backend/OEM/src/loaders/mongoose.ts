import mongoose from 'mongoose';
import { Db } from 'mongodb';
import config from '../../config';

// 1. Fix the Deprecation Warning
// Setting this to 'false' prepares you for Mongoose 7/8 behavior
mongoose.set('strictQuery', false);

let mongod: any = null;

export default async (): Promise<Db> => {
    try {
        console.info('Connecting to MongoDB at', config.databaseURL);

        // 2. Added connection timeout options for faster failover to in-memory
        const connection = await mongoose.connect(config.databaseURL, {
            connectTimeoutMS: 5000,
            serverSelectionTimeoutMS: 5000,
        });

        console.info('Connected to MongoDB at', config.databaseURL);
        return connection.connection.db!;
    } catch (err) {
        try {
            console.warn('Could not connect to MongoDB at', config.databaseURL, '- falling back to in-memory MongoDB');

            const { MongoMemoryServer } = await import('mongodb-memory-server');
            mongod = await MongoMemoryServer.create();
            const uri = mongod.getUri();

            console.info('mongodb-memory-server started at', uri);
            const connection = await mongoose.connect(uri);

            console.info('Connected to in-memory MongoDB');
            (global as any).__MONGOD__ = mongod;

            return connection.connection.db!;
        } catch (memErr: any) {
            console.error('Failed to start mongodb-memory-server fallback:', memErr);
            throw err;
        }
    }
};