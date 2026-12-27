import express from "express"
import auth from "../middleWare/authUser.js";
import {sendMessage, getMessage} from "../controllers/msgController.js"
import authenticatedRateLimiter from "../middleWare/authenticatedRateLimiter.js"
import tokenUsageMiddleware from "../middleWare/tokenUsageMiddleware.js";
import loadUserMiddleware from "../middleWare/loadUserMiddleware.js";

const msgRouter = express.Router();
msgRouter.use(auth);
msgRouter.use(authenticatedRateLimiter);

msgRouter.post("/",tokenUsageMiddleware,loadUserMiddleware,sendMessage);
msgRouter.get("/:chatId",loadUserMiddleware,getMessage);
msgRouter.post("/:chatId",tokenUsageMiddleware,loadUserMiddleware,sendMessage);

export default msgRouter;