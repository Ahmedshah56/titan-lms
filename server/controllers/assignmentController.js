import Assignment from "../models/Assignment.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const uploadDir = path.resolve(process.cwd(), "uploads", "assignments");
const allowedTypes = new Set([
  "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain", "application/zip", "image/png", "image/jpeg", "image/webp"
]);
const maxFileBytes = 1.5 * 1024 * 1024;
const maxTotalBytes = 4 * 1024 * 1024;

async function saveAttachments(items = []) {
  if (!Array.isArray(items)) return [];
  if (items.length > 4) throw Object.assign(new Error("You can attach up to 4 files."), { status: 400 });
  await fs.promises.mkdir(uploadDir, { recursive: true });
  let total = 0;
  const saved = [];
  try {
    for (const item of items) {
      if (!item?.name || !item?.data) throw Object.assign(new Error("Invalid attachment data."), { status: 400 });
      const type = item.type || "application/octet-stream";
      if (!allowedTypes.has(type)) throw Object.assign(new Error(`Unsupported attachment type: ${type}`), { status: 400 });
      const buffer = Buffer.from(String(item.data).replace(/^data:[^;]+;base64,/, ""), "base64");
      if (!buffer.length || buffer.length > maxFileBytes) throw Object.assign(new Error(`${item.name} is larger than 1.5 MB or invalid.`), { status: 400 });
      total += buffer.length;
      if (total > maxTotalBytes) throw Object.assign(new Error("Total attachments must be 4 MB or less."), { status: 400 });
      const safeName = path.basename(item.name).replace(/[^a-zA-Z0-9._-]/g, "_");
      const filename = `${crypto.randomUUID()}-${safeName}`;
      await fs.promises.writeFile(path.join(uploadDir, filename), buffer);
      saved.push({ name: item.name, url: `/uploads/assignments/${filename}`, type, size: buffer.length });
    }
    return saved;
  } catch (error) {
    await Promise.all(saved.map(a => fs.promises.unlink(path.join(uploadDir, path.basename(a.url))).catch(() => {})));
    throw error;
  }
}

export async function listAssignments(req,res,next){try{let filter={}; if(req.user.role==="teacher") filter={course:{$in:await Course.find({instructor:req.user._id}).distinct("_id")}}; if(req.user.role==="student"){const courseIds=await Enrollment.find({student:req.user._id}).distinct("course"); filter={course:{$in:courseIds}};} const rows=await Assignment.find(filter).populate("course","title instructor").sort({createdAt:-1}); res.json({success:true,assignments:rows});}catch(e){next(e)}}
export async function createAssignment(req,res,next){try{const {course,title,description,dueDate,maxMarks,attachments}=req.body; const c=await Course.findOne({_id:course,instructor:req.user._id}); if(!c)return res.status(403).json({success:false,message:"You can only create assignments for your own course"}); const savedAttachments=await saveAttachments(attachments); const a=await Assignment.create({course,title,description,dueDate,maxMarks,attachments:savedAttachments}); res.status(201).json({success:true,assignment:await a.populate("course","title")});}catch(e){next(e)}}
export async function deleteAssignment(req,res,next){try{const a=await Assignment.findById(req.params.id).populate("course"); if(!a)return res.status(404).json({success:false,message:"Assignment not found"}); const c=await Course.findOne({_id:a.course._id,instructor:req.user._id}); if(!c)return res.status(403).json({success:false,message:"Not allowed"}); for(const file of (a.attachments||[])){await fs.promises.unlink(path.join(process.cwd(), file.url.replace(/^\/+/, ""))).catch(()=>{});} await a.deleteOne(); res.json({success:true});}catch(e){next(e)}}
