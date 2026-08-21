import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Enrollment from "../models/Enrollment.js";

export async function listStudentQuizzes(req,res,next){
  try{
    const courseIds=await Enrollment.find({student:req.user._id}).distinct("course");
    const quizzes=await Quiz.find({course:{$in:courseIds},published:true}).populate("course","title").sort({createdAt:-1});
    res.json({success:true,quizzes});
  }catch(e){next(e)}
}

export async function getQuiz(req,res,next){
  try {
    const quiz=await Quiz.findById(req.params.id).lean();
    if(!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
    const enrolled=await Enrollment.exists({student:req.user._id,course:quiz.course});
    if(!enrolled) return res.status(403).json({success:false,message:"You must be enrolled in this course to access this quiz"});
    quiz.questions=quiz.questions.map(q=>({_id:q._id,question:q.question,options:q.options,marks:q.marks}));
    res.json({success:true,quiz});
  }catch(e){next(e)}
}

export async function submitQuiz(req,res,next){
  try {
    const quiz=await Quiz.findById(req.params.id);
    if(!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
    const enrolled=await Enrollment.exists({student:req.user._id,course:quiz.course});
    if(!enrolled) return res.status(403).json({success:false,message:"You must be enrolled in this course to submit this quiz"});
    const answers=Array.isArray(req.body.answers)?req.body.answers:[];
    let score=0,total=0;
    quiz.questions.forEach((q,i)=>{total+=q.marks;if(answers[i]===q.correctIndex)score+=q.marks;});
    const percentage=total?Math.round(score/total*100):0;
    const attempt=await QuizAttempt.create({student:req.user._id,quiz:quiz._id,answers,score,percentage});
    req.user.xp+=(percentage>=80?100:50); await req.user.save();
    res.json({success:true,result:{score,total,percentage,xpEarned:percentage>=80?100:50,attemptId:attempt._id}});
  }catch(e){next(e)}
}
