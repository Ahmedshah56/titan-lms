import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import User from "../models/User.js";
import { logActivity } from "../utils/activity.js";

const roleRegex = role => new RegExp(`^${role}$`, 'i');
const uploadRoot = path.resolve(process.cwd(), 'uploads', 'profiles');

async function saveProfileImage(dataUrl, previous=''){
  if(!dataUrl)return '';
  const match=String(dataUrl).match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/i);
  if(!match)return dataUrl;
  const ext=match[1].toLowerCase().replace('jpeg','jpg');
  const buffer=Buffer.from(match[2],'base64');
  if(buffer.length>1024*1024)throw new Error('Profile image must be under 1 MB.');
  await fs.mkdir(uploadRoot,{recursive:true});
  const filename=`${crypto.randomUUID()}.${ext}`;
  const absolute=path.join(uploadRoot,filename);
  await fs.writeFile(absolute,buffer);
  if(previous?.startsWith('/uploads/profiles/')) await fs.unlink(path.resolve(process.cwd(),previous.replace(/^\//,''))).catch(()=>{});
  return `/uploads/profiles/${filename}`;
}

export async function me(req,res){res.json({success:true,user:req.user});}

export async function updateProfile(req,res,next){
 try{
  const {name,bio,profileImage,phone,batch}=req.body;
  const user=await User.findById(req.user._id);
  if(!user)return res.status(404).json({success:false,message:"User not found"});
  if(name!==undefined){const cleanName=String(name).trim();if(!cleanName)return res.status(400).json({success:false,message:"Name is required"});user.name=cleanName.slice(0,100);}
  if(bio!==undefined)user.bio=String(bio).slice(0,500);
  if(phone!==undefined)user.phone=String(phone).trim().slice(0,30);
  if(batch!==undefined && user.role==='student')user.batch=String(batch).trim().slice(0,80);
  if(profileImage!==undefined){
   const value=String(profileImage);
   if(value.length>2_000_000)return res.status(400).json({success:false,message:"Profile image is too large. Please choose an image under 1 MB."});
   if(value && !/^data:image\/(png|jpe?g|webp);base64,/i.test(value) && !value.startsWith('/uploads/profiles/')) return res.status(400).json({success:false,message:"Only PNG, JPG/JPEG or WebP images are supported."});
   if(value.startsWith('data:image/')) user.profileImage=await saveProfileImage(value,user.profileImage);
   else user.profileImage=value;
  }
  await user.save();
  await logActivity(req.user,"PROFILE_UPDATED",{profileImageChanged:profileImage!==undefined});
  res.json({success:true,user:{id:user._id,name:user.name,email:user.email,role:user.role,profileImage:user.profileImage,bio:user.bio,phone:user.phone,batch:user.batch,studentId:user.studentId,rollNumber:user.rollNumber,enrollmentDate:user.enrollmentDate,xp:user.xp,streak:user.streak}});
 }catch(e){next(e)}
}

export async function listUsers(req,res,next){
 try{
  const requested=String(req.query.role||'all').toLowerCase();
  let filter={role:{$in:[roleRegex('student'),roleRegex('teacher')]}};
  if(['student','teacher','admin'].includes(requested))filter={role:roleRegex(requested)};
  const users=await User.find(filter).select("-password -otpHash").sort({createdAt:-1});
  res.json({success:true,users});
 }catch(e){next(e)}
}

export async function removeUser(req,res,next){
 try{
  if(String(req.user._id)===String(req.params.id))return res.status(400).json({success:false,message:"You cannot remove your own admin account"});
  const user=await User.findById(req.params.id);if(!user)return res.status(404).json({success:false,message:"User not found"});
  await user.deleteOne();res.json({success:true});
 }catch(e){next(e)}
}

export async function setUserActive(req,res,next){
 try{
  const user=await User.findByIdAndUpdate(req.params.id,{isActive:!!req.body.isActive},{new:true}).select("-password -otpHash");
  if(!user)return res.status(404).json({success:false,message:"User not found"});
  res.json({success:true,user});
 }catch(e){next(e)}
}
