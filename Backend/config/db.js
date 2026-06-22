import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import dns from 'dns';

// FORCE Google DNS for this process to bypass ISP-level querySrv blocks
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log("⚡ System: DNS Override enabled (Using Google 8.8.8.8)");
} catch (e) {
    console.warn("⚠️ System: Could not override DNS, using default settings.");
}

// Enable Mongoose debug mode to see exact driver logs
mongoose.set('debug', true);

const connectDB = async () => {
    let uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    
    // Check if URI exists and isn't a known placeholder
    const isPlaceholder = !uri || uri.includes('your_mongodb') || uri.includes('<your_username>') || uri.includes('<db_password>');

    // Setup global listeners
    mongoose.connection.on('connected', () => console.log('✅ Global Event: Mongoose connected to DB'));
    mongoose.connection.on('error', (err) => console.error(`❌ Global Event: Mongoose error: ${err.message}`));
    mongoose.connection.on('disconnected', () => console.warn('⚠️ Global Event: Mongoose disconnected'));

    if (!isPlaceholder) {
        try {
            console.log("⏳ System: Initializing Atlas Connection (Bypassing ISP DNS)...");
            
            await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 10000, 
            });

            return; // Success
        } catch (error) {
            console.error(`❌ System: Connection Attempt Failed: ${error.message}`);
            console.log("🔄 System: Falling back to Local Memory Database...");
        }
    }

    try {
        const mongoServer = await MongoMemoryServer.create();
        const memUri = mongoServer.getUri();
        await mongoose.connect(memUri);
        console.log('✅ System: Successfully running on Local Memory Server.');
    } catch (err) {
        console.error('Fatal: Could not start fallback database', err);
        process.exit(1);
    }
};

export default connectDB;
