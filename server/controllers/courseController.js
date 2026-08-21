import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export async function listCourses(req, res, next) {
  try {
    const catalog = req.query.catalog === "true";
    let courses;
    if (req.user?.role === "student" && !catalog) {
      const enrolled = await Enrollment.find({student:req.user._id}).select("course progress completedLessons enrolledAt").populate({path:"course",populate:{path:"instructor",select:"name"}});
      courses = enrolled.filter(e=>e.course).map(e=>{
        const c=e.course.toObject();
        c.enrollment={id:e._id,progress:e.progress,completedLessons:e.completedLessons,enrolledAt:e.enrolledAt};
        return c;
      });
    } else {
      courses = await Course.find({published:true}).populate("instructor","name");
      if(req.user?.role === "student") {
        const enrolled = await Enrollment.find({student:req.user._id}).select("course progress completedLessons");
        const map = new Map(enrolled.map(e=>[String(e.course),e]));
        courses = courses.map(c=>{const o=c.toObject(); const e=map.get(String(c._id)); o.enrollment=e?{id:e._id,progress:e.progress,completedLessons:e.completedLessons}:null; return o;});
      }
    }
    res.json({success:true,courses});
  } catch(e){next(e)}
}

export async function enroll(req,res,next){
  try {
    const course=await Course.findOne({_id:req.params.id,published:true});
    if(!course) return res.status(404).json({success:false,message:"Course not found"});
    const exists=await Enrollment.findOne({student:req.user._id,course:req.params.id});
    if(exists) return res.status(409).json({success:false,message:"Already enrolled"});
    const enrollment=await Enrollment.create({student:req.user._id,course:req.params.id});
    res.status(201).json({success:true,enrollment});
  } catch(e){next(e)}
}

export async function completeLesson(req,res,next){
  try {
    const e=await Enrollment.findOne({student:req.user._id,course:req.params.courseId});
    if(!e) return res.status(404).json({success:false,message:"Enrollment not found"});
    if(!e.completedLessons.includes(req.params.lessonId)) e.completedLessons.push(req.params.lessonId);
    const course=await Course.findById(req.params.courseId);
    const total=course?.modules.reduce((sum,m)=>sum+m.lessons.length,0)||1;
    e.progress=Math.min(100,Math.round(e.completedLessons.length/total*100));
    if(e.progress===100)e.completedAt=new Date();
    await e.save();
    res.json({success:true,enrollment:e});
  }catch(e){next(e)}
}
