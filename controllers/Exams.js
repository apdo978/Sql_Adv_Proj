
import sequelize from '../Configuration/Sequelize.js'
import {   validationResult } from "express-validator";

//courseid , studentid,(mcqcount,tf count should be 10 or change the count ), count =10
const generateExam = async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    const t = await sequelize.transaction();
    try {
       // status , statusmessge , examid , studentid
     const exam = await sequelize.query(`CALL generate_exam(:courseId, :studentId, :mcqCount, :tfCount, :count)`, {
        replacements: {
            courseId: req.body.courseId,
            studentId: req.body.studentId,
            mcqCount: req.body.mcqCount || 5,
            tfCount: req.body.tfCount || 10 - (req.body.mcqCount || 5),
            count: req.body.count || 10,
        },
        type: sequelize.QueryTypes.SELECT,
        transaction: t
        });
        
        const examDetails = Object.values(exam[0])[0];


        const questions = await sequelize.query(`CALL getexamquestions(:examid)`, {
            replacements: {
                examid: examDetails.ExamID || examDetails.examid,
            },
             type: sequelize.QueryTypes.SELECT,
                transaction: t
        });
        console.log(questions[0]);
        if(Object.keys(questions[0]).length !==0) {
            await t.commit();
            const questionsList = Object.values(questions[0]);
            return res.status(200).json({ success: true, data: {examDetails: examDetails, questions: questionsList , ExamStartedAt: new Date().toISOString()}  });
        } else {
            await t.rollback();
            return res.status(200).json({ success: true, data: {examDetails: {}, questions: [] } });
        }
    }
    catch (error) {
        if (t) await t.rollback();
        return res.status(500).json({ success: false, data: "Server Error", error: error.message });
    }

}
//exam_answers examid , answer1, answer2 ...
const submitExamAnswers = async (req, res) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, data: errors.array() });
    }

    try {
        const { examID, studentID, answers } = req.body; 
        
        const finalAnswers = answers.split(",");
        while (finalAnswers.length < 10) {
            finalAnswers.push(null);
        }
        const [chk_time]  = await sequelize.query(
            `SELECT ExamStartedAt, grade FROM exam WHERE examid = :examID AND studentid = :studentID`,
            {
                replacements: { examID, studentID },
                type: sequelize.QueryTypes.RAW
            }
        );
        if (!((new Date() - new Date(chk_time[0].ExamStartedAt)) / (1000*60) < 20)) {
    await sequelize.query(
            `CALL exam_answers( 
                :examID, 
                :studentID, 
                :ans1, :ans2, :ans3, :ans4, :ans5, 
                :ans6, :ans7, :ans8, :ans9, :ans10)`,
            {
                replacements: {
                    examID,
                    studentID,
                    ans1: null,
                    ans2: null,
                    ans3: null,
                    ans4: null,
                    ans5: null,
                    ans6: null,
                    ans7: null,
                    ans8: null,
                    ans9: null,
                    ans10: null
                },
                type: sequelize.QueryTypes.SELECT 
            }
        );

       const coreection = await sequelize.query(
        `CALL exam_correction(:examID, :studentID)`,
        {
            replacements: { examID, studentID },
            type: sequelize.QueryTypes.SELECT
        }
        );
        
        const correctionResult = Object.values(coreection[0])[0];
        return res.status(200).json({ 
            success: true, 
            data: {message: "Exam time exceeded. Answers submitted as no answers.", grade: correctionResult.Grade || correctionResult.grade}
        }
        );

    }


     await sequelize.query(
            `CALL exam_answers( 
                :examID, 
                :studentID, 
                :ans1, :ans2, :ans3, :ans4, :ans5, 
                :ans6, :ans7, :ans8, :ans9, :ans10)`,
            {
                replacements: {
                    examID,
                    studentID,
                    ans1: finalAnswers[0] == 'F' ? 'False' : finalAnswers[0] == 'T' ? 'True' : finalAnswers[0],
                    ans2: finalAnswers[1] == 'F' ? 'False' : finalAnswers[1] == 'T' ? 'True' : finalAnswers[1],
                    ans3: finalAnswers[2] == 'F' ? 'False' : finalAnswers[2] == 'T' ? 'True' : finalAnswers[2],
                    ans4: finalAnswers[3] == 'F' ? 'False' : finalAnswers[3] == 'T' ? 'True' : finalAnswers[3],
                    ans5: finalAnswers[4] == 'F' ? 'False' : finalAnswers[4] == 'T' ? 'True' : finalAnswers[4],
                    ans6: finalAnswers[5] == 'F' ? 'False' : finalAnswers[5] == 'T' ? 'True' : finalAnswers[5],
                    ans7: finalAnswers[6] == 'F' ? 'False' : finalAnswers[6] == 'T' ? 'True' : finalAnswers[6],
                    ans8: finalAnswers[7] == 'F' ? 'False' : finalAnswers[7] == 'T' ? 'True' : finalAnswers[7],
                    ans9: finalAnswers[8] == 'F' ? 'False' : finalAnswers[8] == 'T' ? 'True' : finalAnswers[8],
                    ans10: finalAnswers[9] == 'F' ? 'False' : finalAnswers[9] == 'T' ? 'True' : finalAnswers[9]
                },
                type: sequelize.QueryTypes.SELECT 
            }
        );

       const coreection = await sequelize.query(
        `CALL exam_correction(:examID, :studentID)`,
        {
            replacements: { examID, studentID },
            type: sequelize.QueryTypes.SELECT
        }
    );
        const correctionResult2 = Object.values(coreection[0])[0];

        return res.status(200).json({ 
            success: true, 
            data: {message: "Answers submitted successfully", grade: correctionResult2.Grade || correctionResult2.grade}
        });

    } catch (error) {
        console.error("Database Error:", error);
        return res.status(500).json({ 
            success: false, 
            data: {message: "Server Error", error: error.message  }
           
        });
    }
};


