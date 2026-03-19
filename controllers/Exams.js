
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
     const exam = await sequelize.query(`EXEC generate_exam @courseId = :courseId, @studentId = :studentId, @mcqCount = :mcqCount, @tfCount = :tfCount`, {
        replacements: {
            courseId: req.body.courseId,
            studentId: req.body.studentId,
            mcqCount: req.body.mcqCount || 5,
            tfCount: req.body.tfCount || 10 - (req.body.mcqCount || 5),
        },
        type: sequelize.QueryTypes.RAW,
        transaction: t
        });
        const questions = await sequelize.query(`EXEC getexamquestions @examid = :examid`, {
            replacements: {
                examid: exam[0][0].ExamID,
            },
             type: sequelize.QueryTypes.RAW,
                transaction: t
        });
        await t.commit();
        return res.status(200).json({ success: true, data: {examDetails: exam[0][0], questions: questions[0] , ExamStartedAt: new Date().toISOString()}  });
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
            `EXEC exam_answers 
                @examID = :examID, 
                @studentID = :studentID, 
                @ans1 = :ans1, @ans2 = :ans2, @ans3 = :ans3, @ans4 = :ans4, @ans5 = :ans5, 
                @ans6 = :ans6, @ans7 = :ans7, @ans8 = :ans8, @ans9 = :ans9, @ans10 = :ans10`,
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
                type: sequelize.QueryTypes.RAW 
            }
        );

       const coreection = await sequelize.query(
        `EXEC exam_correction @examID = :examID, @studentID = :studentID`,
        {
            replacements: { examID, studentID },
            type: sequelize.QueryTypes.RAW
        }
        );
        
        return res.status(200).json({ 
            success: true, 
            data: {message: "Exam time exceeded. Answers submitted as no answers.", grade: coreection[0][0].Grade}
        }
        );

    }


     await sequelize.query(
            `EXEC exam_answers 
                @examID = :examID, 
                @studentID = :studentID, 
                @ans1 = :ans1, @ans2 = :ans2, @ans3 = :ans3, @ans4 = :ans4, @ans5 = :ans5, 
                @ans6 = :ans6, @ans7 = :ans7, @ans8 = :ans8, @ans9 = :ans9, @ans10 = :ans10`,
            {
                replacements: {
                    examID,
                    studentID,
                    ans1: finalAnswers[0],
                    ans2: finalAnswers[1],
                    ans3: finalAnswers[2],
                    ans4: finalAnswers[3],
                    ans5: finalAnswers[4],
                    ans6: finalAnswers[5],
                    ans7: finalAnswers[6],
                    ans8: finalAnswers[7],
                    ans9: finalAnswers[8],
                    ans10: finalAnswers[9]
                },
                type: sequelize.QueryTypes.RAW 
            }
        );

       const coreection = await sequelize.query(
        `EXEC exam_correction @examID = :examID, @studentID = :studentID`,
        {
            replacements: { examID, studentID },
            type: sequelize.QueryTypes.RAW
        }
    );


        return res.status(200).json({ 
            success: true, 
            data: {message: "Answers submitted successfully", grade: coreection[0][0].Grade}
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
            `EXEC GetExamReview_Split @examID = :examID, @studentID = :studentID`,
            {
                replacements: { examID, studentID },
                type: sequelize.QueryTypes.RAW 
            }
        );
   

        const questions = results[0].filter(item => item.questiontext !== undefined);
        const choices = results[0].filter(item => item.choicetext !== undefined);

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
            `EXEC GetStudentExamsHistory @studentID = :studentId`,
            {
                replacements: { studentId: req.params.studentID },
                type: sequelize.QueryTypes.RAW
            }
        );

        return res.status(200).json({
            success: true,
            data: exams[0]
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
      const questions = await sequelize.query(`EXEC getexamquestions @examid = :examid`, {
            replacements: {
                examid:  req.params.examId ,
            },
             type: sequelize.QueryTypes.RAW,
        });
        return res.status(200).json({ success: true, status: "ACTIVE",questions: questions[0] ,startTime,remainingMinutes: `${15 - diffInMinutes}.${60 - diffInSeconds % 60}` });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};


const test = async (req, res) => {
    try {
        console.log(req.query.choiceid);
        
        const data = await sequelize.query(`Exec select_choice @choiceid = :choiceid`, {
            replacements: { choiceid: req.query.choiceid },
            type: sequelize.QueryTypes.RAW
        });
        res.status(200).json({ success: true, data: data[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};


export { generateExam, submitExamAnswers, showExamDetails, getStudentExams, checkExamStatus, test };