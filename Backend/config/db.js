import mongoose from 'mongoose';
import { db_url } from './config.js';

async function connectDB(){
  await mongoose.connect(db_url).then(() =>{
     console.log("database connected");
  }).catch((err) =>{
      console.error('MongoDB connection error:', err)
          process.exit(1);
  })
}

export { connectDB };