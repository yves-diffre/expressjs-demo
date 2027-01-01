import { env } from "./env";
import { logger } from "./logger";
import { redis } from "./redis";

export function cache<T>(schema: string, seconds: number) {
  const getKey = (key: string) => {
    return `${env.app.name}:caches:${schema}-${key}`;
  };
  return {
    getValue: async (key: string) => {
      try {
        const value = await redis.get(getKey(key));
        if (value) {
          return JSON.parse(value) as T;
        }
      } catch (error) {
        logger.emit("ERROR", "Cache retrieval failed", {
          exception: error,
        });
      }
    },
    setValue: async (key: string, value: T) => {
      try {
        await redis.setEx(getKey(key), seconds, JSON.stringify(value));
      } catch (error) {
        logger.emit("ERROR", "Cache storage failed", {
          exception: error,
        });
      }

      return value;
    },
    deleteValue: async (key: string) => {
      try {
        await redis.del(getKey(key));
      } catch (error) {
        logger.emit("ERROR", "Cache deletion failed", {
          exception: error,
        });
      }
    },
  };
}
