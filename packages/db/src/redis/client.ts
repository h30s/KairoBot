import { Redis } from "@upstash/redis";

let instance: Redis | null = null;

export function getRedis(): Redis | null {
  if (instance) return instance;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return null;
  }
  instance = new Redis({ url, token });
  return instance;
}

export type { Redis };
