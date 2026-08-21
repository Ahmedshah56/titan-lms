import Announcement from "../models/Announcement.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Enrollment from "../models/Enrollment.js";

const isRole = (user, role) => String(user?.role || '').toLowerCase() === role;

export async function listAnnouncements(req,res,next){
 try{
  let filter={};
  if(isRole(req.user,"teacher")) filter={author:req.user._id};
  if(isRole(req.user,"student")){
   const courseIds=await Enrollment.find({student:req.user._id}).distinct("course");
   filter={$or:[{audience:"all"},{course:{$in:courseIds}}]};
  }
  const rows=await Announcement.find(filter).populate("course","title").populate("author","name profileImage").sort({createdAt:-1});
  res.json({success:true,announcements:rows});
 }catch(e){next(e)}
}

export async function createAnnouncement(req,res,next){
 try{
  const {course,title,message,audience="course"}=req.body;
  if(!title?.trim()||!message?.trim()) return res.status(400).json({success:false,message:"Title and message are required"});
  if(!["course","all"].includes(audience)) return res.status(400).json({success:false,message:"Invalid audience"});
  if(audience==='course'&&!course) return res.status(400).json({success:false,message:"A course is required for a course announcement"});

  let courseDoc=null;
  if(course){
   courseDoc=await Course.findById(course).select("_id title instructor");
   if(!courseDoc)return res.status(404).json({success:false,message:"Course not found"});
   if(isRole(req.user,"teacher")&&String(courseDoc.instructor)!==String(req.user._id)) return res.status(403).json({success:false,message:"You can only announce in your own course"});
  }
  if(isRole(req.user,"student")) return res.status(403).json({success:false,message:"Students cannot publish announcements"});

  const announcement=await Announcement.create({course:courseDoc?._id,title:title.trim().slice(0,160),message:message.trim().slice(0,5000),audience,author:req.user._id});
  let recipientIds=[];
  if(audience==='all') recipientIds=await User.find({isActive:true,role:{$in:[/^student$/i,/^teacher$/i]}}).distinct("_id");
  else recipientIds=await Enrollment.find({course:courseDoc._id}).distinct("student");
  if(recipientIds.length){
   await Notification.insertMany(recipientIds.map(user=>({user,title:title.trim().slice(0,160),message:message.trim().slice(0,5000),type:"announcement"})));
  }
  const populated=await announcement.populate([{path:"course",select:"title"},{path:"author",select:"name profileImage"}]);
  res.status(201).json({success:true,announcement:populated,recipients:recipientIds.length});
 }catch(e){next(e)}
}

export async function updateAnnouncement(req,res,next){
 try{
  const a=await Announcement.findById(req.params.id);
  if(!a)return res.status(404).json({success:false,message:"Announcement not found"});
  if(isRole(req.user,"teacher")&&String(a.author)!==String(req.user._id)) return res.status(403).json({success:false,message:"Not allowed"});
  const {title,message}=req.body;
  if(title!==undefined)a.title=String(title).trim().slice(0,160);
  if(message!==undefined)a.message=String(message).trim().slice(0,5000);
  if(!a.title||!a.message)return res.status(400).json({success:false,message:"Title and message are required"});
  await a.save();
  res.json({success:true,announcement:await a.populate([{path:"course",select:"title"},{path:"author",select:"name profileImage"}])});
 }catch(e){next(e)}
}

export async function deleteAnnouncement(req,res,next){
 try{
  const a=await Announcement.findById(req.params.id);
  if(!a)return res.status(404).json({success:false,message:"Announcement not found"});
  if(isRole(req.user,"teacher")&&String(a.author)!==String(req.user._id)) return res.status(403).json({success:false,message:"Not allowed"});
  await a.deleteOne();
  res.json({success:true});
 }catch(e){next(e)}
}
