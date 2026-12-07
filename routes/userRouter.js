import express from "express";
import {login,signup,logout,profile,deleteAccount} from "../controllers/userController.js"
import auth from "../middleWare/authUser.js";


const userRouter = express.Router();

userRouter.post("/login",login);
userRouter.post("/signup",signup);
userRouter.post("/logout",auth,logout);
userRouter.get("/profile",auth,profile);
userRouter.delete("/delete",auth,deleteAccount);

export default userRouter;