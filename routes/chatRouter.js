import express from "express";
import auth from "../middleWare/authUser.js";
import {getRecentChat,getSingleChat,createChat,deleteChat} from "../controllers/chatContoller.js";
import authenticatedRateLimiter from "../middleWare/authenticatedRateLimiter.js"
import loadUserMiddleware from "../middleWare/loadUserMiddleware.js";

const chatRouter = express.Router();
chatRouter.use(auth);
chatRouter.use(authenticatedRateLimiter);
chatRouter.use(loadUserMiddleware);

chatRouter.get("/getRecentChat",getRecentChat);
chatRouter.post("/createChat",createChat);
chatRouter.get("/:chatId",getSingleChat);
chatRouter.delete("/:chatId",deleteChat);

export default chatRouter;