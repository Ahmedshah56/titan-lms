import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import ActivityLog from "../models/ActivityLog.js";
import Attendance from "../models/Attendance.js";
import Fee from "../models/Fee.js";
import Quiz from "../models/Quiz.js";
import Assignment from "../models/Assignment.js";
import { detectRisk } from "../services/analyticsService.js";

export async function studentAnalytics(req,res,next){
  try { const data=await detectRisk(req.params.studentId); res.json({success:true,data}); }
  catch(e){ next(e); }
}

export async function teacherDashboard(req,res,next){
  try{
    const courseDocs=await Course.find({instructor:req.user._id}).select("_id title thumbnail published");
    const courseIds=courseDocs.map(c=>c._id);
    const enrollments=await Enrollment.find({course:{$in:courseIds}})
      .populate("student","name email profileImage role")
      .populate("course","title");
    const unique=new Map();
    for(const e of enrollments){ if(e.student && e.student.role==='student') unique.set(String(e.student._id),e); }
    const rows=[];
    for(const e of unique.values()){
      const risk=await detectRisk(e.student._id);
      rows.push({id:e.student._id,name:e.student.name,email:e.student.email,profileImage:e.student.profileImage,course:e.course,progress:e.progress,riskLevel:risk.riskLevel,score:risk.score,reasons:risk.reasons});
    }
    const counts={onTrack:0,needsAttention:0,atRisk:0};
    rows.forEach(r=>r.riskLevel==='HIGH'?counts.atRisk++:r.riskLevel==='MEDIUM'?counts.needsAttention++:counts.onTrack++);
    const courses=courseDocs.map(c=>{
      const es=enrollments.filter(e=>String(e.course?._id||e.course)===String(c._id));
      return {...c.toObject(),students:es.length,averageProgress:es.length?Math.round(es.reduce((a,e)=>a+(e.progress||0),0)/es.length):0};
    });
    res.json({success:true,data:{students:rows,counts,totalStudents:unique.size,totalCourses:courses.length,courses}});
  }catch(e){next(e)}
}

export async function adminDashboard(req,res,next){
  try{
    const dayStart=new Date(); dayStart.setHours(0,0,0,0);
    const [students,teachers,courses,enrollments,logs,todayAttendance,fees,quizzes,assignments,progressByStudent]=await Promise.all([
      User.countDocuments({role:'student',isActive:true}),
      User.countDocuments({role:'teacher',isActive:true}),
      Course.countDocuments({published:true}),
      Enrollment.find().select('student progress'),
      ActivityLog.find().populate('user','name email role').sort({createdAt:-1}).limit(10),
      Attendance.countDocuments({date:{$gte:dayStart}}),
      Fee.find().select('amount paidAmount status'),
      Quiz.countDocuments({published:true}),
      Assignment.countDocuments(),
      Enrollment.aggregate([
        {$group:{_id:'$student',avgProgress:{$avg:{$ifNull:['$progress',0]}}}},
        {$project:{avgProgress:{$round:['$avgProgress',0]}}}
      ])
    ]);

    const totalFees=fees.reduce((sum,f)=>sum+(Number(f.amount)||0),0);
    const paidFees=fees.reduce((sum,f)=>sum+(Number(f.paidAmount)||0),0);
    const outstandingFees=fees.reduce((sum,f)=>sum+Math.max(0,(Number(f.amount)||0)-(Number(f.paidAmount)||0)),0);
    const averageProgress=enrollments.length
      ? Math.round(enrollments.reduce((a,e)=>a+(Number(e.progress)||0),0)/enrollments.length)
      : 0;

    // Stable live health metric: classify each student's current enrollment progress.
    // This avoids a dashboard-wide failure when an optional quiz/submission record is malformed.
    let onTrack=0,needsAttention=0,atRisk=0;
    for(const row of progressByStudent){
      const p=Number(row.avgProgress)||0;
      if(p>=80) onTrack++; else if(p>=50) needsAttention++; else atRisk++;
    }

    res.json({success:true,data:{
      students,teachers,courses,enrollments:enrollments.length,completionRate:averageProgress,
      averageSuccess:averageProgress,health:{onTrack,needsAttention,atRisk},todayAttendance,
      outstandingFees,totalFees,paidFees,quizzes,assignments,activity:logs,
      database:'connected',generatedAt:new Date().toISOString()
    }});
  }catch(e){next(e)}
}
