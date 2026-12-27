import express from "express";
import {login,signup,logout,profile,deleteAccount} from "../controllers/userController.js"
import auth from "../middleWare/authUser.js";
import unauthenticatedRateLimiter from "../middleWare/unauthenticatedRateLimiter.js"
import authenticatedRateLimiter from "../middleWare/authenticatedRateLimiter.js"
import loadUserMiddleware from "../middleWare/loadUserMiddleware.js";


const userRouter = express.Router();

userRouter.post("/login",unauthenticatedRateLimiter,login);
userRouter.post("/signup",unauthenticatedRateLimiter,signup);
userRouter.post("/logout",auth,authenticatedRateLimiter,logout);
userRouter.get("/profile",auth,authenticatedRateLimiter,loadUserMiddleware,profile);
userRouter.delete("/delete",auth,authenticatedRateLimiter,loadUserMiddleware,deleteAccount);

export default userRouter;