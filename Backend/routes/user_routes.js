import express from "express";
import { createUser, login, RefreshToken } from "../controller/user_controller.js";
import { body } from "express-validator";

let router = express.Router();

router.post("/register",body("name","name is required").notEmpty(),body("email","email is required").notEmpty()
                        ,body("password","password is required").notEmpty(), createUser);

router.post("/login",body("email","email is required").notEmpty()
                        ,body("password","password is required").notEmpty(),login) 

router.post("/refresh-token",RefreshToken)                        


export default router;
