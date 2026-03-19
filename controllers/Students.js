import {  validationResult } from "express-validator";
import sequelize from "../Configuration/Sequelize.js";
import student from "../models/student.js";


const registerStudent = async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
         const result =  await sequelize.query(`EXEC insert_student @studentname = :studentname, @email = :email,@trackid = :trackid ,@password = :password`, {
        replacements: {
            studentname: req.body.studentname,
            email: req.body.email,
            trackid: req.body.trackid || null,
            password: req.body.password
        }
    });
    console.log(result);
    
    return res.status(201).json({ success: true, data: "Student registered successfully" });
        
    } catch (error) {
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }

} 

const loginStudent = async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        const [result] = await sequelize.query(`EXEC sp_StudentLogin @email = :email, @password = :password`, {
            replacements: {
                email: req.body.email,
                password: req.body.password
            }
        });
        console.log(result);
        if (result[0].Success === 0) {
            return res.status(400).json({ success: false, data: "Invalid email or password" });
            
        }
        return res.status(200).json({ success: true, data: {student: result[0],courses: result.slice(1)} });
    } catch (error) {
        return res.status(500).json({ success: false, data: "error occurred or user not found", error: error.message });
    }
}


export { registerStudent, loginStudent };