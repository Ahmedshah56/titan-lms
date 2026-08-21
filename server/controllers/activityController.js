import ActivityLog from "../models/ActivityLog.js";

export async function listActivityLogs(req,res,next){
  try{
    const page=Math.max(1,Number(req.query.page)||1), limit=Math.min(100,Math.max(10,Number(req.query.limit)||25));
    const [logs,total]=await Promise.all([
      ActivityLog.find().populate("user","name email role profileImage").sort({createdAt:-1}).skip((page-1)*limit).limit(limit),
      ActivityLog.countDocuments()
    ]);
    res.json({success:true,logs,total,page,limit});
  }catch(e){next(e)}
}

export async function createActivity(req,res,next){
  try{
    const log=await ActivityLog.create({user:req.user?._id,action:req.body.action,metadata:req.body.metadata||{}});
    res.status(201).json({success:true,log});
  }catch(e){next(e)}
}
