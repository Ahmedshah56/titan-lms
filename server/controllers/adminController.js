import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Notification from "../models/Notification.js";
import { logActivity } from "../utils/activity.js";
import { generateStudentIdentity } from "../utils/ids.js";

export async function createUser(req,res,next){
 try{
  const {name,email,password,role="student"}=req.body;
  if(!name||!email||!password)return res.status(400).json({success:false,message:"Name, email and password are required"});
  const normalizedRole=String(role).toLowerCase().trim();
  if(!["student","teacher"].includes(normalizedRole))return res.status(400).json({success:false,message:"Admin can create students or teachers only"});
  const normalized=String(email).toLowerCase().trim();
  if(await User.findOne({email:normalized}))return res.status(409).json({success:false,message:"Email already exists"});
  const identity=normalizedRole==='student'?await generateStudentIdentity():{};
  const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12),role:normalizedRole,isEmailVerified:true,isActive:true,...identity});
  await logActivity(req.user,"USER_CREATED",{userId:user._id,role:user.role,email:user.email});
  res.status(201).json({success:true,user:{id:user._id,name:user.name,email:user.email,role:user.role,isActive:user.isActive,profileImage:user.profileImage,studentId:user.studentId,rollNumber:user.rollNumber,batch:user.batch,enrollmentDate:user.enrollmentDate}});
 }catch(e){next(e)}
}

export async function createCourse(req,res,next){
 try{
  const {title,description="",category="",level="Beginner",duration=0,thumbnail="",published=true,instructor}=req.body;
  if(!title||!instructor)return res.status(400).json({success:false,message:"Course title and teacher are required"});
  const teacher=await User.findOne({_id:instructor,role:/^teacher$/i,isActive:true});
  if(!teacher)return res.status(404).json({success:false,message:"Active teacher not found"});
  const course=await Course.create({title,description,category,level,duration,thumbnail,published,instructor:teacher._id,modules:[]});
  await course.populate("instructor","name email profileImage");
  await logActivity(req.user,"COURSE_CREATED",{courseId:course._id,title:course.title,teacherId:teacher._id});
  res.status(201).json({success:true,course});
 }catch(e){next(e)}
}

export async function listAdminCourses(req,res,next){
 try{const courses=await Course.find().populate("instructor","name email profileImage").sort({createdAt:-1});res.json({success:true,courses})}catch(e){next(e)}
}

export async function assignCourse(req,res,next){
 try{
  const {courseId,teacherId}=req.params;
  const teacher=await User.findOne({_id:teacherId,role:/^teacher$/i,isActive:true});
  if(!teacher)return res.status(404).json({success:false,message:"Active teacher not found"});
  const course=await Course.findByIdAndUpdate(courseId,{instructor:teacher._id},{new:true}).populate("instructor","name email profileImage");
  if(!course)return res.status(404).json({success:false,message:"Course not found"});
  await logActivity(req.user,"COURSE_ASSIGNED",{courseId,teacherId});
  res.json({success:true,course});
 }catch(e){next(e)}
}

export async function enrollStudent(req,res,next){
 try{
  const {courseId,studentId}=req.params;
  const [course,student]=await Promise.all([Course.findById(courseId),User.findOne({_id:studentId,role:/^student$/i,isActive:true})]);
  if(!course)return res.status(404).json({success:false,message:"Course not found"});
  if(!student)return res.status(404).json({success:false,message:"Active student not found"});
  const existing=await Enrollment.findOne({course:courseId,student:studentId});
  if(existing)return res.status(409).json({success:false,message:"Student is already enrolled in this course"});
  const enrollment=await Enrollment.create({course:courseId,student:studentId});
  await Notification.create({user:studentId,title:"Course assigned to you",message:`You have been enrolled in ${course.title}.`,type:"enrollment"});
  await logActivity(req.user,"STUDENT_ENROLLED",{courseId,studentId});
  res.status(201).json({success:true,enrollment});
 }catch(e){next(e)}
}

export async function listCourseStudents(req,res,next){
 try{
  const rows=await Enrollment.find({course:req.params.courseId}).populate("student","name email profileImage isActive role").sort({enrolledAt:-1});
  res.json({success:true,enrollments:rows});
 }catch(e){next(e)}
}

export async function unassignCourse(req,res,next){
 try{const course=await Course.findById(req.params.courseId);if(!course)return res.status(404).json({success:false,message:"Course not found"});res.status(400).json({success:false,message:"A course must have an assigned teacher. Choose another teacher instead."})}catch(e){next(e)}
}

export async function listTeacherStudents(req,res,next){
 try{
  const courses=await Course.find({instructor:req.user._id}).select("_id title");
  const ids=courses.map(c=>c._id);
  const enrollments=await Enrollment.find({course:{$in:ids}}).populate("student","name email profileImage isActive").populate("course","title");
  const seen=new Map(); for(const e of enrollments){if(e.student && String(e.student.role||"").toLowerCase()==="student")seen.set(String(e.student._id),e)}
  res.json({success:true,students:[...seen.values()].map(e=>({...e.student.toObject(),enrollment:{course:e.course,progress:e.progress,enrolledAt:e.enrolledAt}}))});
 }catch(e){next(e)}
}

export async function promoteTeacher(req,res,next){
 try{
  const user=await User.findOne({_id:req.params.id,role:/^teacher$/i});
  if(!user)return res.status(404).json({success:false,message:"Teacher not found"});
  user.role="admin"; await user.save(); await logActivity(req.user,"TEACHER_PROMOTED",{userId:user._id});
  res.json({success:true,user:{id:user._id,name:user.name,email:user.email,role:user.role,profileImage:user.profileImage}});
 }catch(e){next(e)}
}

export async function broadcastAnnouncement(req,res,next){
 try{
  const {title,message}=req.body;if(!title||!message)return res.status(400).json({success:false,message:"Title and message are required"});
  const students=await User.find({isActive:true,role:{$in:[/^student$/i,/^teacher$/i]}}).select("_id");
  if(students.length)await Notification.insertMany(students.map(u=>({user:u._id,title,message,type:"admin_announcement"})));
  await logActivity(req.user,"ADMIN_ANNOUNCEMENT",{title,message,recipients:students.length});
  res.status(201).json({success:true,recipients:students.length});
 }catch(e){next(e)}
}
