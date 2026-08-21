import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Announcement from "../models/Announcement.js";

export async function adminReport(req,res,next){
 try{
  const studentRole=/^student$/i, teacherRole=/^teacher$/i;
  const [students,teachers,courses,enrollments,assignments,submissions,quizzes,attempts,announcements]=await Promise.all([
   User.countDocuments({role:studentRole}),User.countDocuments({role:teacherRole}),Course.countDocuments({published:true}),Enrollment.countDocuments(),Assignment.countDocuments(),Submission.countDocuments(),Quiz.countDocuments(),QuizAttempt.countDocuments(),Announcement.countDocuments()
  ]);
  const [progressAgg,quizAgg]=await Promise.all([
   Enrollment.aggregate([{$group:{_id:null,average:{$avg:"$progress"}}}]),
   QuizAttempt.aggregate([{$group:{_id:null,average:{$avg:"$percentage"}}}])
  ]);
  res.json({success:true,report:{students,teachers,courses,enrollments,assignments,submissions,quizzes,quizAttempts:attempts,announcements,averageProgress:Math.round(progressAgg[0]?.average||0),averageQuizScore:Math.round(quizAgg[0]?.average||0)}});
 }catch(e){next(e)}
}
