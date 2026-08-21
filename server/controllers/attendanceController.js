import Attendance from '../models/Attendance.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import User from '../models/User.js';
import { logActivity } from '../utils/activity.js';

const startOfDay=d=>{const x=new Date(d||Date.now());x.setHours(0,0,0,0);return x};
const endOfDay=d=>{const x=startOfDay(d);x.setDate(x.getDate()+1);return x};

export async function listAttendance(req,res,next){try{
 const role=req.user.role; let filter={};
 if(role==='student') filter.student=req.user._id;
 if(role==='teacher'){const ids=await Course.find({instructor:req.user._id}).distinct('_id');filter.course={$in:ids};}
 if(req.query.courseId) filter.course=req.query.courseId;
 if(req.query.studentId && role!=='student') filter.student=req.query.studentId;
 if(req.query.date){filter.date={$gte:startOfDay(req.query.date),$lt:endOfDay(req.query.date)}}
 let rows=await Attendance.find(filter).populate('student','name email profileImage').populate('course','title').populate('markedBy','name').sort({date:-1,createdAt:-1}).limit(500);
 if((role==='teacher'||role==='admin') && req.query.courseId && req.query.date){
   const enrolled=await Enrollment.find({course:req.query.courseId}).populate('student','name email profileImage');
   const existing=new Map(rows.map(r=>[String(r.student?._id),r]));
   rows=enrolled.map(e=>existing.get(String(e.student._id)) || { _id:`unmarked-${e.student._id}`, student:e.student, course:{_id:req.query.courseId}, date:startOfDay(req.query.date), status:'unmarked' });
 }
 res.json({success:true,attendance:rows});
}catch(e){next(e)}}

export async function markAttendance(req,res,next){try{
 const {courseId,date,records=[]}=req.body; if(!courseId||!Array.isArray(records)||!records.length)return res.status(400).json({success:false,message:'Course, date and attendance records are required'});
 const course=await Course.findById(courseId);if(!course)return res.status(404).json({success:false,message:'Course not found'});
 if(req.user.role==='teacher'&&String(course.instructor)!==String(req.user._id))return res.status(403).json({success:false,message:'You can only mark attendance for your own course'});
 const students=await Enrollment.find({course:courseId,student:{$in:records.map(r=>r.studentId)}}).distinct('student');
 const valid=new Set(students.map(String)); const day=startOfDay(date);
 const ops=records.filter(r=>valid.has(String(r.studentId))).map(r=>({updateOne:{filter:{student:r.studentId,course:courseId,date:day},update:{$set:{status:['present','absent','late','excused'].includes(r.status)?r.status:'present',markedBy:req.user._id,note:String(r.note||'').slice(0,300)}},upsert:true}}));
 if(!ops.length)return res.status(400).json({success:false,message:'No enrolled students matched the submitted records'});
 await Attendance.bulkWrite(ops); await logActivity(req.user,'ATTENDANCE_MARKED',{courseId,date:day,count:ops.length});
 const rows=await Attendance.find({course:courseId,date:day}).populate('student','name email profileImage').populate('course','title');
 res.json({success:true,attendance:rows});
}catch(e){next(e)}}

export async function attendanceSummary(req,res,next){try{
 const courseIds=req.user.role==='teacher'?await Course.find({instructor:req.user._id}).distinct('_id'):req.user.role==='student'?await Enrollment.find({student:req.user._id}).distinct('course'):await Course.find().distinct('_id');
 const match={course:{$in:courseIds}}; if(req.user.role==='student')match.student=req.user._id;
 const rows=await Attendance.aggregate([{$match:match},{$group:{_id:'$status',count:{$sum:1}}}]);
 res.json({success:true,summary:rows.reduce((a,x)=>(a[x._id]=x.count,a),{})});
}catch(e){next(e)}}
