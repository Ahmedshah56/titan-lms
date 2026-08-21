import Notification from "../models/Notification.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import { emitToUser } from "../config/socket.js";

export async function list(req,res,next){
 try { const notifications=await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(30);res.json({success:true,notifications}); }
 catch(e){next(e)}
}

export async function markRead(req,res,next){
 try { const updated=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{read:true},{new:true});if(!updated)return res.status(404).json({success:false,message:"Notification not found"});res.json({success:true,notification:updated}); }
 catch(e){next(e)}
}

export async function sendReminder(req,res,next){
 try{
  const {studentId}=req.body;
  const student=await User.findOne({_id:studentId,role:/^student$/i,isActive:true}).select("_id");
  if(!student)return res.status(404).json({success:false,message:"Active student not found"});
  if(req.user.role==='teacher'){
   const courseIds=await Course.find({instructor:req.user._id}).distinct("_id");
   const enrolled=await Enrollment.exists({student:studentId,course:{$in:courseIds}});
   if(!enrolled)return res.status(403).json({success:false,message:"You can only remind students enrolled in your courses"});
  }
  const n=await Notification.create({user:studentId,title:"Your teacher sent you a reminder",message:"Keep your learning momentum going. Open your course and continue where you left off.",type:"reminder"});
  emitToUser(String(studentId),"notification:new",n);
  res.json({success:true,notification:n});
 }catch(e){next(e)}
}
