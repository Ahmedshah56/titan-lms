import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Attendance from '../models/Attendance.js';
import Fee from '../models/Fee.js';
import Quiz from '../models/Quiz.js';
import Assignment from '../models/Assignment.js';

export async function homeData(req,res,next){
  try{
    const [students,teachers,courses,enrollments,latest,attendance,fees,quizzes,assignments]=await Promise.all([
      User.countDocuments({role:'student',isActive:true}),
      User.countDocuments({role:'teacher',isActive:true}),
      Course.countDocuments({published:true}),
      Enrollment.countDocuments(),
      Course.find({published:true}).populate('instructor','name profileImage').sort({createdAt:-1}).limit(8),
      Attendance.countDocuments(),
      Fee.find().select('amount paidAmount'),
      Quiz.countDocuments({published:true}),
      Assignment.countDocuments()
    ]);
    const totalFee=fees.reduce((a,f)=>a+(Number(f.amount)||0),0);
    const paidFee=fees.reduce((a,f)=>a+(Number(f.paidAmount)||0),0);
    res.json({
      success:true,
      live:true,
      brand:{name:'TITAN LMS',institution:'Taj Institute of Technology & Applied Networks',tagline:'Learn Today, Build Tomorrow'},
      stats:{students,teachers,courses,enrollments,attendance,quizzes,assignments,totalFee,paidFee,outstandingFee:Math.max(0,totalFee-paidFee)},
      courses:latest,
      social:{
        facebookVideo:'https://www.facebook.com/share/v/19Z25zKQur/',
        facebookPost:'https://www.facebook.com/permalink.php?story_fbid=pfbid0LNHS3RBcD2iUrVLk5zeZz3da3NP9V1dFRKBP1z4neetdXDyqUsZHgG91d4kz8eUMl&id=61582828360450',
        youtube:'https://www.youtube.com/@TITAN-u1k',
        linkedin:'https://pk.linkedin.com/in/titan-taj12'
      }
    });
  }catch(e){next(e)}
}

export async function verifyStudent(req,res,next){
  try{
    const student=await User.findOne({studentId:req.params.studentId,role:'student',isActive:true}).select('name studentId rollNumber batch enrollmentDate profileImage');
    if(!student)return res.status(404).json({success:false,message:'Student record not found'});
    const enrollmentCount=await Enrollment.countDocuments({student:student._id});
    res.json({success:true,student:{name:student.name,studentId:student.studentId,rollNumber:student.rollNumber,batch:student.batch,enrollmentDate:student.enrollmentDate,profileImage:student.profileImage,enrollmentCount,status:'Active'}});
  }catch(e){next(e)}
}
