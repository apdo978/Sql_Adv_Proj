import {  query, validationResult } from "express-validator";
import sequelize from "../Configuration/Sequelize.js";
import student from "../models/student.js";
import ExcelJS from 'exceljs';


const registerStudent = async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        /*CALL insert_student(:studentname, :email, :password) */
        /*EXEC insert_student @studentname = :studentname, @email = :email,@trackid = :trackid ,@password = :password*/ //mssql
        
         const result =  await sequelize.query(`CALL insert_student(:studentname, :email, :trackid, :password)`, {
        replacements: {
            studentname: req.body.studentname,
            email: req.body.email,
            trackid: req.body.trackid || null, //for my sql dropped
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
        /*`EXEC sp_StudentLogin @email = :email, @password = :password` */
        const result = await sequelize.query(`call sp_StudentLogin (:email, :password)`, {
       type: sequelize.QueryTypes.SELECT,
            replacements: {
                email: req.body.email,
                password: req.body.password,
            }
        });
        const studentData = Object.values(result[0])[0]; 
        const courses = Object.values(result[1]);
      
        if (studentData?.StatusMessage !=="Success") {
            return res.status(400).json({ success: false, data: "Invalid email or password" });
            
        }
        return res.status(200).json({ success: true, data: {student:studentData, courses: courses} });
    } catch (error) {
        return res.status(500).json({ success: false, data: "error occurred or user not found", error: error.message });
    }
}

const getStudentDashboardMetrics = async (req, res) => {
    try {
        const { studentId } = req.params;
        
        // Ensure studentId is provided
        if (!studentId) return res.status(400).json({ success: false, message: 'Student ID is required' });

        const [metricsResult] = await sequelize.query('CALL get_student_metrics(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        // Handle MySQL procedure return structure which might differ slightly
        const metrics = (metricsResult && Object.values(metricsResult)[0]) || { total_exams: 0, average_score: 0, pass_rate: 0 };

        const progressResult = await sequelize.query('CALL get_student_progress(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        const progress = Object.values(progressResult || []);

        const topicStrengthResult = await sequelize.query('CALL get_student_topic_strength(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        const topicStrength = Object.values(topicStrengthResult || []);

        return res.status(200).json({
            success: true,
            data: {
                metrics,
                progress,
                topicStrength
            }
        });
    } catch (error) {
        console.error("Dashboard Metrics Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
}

const exportStudentReportExcel = async (req, res) => {
    try {
        const { studentId } = req.params;

        if (!studentId) return res.status(400).json({ success: false, message: 'Student ID is required' });

        // Retrieve data
        const [metricsResult] = await sequelize.query('CALL get_student_metrics(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        const metrics = metricsResult || { total_exams: 0, average_score: 0, pass_rate: 0 };
console.log(metricsResult,"1");
console.log(metrics,"2");

        const progressResult = await sequelize.query('CALL get_student_progress(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        const progress = Object.values(progressResult || []);

        const topicStrengthResult = await sequelize.query('CALL get_student_topic_strength(:studentId)', {
            replacements: { studentId },
            type: sequelize.QueryTypes.RAW
        });
        const topicStrength = Object.values(topicStrengthResult || []);

        // Initialize ExcelJS Workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Examination System';
        
        // Tab 1: Overview
        const overviewSheet = workbook.addWorksheet('Overview');
        overviewSheet.columns = [
            { header: 'Metric', key: 'metric', width: 25 },
            { header: 'Value', key: 'value', width: 15 }
        ];
        overviewSheet.addRow({ metric: 'Total Exams Taken', value: metrics.total_exams || 0 });
        overviewSheet.addRow({ metric: 'Average Score', value: metrics.average_score || 0 });
        overviewSheet.addRow({ metric: 'Pass Rate (%)', value: metrics.pass_rate || 0 });
        
        // Tab 2: Exam History
        const historySheet = workbook.addWorksheet('Exam History');
        historySheet.columns = [
            { header: 'Exam ID', key: 'examid', width: 10 },
            { header: 'Course Name', key: 'coursename', width: 30 },
            { header: 'Grade', key: 'grade', width: 10 },
            { header: 'Date Taken', key: 'date', width: 25 }
        ];
        progress.forEach(exam => {
            historySheet.addRow({
                examid: exam.examid,
                coursename: exam.coursename || exam.courseName || '',
                grade: exam.grade,
                date: exam.ExamStartedAt ? new Date(exam.ExamStartedAt).toLocaleString() : ''
            });
        });

        // Tab 3: Topic Strengths
        const topicsSheet = workbook.addWorksheet('Topic Analysis');
        topicsSheet.columns = [
            { header: 'Topic ID', key: 'topicid', width: 10 },
            { header: 'Topic Name', key: 'topicname', width: 25 },
            { header: 'Correct Answers', key: 'correct', width: 20 },
            { header: 'Total Attempted', key: 'attempted', width: 20 },
            { header: 'Strength (%)', key: 'strength', width: 15 }
        ];
        topicStrength.forEach(topic => {
            topicsSheet.addRow({
                topicid: topic.topicid,
                topicname: topic.topicname,
                correct: topic.total_correct_answers,
                attempted: topic.total_questions_attempted,
                strength: topic.strength_percentage
            });
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=Student_${studentId}_Report.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error("Export Excel Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
}

export { registerStudent, loginStudent, getStudentDashboardMetrics, exportStudentReportExcel };