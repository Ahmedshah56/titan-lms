import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

async function run(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is missing.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:15000,family:4});
 const result=await User.updateMany({role:/^(student|teacher|admin)$/i},[{$set:{role:{$toLower:{$trim:{input:'$role'}}}}}]);
 console.log(`Normalized user roles. matched=${result.matchedCount} modified=${result.modifiedCount}`);
 await mongoose.disconnect();
}
run().catch(async e=>{console.error(e.message);await mongoose.disconnect().catch(()=>{});process.exit(1)});
