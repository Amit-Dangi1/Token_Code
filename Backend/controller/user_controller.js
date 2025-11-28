import { validationResult } from "express-validator";
import validator from "validator";
import { User } from "../model/user_model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const createUser = async (req,res,next) => {
    try {
        let datavalidator = validationResult(req);
        if(!datavalidator.isEmpty())
            return res.status(400).json({message:datavalidator.array()[0].msg});
        let{name,email,password} = req.body;
          if(!validator.isEmail(email))
          return res.status(400).json({message:"Invalid Email"});

          let isUser = await User.findOne({email});
          if(isUser)
            return res.status(409).json({message:"Email Already exists"});
        password = await bcrypt.hash(password,12);
        let user = await User.insertOne({name,email,password});
        if(!user)
            return res.status(500).json({message:"User not Create(Internal Server Erorr"})
            return res.status(201).json({message:"User Create"})
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error"});
        
    }
};

export const login = async (req,res,next) => {
    try {
        let datavalidator = validationResult(req);
        if(!datavalidator.isEmpty())
            return res.status(400).json({message:datavalidator.array()[0].msg})
        let{email,password} = req.body;
        let isEmail = await User.findOne({email});
        if(!isEmail)
            return res.status(401).json({message:"Incorrect Email"});
        let isPassword = await bcrypt.compare(password,isEmail.password);
        if(!isPassword)
            return res.status(401).json({message:"Incorrect Password"});

        let token1 = generateToken(isEmail._id,isEmail.name,isEmail.email);
        let refreshtoken1 = createRefreshToken(isEmail._id,isEmail.name,isEmail.email)
        res.cookie("token",token1);
         isEmail.refreshToken.push({token:refreshtoken1});
         await isEmail.save()
        return res.status(200).json({message:"Login Success",isEmail,token1,refreshtoken1});
    } catch (error) {
        console.log(error);
        return res.status(500).json({message:"Internal Server Error"});
        
    }
};

export const RefreshToken = async (req,res,next) => {
    try {
        let{refreshtoken} = req.body;
        if(!refreshtoken)
            return res.status(400).json({message:"Refresh token rquired"});
        jwt.verify(refreshtoken,"amitdangi",async(err,payload)=>{
            if(err){
        return res.status(403).json({message:"Invalid Token",errorname:err.message});  
            }
            let user = await User.findOne({_id:payload.id});
            if(!user)
                return res.status(404).jsone({message:"User not Founfd"});
            let tokenentry = user.refreshToken.find(rt=>rt.token===refreshtoken);
            if(!tokenentry){
                return res.status(403).json({message:" Refresh token revocked"})
            }
            user.refreshToken= user.refreshToken.filter(rt=>rt.token!==refreshtoken);
            const newpayload = {id:user._id,email:user.email};
            const newAtoken = generateToken(user._id,user.name,user.email);
            const newrtoken = createRefreshToken(user._id,user.name,user.email);
            user.refreshToken.push({token:newrtoken})
            await user.save();
            return res.status(200).json({accesstoken:newAtoken,newrefreshtoken:newrtoken})
     })


    } catch (error) {
        console.log(error);
        return res.status(403).json({message:"Invalid Token",errorname:error.message});
        
    }
};

export const Logout = async (req,res,next) => {
    try {
        let{refreshtoken} = req.body;
        if(!refreshtoken)
            return res.status(400).json({message:"Token is required"});
        let decode = jwt.verify(refreshtoken,"amitdangi");
        const user = await User.findOne({_id:decode.id});
        if(!user)
            return res.status(200).json({message:"Logout"});
        user.refreshToken=user.refreshToken.filter(rt=>rt.token!==refreshtoken);
        await user.save();
        res.json({message:"Logout"})

    } catch (error) {
        
    }
};

function generateToken(id,name,email){
    let payload = {id,name,email};
    const token = jwt.sign(payload,"amitdangi",{"expiresIn":"1m"});
    return token;
};

function createRefreshToken(id,name,email){
        let payload = {id,name,email};
    let token = jwt.sign(payload,"amitdangi",{"expiresIn":"7d"});
    return token;
}