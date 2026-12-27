import { createClient } from "redis";
if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is missing");
}
const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on("error", (error) => {
    console.log("Redis error:", error);
});

const connectRedis = async () => {
    await redisClient.connect();
    console.log("Redis connected successfully");
};

export { redisClient, connectRedis };