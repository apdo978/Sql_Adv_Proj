import _sequelize from "sequelize";
const DataTypes = _sequelize.DataTypes;
import _choice from  "./choice.js";
import _course from  "./course.js";
import _department from  "./department.js";
import _exam from  "./exam.js";
import _examquestion from  "./examquestion.js";
import _instructor from  "./instructor.js";
import _question from  "./question.js";
import _student from  "./student.js";
import _studentquestionanswer from  "./studentquestionanswer.js";
import _topic from  "./topic.js";
import _track from  "./track.js";

export default function initModels(sequelize) {
  const choice = _choice.init(sequelize, DataTypes);
  const course = _course.init(sequelize, DataTypes);
  const department = _department.init(sequelize, DataTypes);
  const exam = _exam.init(sequelize, DataTypes);
  const examquestion = _examquestion.init(sequelize, DataTypes);
  const instructor = _instructor.init(sequelize, DataTypes);
  const question = _question.init(sequelize, DataTypes);
  const student = _student.init(sequelize, DataTypes);
  const studentquestionanswer = _studentquestionanswer.init(sequelize, DataTypes);
  const topic = _topic.init(sequelize, DataTypes);
  const track = _track.init(sequelize, DataTypes);

  exam.belongsToMany(question, { as: 'questionid_questions', through: examquestion, foreignKey: "examid", otherKey: "questionid" });
  question.belongsToMany(exam, { as: 'examid_exams', through: examquestion, foreignKey: "questionid", otherKey: "examid" });
  exam.belongsTo(course, { as: "course", foreignKey: "courseid"});
  course.hasMany(exam, { as: "exams", foreignKey: "courseid"});
  question.belongsTo(course, { as: "course", foreignKey: "courseid"});
  course.hasMany(question, { as: "questions", foreignKey: "courseid"});
  instructor.belongsTo(department, { as: "dept", foreignKey: "deptid"});
  department.hasMany(instructor, { as: "instructors", foreignKey: "deptid"});
  track.belongsTo(department, { as: "dept", foreignKey: "deptid"});
  department.hasMany(track, { as: "tracks", foreignKey: "deptid"});
  examquestion.belongsTo(exam, { as: "exam", foreignKey: "examid"});
  exam.hasMany(examquestion, { as: "examquestions", foreignKey: "examid"});
  studentquestionanswer.belongsTo(exam, { as: "exam", foreignKey: "examid"});
  exam.hasMany(studentquestionanswer, { as: "studentquestionanswers", foreignKey: "examid"});
  course.belongsTo(instructor, { as: "instructor", foreignKey: "instructorid"});
  instructor.hasMany(course, { as: "courses", foreignKey: "instructorid"});
  choice.belongsTo(question, { as: "question", foreignKey: "questionid"});
  question.hasMany(choice, { as: "choices", foreignKey: "questionid"});
  examquestion.belongsTo(question, { as: "question", foreignKey: "questionid"});
  question.hasMany(examquestion, { as: "examquestions", foreignKey: "questionid"});
  studentquestionanswer.belongsTo(question, { as: "question", foreignKey: "questionid"});
  question.hasMany(studentquestionanswer, { as: "studentquestionanswers", foreignKey: "questionid"});
  exam.belongsTo(student, { as: "student", foreignKey: "studentid"});
  student.hasMany(exam, { as: "exams", foreignKey: "studentid"});
  studentquestionanswer.belongsTo(student, { as: "student", foreignKey: "studentid"});
  student.hasMany(studentquestionanswer, { as: "studentquestionanswers", foreignKey: "studentid"});
  course.belongsTo(topic, { as: "topic", foreignKey: "topicid"});
  topic.hasMany(course, { as: "courses", foreignKey: "topicid"});
  student.belongsTo(track, { as: "track", foreignKey: "trackid"});
  track.hasMany(student, { as: "students", foreignKey: "trackid"});

  return {
    choice,
    course,
    department,
    exam,
    examquestion,
    instructor,
    question,
    student,
    studentquestionanswer,
    topic,
    track,
  };
}
