import dotenv from "dotenv/config";
import express from "express";
import connectDb from "./config/dB.js";
import { connectRedis } from "./config/redis.js";
import cookieParser from "cookie-parser";
import userRouter from "./routes/userRouter.js"
import chatRouter from "./routes/chatRouter.js"
import msgRouter from "./routes/msgRouter.js"


const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
    res.status(200).json({ status: "ok", message: "AI Chatbot Backend is running" });
});
app.use("/user",userRouter);
app.use("/chat",chatRouter);
app.use("/msg",msgRouter);



const startServer = async()=>{
    try{
        await connectDb();
        await connectRedis();
        app.listen(process.env.PORT,()=>{
            console.log(`Server is running at port ${process.env.PORT}`);
        })
    }
    catch(err){
        console.log("Database connection failed");
        console.log(err.message);
    }
}
startServer();