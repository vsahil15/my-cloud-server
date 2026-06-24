import dotenv from 'dotenv';

dotenv.config({path:'./.env'});
const db_url = process.env.mongo_db_url;

export { db_url };