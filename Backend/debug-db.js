import 'dotenv/config';
import mongoose from 'mongoose';

const testConnection = async () => {
    const uri = process.env.MONGO_URI;
    console.log("🔍 Checking connection to:", uri.split('@')[1]); // Log only the cluster part for safety
    
    try {
        await mongoose.connect(uri, { 
            serverSelectionTimeoutMS: 10000 
        });
        console.log("✅ SUCCESS: Connected to MongoDB Atlas!");
        process.exit(0);
    } catch (error) {
        console.log("❌ FAILURE: Detailed Error Below:");
        console.log("------------------------------------");
        console.error(error);
        console.log("------------------------------------");
        
        if (error.message.includes('ECONNREFUSED')) {
            console.log("💡 DIAGNOSIS: Network/Firewall is still blocking the connection.");
        } else if (error.message.includes('Authentication failed')) {
            console.log("💡 DIAGNOSIS: The username or password in your .env is incorrect.");
        } else if (error.message.includes('querySrv')) {
            console.log("💡 DIAGNOSIS: DNS issues. You might need to change your laptop DNS to 8.8.8.8.");
        }
        process.exit(1);
    }
};

testConnection();