const showExamDetails = async (req, res) => {
    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, data: validationResult(req).array() });
    }
    try {
        const { examID, studentID } = req.params; 

        const results = await sequelize.query(
            `CALL GetExamReview_Split(:examID, :studentID)`,
            {
                replacements: { examID, studentID },
                type: sequelize.QueryTypes.SELECT 
            }
        );
   
        const resultItems = Object.values(results[0] || []);

        const questions = resultItems.filter(item => item.questiontext !== undefined);
        const choices = resultItems.filter(item => item.choicetext !== undefined);

        const formattedReview = questions.map(q => ({
            questionid: q.questionid,
            questiontext: q.questiontext,
            selectedLabel: q.SelectedLabel,
            correctLabel: q.CorrectLabel,
            mark: q.mark,
     
            choices: choices
                .filter(c => c.questionid === q.questionid)
                .map(c => ({
                    label: c.choicelabel,
                    text: c.choicetext
                }))
        }));

        return res.status(200).json({
            success: true,
            data: formattedReview
        });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

const getStudentExams = async (req, res) => {
    try {
    ; 

        const exams = await sequelize.query(
            `CALL GetStudentExamsHistory(:studentId)`,
            {
                replacements: { studentId: req.params.studentID },
                type: sequelize.QueryTypes.SELECT
            }
        );

        return res.status(200).json({
            success: true,
            data: Object.values(exams[0] || [])
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

const checkExamStatus = async (req, res) => {
    try {


        const [exam] = await sequelize.query(
            `SELECT ExamStartedAt, grade FROM exam WHERE examid = :examId AND studentid = :studentId`,
            {
                replacements: {  examId: req.params.examId, studentId: req.params.studentID },
                type: sequelize.QueryTypes.RAW
            }
        );

        if (!exam.length) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        const { ExamStartedAt, grade } = exam[0];

        if (grade !== null) {
            return res.status(200).json({ success: false, status: "SUBMITTED", message: "Exam already submitted" });
        }

        const currentTime = new Date();
        const startTime = new Date(ExamStartedAt);
        const diffInMinutes = Math.floor((currentTime - startTime) / (1000 * 60));
        const diffInSeconds = Math.floor((currentTime - startTime) / 1000);

        if (diffInMinutes > 15) {
            return res.status(200).json({ success: false, status: "TIMEOUT", message: "Exam time has expired" });
        }
      const questions = await sequelize.query(`CALL getexamquestions(:examid)`, {
            replacements: {
                examid:  req.params.examId ,
            },
             type: sequelize.QueryTypes.SELECT,
        });
        const questionsList = Object.values(questions[0] || []);
        return res.status(200).json({ success: true, status: "ACTIVE",questions: questionsList ,startTime,remainingMinutes: `${15 - diffInMinutes}.${60 - diffInSeconds % 60}` });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};


const test = async (req, res) => {
    try {
        console.log(req.query.choiceid);
        
        const data = await sequelize.query(`CALL select_choice(:choiceid)`, {
            replacements: { choiceid: req.query.choiceid },
            type: sequelize.QueryTypes.SELECT
        });
        const choiceObject = Object.values(data[0] || [])[0];
        res.status(200).json({ success: true, data: choiceObject || data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};


export { generateExam, submitExamAnswers, showExamDetails, getStudentExams, checkExamStatus, test };