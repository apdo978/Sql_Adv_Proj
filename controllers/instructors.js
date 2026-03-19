
import {   validationResult } from "express-validator";
import sequelize from "../Configuration/Sequelize.js";
import ExcelJS from 'exceljs';


const loginInstructor =async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        const result = await sequelize.query(`CALL sp_InstructorLogin(:email, :password)`, {
            replacements: {
                email: req.body.email,
                password: req.body.password
            },
            type: sequelize.QueryTypes.SELECT
        });
        
        const instructorData = Object.values(result[0] || {})[0];
        const coursesData = Object.values(result[1] || {});
        let trackData = null;
        if (result.length > 2) {
            trackData = Object.values(result[result.length - 1] || {})[0];
        } else if (coursesData.length > 0 && coursesData[coursesData.length-1].trackname) {
             trackData = coursesData.pop();
        }

        if (instructorData?.Success === 0) {
            return res.status(400).json({ success: false, data: "Invalid email or password" });
        }
        return res.status(200).json({ success: true, data:{InstructorData:instructorData||null, courses:coursesData||null,track:trackData||null}  });
    } 
    catch (error) {
        res.status(500).json({ success: false, data: "error occurred or user not found", error: error.message });
        
    }
}


const registerInstructor = async (req, res) => {
if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    console.log(req.body);
    
    try {
          await sequelize.query(`CALL insert_instructor(:instructorname, :email,  :deptid, :password)`, {
        replacements: {
            instructorname: req.body.instructorname,
            email: req.body.email,
            password: req.body.password,
            deptid: req.body.deptid
        },
    });
    return res.status(201).json({ success: true, data: "Instructor registered successfully" });

}
catch (error) { 
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }

}

const showStudents = async (req, res) => {
    try {
        const studentsData = await sequelize.query(`CALL select_student(:studentId)`, {
            replacements: {
                studentId: req.params.studentId||null
            },
            type: sequelize.QueryTypes.SELECT
        });
        
        const studentsList = Object.values(studentsData[0] || {});
        return res.status(200).json({ success: true, data: studentsList });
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
        await sequelize.query(`CALL assignStudentToTrack(:studentid, :trackid)`, {
            replacements: {
                studentid: req.body.studentid,
                trackid: req.body.trackid
            },
            // type: sequelize.QueryTypes.SELECT
        });
        return res.status(200).json({ success: true, data: "Student assigned to track successfully" });

    }
    catch (error) {
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }
}

const getInstructorDashboardMetrics = async (req, res) => {
    try {
        const { instructorId } = req.params;

        if (!instructorId) return res.status(400).json({ success: false, message: 'Instructor ID is required' });

        const [metricsRaw] = await sequelize.query('CALL get_instructor_metrics(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });
        const perfRaw = await sequelize.query('CALL get_instructor_course_performance(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });
        const examsRaw = await sequelize.query('CALL get_instructor_recent_exams(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });

        // The exact data payload parsing logic for MySQL SP output format:
        let metrics = metricsRaw || {};
        if (metrics && typeof metrics === 'object' && Object.keys(metrics).some(k => !isNaN(k))) {
            metrics = Object.values(metrics)[0];
        }

        const coursePerformance = Array.isArray(perfRaw) ? perfRaw : Object.values(perfRaw || []);
        const recentExams = Array.isArray(examsRaw) ? examsRaw : Object.values(examsRaw || []);

        return res.status(200).json({
            success: true,
            data: {
                metrics,
                coursePerformance,
                recentExams
            }
        });
    } catch (error) {
        console.error("Dashboard Metrics Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
}

const exportInstructorReportExcel = async (req, res) => {
    try {
        const { instructorId } = req.params;

        if (!instructorId) return res.status(400).json({ success: false, message: 'Instructor ID is required' });

        const [metricsRaw] = await sequelize.query('CALL get_instructor_metrics(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });
        const perfRaw = await sequelize.query('CALL get_instructor_course_performance(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });
        const examsRaw = await sequelize.query('CALL get_instructor_recent_exams(:instructorId)', {
            replacements: { instructorId },
            type: sequelize.QueryTypes.RAW
        });

        let metrics = metricsRaw || {};
        if (metrics && typeof metrics === 'object' && Object.keys(metrics).some(k => !isNaN(k))) {
            metrics = Object.values(metrics)[0];
        }

        const coursePerformance = Array.isArray(perfRaw) ? perfRaw : Object.values(perfRaw || []);
        const recentExams = Array.isArray(examsRaw) ? examsRaw : Object.values(examsRaw || []);

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Examination System';
        
        // Tab 1: Overview
        const overviewSheet = workbook.addWorksheet('Overview');
        overviewSheet.columns = [
            { header: 'Metric', key: 'metric', width: 30 },
            { header: 'Value', key: 'value', width: 15 }
        ];
        overviewSheet.addRow({ metric: 'Total Courses Taught', value: metrics.total_courses || 0 });
        overviewSheet.addRow({ metric: 'Total Students Taught', value: metrics.total_students_taught || 0 });
        overviewSheet.addRow({ metric: 'Total Exams Conducted', value: metrics.total_exams_conducted || 0 });
        overviewSheet.addRow({ metric: 'Overall Average Grade', value: metrics.overall_average_grade || 0 });
        
        // Tab 2: Course Performance
        const perfSheet = workbook.addWorksheet('Course Performance');
        perfSheet.columns = [
            { header: 'Course ID', key: 'courseid', width: 10 },
            { header: 'Course Name', key: 'coursename', width: 30 },
            { header: 'Total Exams Taken', key: 'total_exams', width: 20 },
            { header: 'Average Grade', key: 'average_grade', width: 15 },
            { header: 'Pass Rate (%)', key: 'pass_rate', width: 15 }
        ];
        coursePerformance.forEach(cp => {
            perfSheet.addRow({
                courseid: cp.courseid,
                coursename: cp.coursename,
                total_exams: cp.total_exams,
                average_grade: cp.average_grade,
                pass_rate: cp.pass_rate
            });
        });

        // Tab 3: Recent Exams
        const historySheet = workbook.addWorksheet('Recent Exams');
        historySheet.columns = [
            { header: 'Exam ID', key: 'examid', width: 10 },
            { header: 'Course Name', key: 'coursename', width: 30 },
            { header: 'Student Name', key: 'studentname', width: 30 },
            { header: 'Grade', key: 'grade', width: 10 },
            { header: 'Date Taken', key: 'date', width: 25 }
        ];
        recentExams.forEach(exam => {
            historySheet.addRow({
                examid: exam.examid,
                coursename: exam.coursename,
                studentname: exam.studentname,
                grade: exam.grade,
                date: exam.ExamStartedAt ? new Date(exam.ExamStartedAt).toLocaleString() : ''
            });
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=Instructor_${instructorId}_Report.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error("Export Excel Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
}


export { registerInstructor, loginInstructor, showStudents, assignStudentToTrack, getInstructorDashboardMetrics, exportInstructorReportExcel };