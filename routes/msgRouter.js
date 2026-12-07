import express from "express"
import auth from "../middleWare/authUser.js";
import {sendMessage, getMessage} from "../controllers/msgController.js"

const msgRouter = express.Router();
msgRouter.use(auth);

msgRouter.post("/",sendMessage);
msgRouter.get("/:chatId",getMessage);
msgRouter.post("/:chatId",sendMessage);

export default msgRouter;