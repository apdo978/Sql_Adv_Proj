
import {   validationResult } from "express-validator";
import sequelize from "../Configuration/Sequelize.js";
const loginInstructor =async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        const [result] = await sequelize.query(`EXEC sp_InstructorLogin @email = :email, @password = :password`, {
            replacements: {
                email: req.body.email,
                password: req.body.password,
                queryType: sequelize.QueryTypes.SELECT
            }
        
        });
        
        if (result[0]?.Success === 0) {
            return res.status(400).json({ success: false, data: "Invalid email or password" });
        }
        return res.status(200).json({ success: true, data:{InstructorData:result[0]||null, courses:result.slice(1)||null,track:result[result.length-1]||null}  });
    } 
    catch (error) {
        res.status(500).json({ success: false, data: "error occurred or user not found", error: error.message });
        
    }
}


const registerInstructor = async (req, res) => {
if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
          await sequelize.query(`EXEC insert_instructor @instructorname = :instructorname, @email = :email,@password = :password, @deptid = :deptid`, {
        replacements: {
            instructorname: req.body.instructorname,
            email: req.body.email,
            password: req.body.password,
            deptid: req.body.deptid
        }
    });
    return res.status(201).json({ success: true, data: "Instructor registered successfully" });

}
catch (error) {
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }

}

const showStudents = async (req, res) => {
    try {
        const students = await sequelize.query(`EXEC select_student @studentId = :studentId`, {
            replacements: {
                studentId: req.params.studentId||null
            },
            type: sequelize.QueryTypes.SELECT
        });
        
        return res.status(200).json({ success: true, data: students });
    } 
    catch (error) {
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }
}
const assignStudentToTrack = async (req, res) => {
if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        await sequelize.query(`EXEC assignStudentToTrack @studentid = :studentid, @trackid = :trackid`, {
            replacements: {
                studentid: req.body.studentid,
                trackid: req.body.trackid
            },
            queryType: sequelize.QueryTypes.RAW
        });
        return res.status(200).json({ success: true, data: "Student assigned to track successfully" });

    }
    catch (error) {
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }
}


export { registerInstructor, loginInstructor, showStudents, assignStudentToTrack };