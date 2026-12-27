import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import User from "../model/userSchema.js";
import {validateUser, loginSchema} from "../validators/userValidate.js";
import Chat from "../model/chatSchema.js";
import Message from "../model/msgSchema.js";
import {redisClient} from "../config/redis.js";

const createToken = (email,id)=>{
    if(!process.env.JWT_SECRET){
        throw new Error("JWT Secret key is missing");
    }
    const token = jwt.sign(
        {
            id : id,
            email : email
        },
        process.env.JWT_SECRET,
        {expiresIn : "2h"}
    );
    return token;
}

const cookiesOption = {
    httpOnly : true,
    secure : false,
    maxAge : 1000 * 60 * 60 * 2
}

export const signup = async(req,res)=>{
    try{
        const result = validateUser.safeParse(req.body);
        if(!result.success){
            return res.status(400).json({
                "message" : result.error.issues[0].message
            })
        }
        const {name,age,email,password} = result.data;
        const isAnyExistingEmail = await User.findOne({email});
        if(isAnyExistingEmail){
            return res.status(409).json({
                message : "Email is already existed"
            })
        }

        const hash = await bcrypt.hash(password,12);
        const user = await User.create({
            name,
            age,
            email,
            password : hash
        });

        const token = createToken(email,user._id);
        res.cookie("token",token,cookiesOption);

        res.status(201).json({
            message : "User is created"
        })
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            "message" : "Internal Server error"
        })
    }

}

export const login = async(req,res)=>{
    try{
        const result = loginSchema.safeParse(req.body);
        
        if(!result.success){
            return res.status(400).json({
                "message" : result.error.issues[0].message
            })
        }
        const {email,password} = result.data;
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({message : "Email or password is wrong"});
        }
        const isSame = await bcrypt.compare(password,user.password);
        if(!isSame){
            return res.status(404).json({message : "Email or password is wrong"});
        }

        const token = createToken(email,user._id);
        res.cookie("token",token,cookiesOption);

        res.status(200).json({"message" : "User logged in successfully"});
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message : "Internal Server Error"
        })
    }
}


export const logout = async (req,res)=>{
    try{
        if(req.token){
            const token = req.token;
            const payload = req.tokenPayload;
            const currentTime = Math.floor(Date.now() / 1000);
            const remainingTime = payload.exp - currentTime;
            if(remainingTime > 0){
                await redisClient.set(
                    `blocklist:${token}`,
                    "blocked",
                    {
                        EX: remainingTime
                    }
                );
            }
        }
        res.clearCookie("token",{
            httpOnly: true,
            secure: false,
        })
        res.status(200).json({
            message: "User Logged Out Successfully"
        })
    }
    catch(error){
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}
export const profile = async(req,res)=>{
    try{
        const user = req.user;
        res.status(200).json({
            name:req.user.name,
            age: req.user.age,
            usage: req.user.usage,
            email: req.user.email
        });
    }
    catch(err){
        console.log(err);
        res.status(500).json({"message" : "Internal Server Error"});
    }
}

export const deleteAccount = async (req,res)=>{
    try{
        const userId = req.user._id;
        await Message.deleteMany({userId});
        await Chat.deleteMany({userId});
        await User.deleteOne({_id: userId});

        res.clearCookie("token", {
        httpOnly: true,
        secure: false,
        });

        res.status(200).json({
        message: "Account deleted successfully"
        });
    }
    catch(err){
        res.status(500).json({
            message: "Internal Server Error"
        })
    }
}