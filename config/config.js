import 'dotenv/config';

export const MONGO_URI = process.env.MONGO_URI;
export const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL;
export const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
export const PORT = process.env.PORT || 3000;

