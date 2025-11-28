import bodyParser from "body-parser";
import express from "express";
import { body } from "express-validator";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import UserRouter from "./routes/user_routes.js";


let app = express();

mongoose.connect("mongodb+srv://amitjidangi:amit123@maincluster.k9eypml.mongodb.net/cft?retryWrites=true&w=majority&appName=MainCluster").then(result=>{

    app.use(bodyParser.json())
    app.use(bodyParser.urlencoded({extended:true}))
    app.use(cookieParser());

    app.use("/user",UserRouter);

    app.listen(3000,()=>{
        console.log("Server Started...");
        
    })
}).catch(err=>{
    console.log(err);
    console.log("Database not Connected");
    
    
})