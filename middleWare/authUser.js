import User from "../model/userSchema.js";
import jwt from "jsonwebtoken"

const auth = async(req,res,next)=>{
    try{
        const {token} = req.cookies;
        if(!token){
            return res.status(401).json({
                "message" : "Invalid token"
            })
        }
        const payload = jwt.verify(token,process.env.JWT_SECRET);
        const user = await User.findById(payload.id);
        if(!user){
            return res.status(404).json({"message" : "User is not found"});
        }
        req.user = user;
        next();
    }
    catch(err){
        if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Invalid or expired token" });
        }
        console.log(err);
        res.status(500).json({"message" : "Internal Server Error"});
    }
}
export default auth;