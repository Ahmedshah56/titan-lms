import fs from 'fs/promises';
import path from 'path';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import User from '../models/User.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';

const logoPath=path.resolve(process.cwd(),'uploads','titan-mark.png');
const verificationBase=()=>((process.env.CLIENT_URL||'http://localhost:5173').split(',')[0].trim().replace(/\/$/,''));
const makeCardQr=student=>QRCode.toDataURL(`${verificationBase()}/verify-student/${encodeURIComponent(student.studentId||student._id)}`,{margin:1,width:220,errorCorrectionLevel:'M'});
const safeStudent=student=>({
  id:student._id,name:student.name,email:student.email,studentId:student.studentId||String(student._id).slice(-8).toUpperCase(),
  rollNumber:student.rollNumber||'—',enrollmentDate:student.enrollmentDate||student.createdAt,batch:student.batch||'—',phone:student.phone||'',profileImage:student.profileImage||''
});

async function findStudent(req,id){
  const student=await User.findOne({_id:id,role:'student'}).select('-password -otpHash -resetTokenHash');
  if(!student)return null;
  if(req.user.role==='student' && String(student._id)!==String(req.user._id)) return {forbidden:true};
  if(req.user.role==='teacher'){
    const ids=await Course.find({instructor:req.user._id}).distinct('_id');
    const ok=await Enrollment.exists({student:student._id,course:{$in:ids}});
    if(!ok) return {forbidden:true};
  }
  return student;
}

export async function getMyCard(req,res,next){try{
  const student=await User.findById(req.user._id).select('-password -otpHash -resetTokenHash');
  if(!student)return res.status(404).json({success:false,message:'Student not found'});
  const enrollments=await Enrollment.find({student:student._id}).populate('course','title category level').sort({enrolledAt:-1});
  const qrCode=await makeCardQr(student);
  res.json({success:true,card:{student,enrollments,qrCode,verificationUrl:`${verificationBase()}/verify-student/${encodeURIComponent(student.studentId||student._id)}`}});
}catch(e){next(e)}}

export async function getStudentCard(req,res,next){try{
  const student=await findStudent(req,req.params.studentId);
  if(!student)return res.status(404).json({success:false,message:'Student not found'});
  if(student.forbidden)return res.status(403).json({success:false,message:'You can only view ID cards for your students'});
  const enrollments=await Enrollment.find({student:student._id}).populate('course','title category level').sort({enrolledAt:-1});
  const qrCode=await makeCardQr(student);
  res.json({success:true,card:{student,enrollments,qrCode,verificationUrl:`${verificationBase()}/verify-student/${encodeURIComponent(student.studentId||student._id)}`}});
}catch(e){next(e)}}

async function imageBuffer(value){
  if(!value)return null;
  if(value.startsWith('data:image/')){
    const raw=value.split(',')[1]; return Buffer.from(raw,'base64');
  }
  if(value.startsWith('/uploads/')) return fs.readFile(path.resolve(process.cwd(),value.slice(1))).catch(()=>null);
  if(/^https?:\/\//i.test(value)) return fetch(value).then(r=>r.ok?r.arrayBuffer():null).then(b=>b?Buffer.from(b):null).catch(()=>null);
  return null;
}

export async function generateIdCardPdf(req,res,next){
  try{
    const student=await findStudent(req,req.params.studentId);
    if(!student)return res.status(404).json({success:false,message:'Student not found'});
    if(student.forbidden)return res.status(403).json({success:false,message:'You can only generate ID cards for your students'});
    const enrollments=await Enrollment.find({student:student._id}).populate('course','title category level').sort({enrolledAt:-1});
    const base=(process.env.CLIENT_URL||'http://localhost:5173').split(',')[0].trim().replace(/\/$/,'');
    const verificationId=student.studentId||String(student._id);
    const profileUrl=`${base}/verify-student/${encodeURIComponent(verificationId)}`;
    const qr=await QRCode.toDataURL(profileUrl,{margin:1,width:240,errorCorrectionLevel:'M'});
    const qrBuffer=Buffer.from(qr.split(',')[1],'base64');
    const W=608,H=384;
    const doc=new PDFDocument({size:[W,H],margin:0,info:{Title:`${student.name} — TITAN LMS ID Card`,Author:'TITAN LMS'}});
    const filename=`${student.studentId||'TITAN-STUDENT'}-ID-CARD.pdf`;
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition',`attachment; filename="${filename}"`);
    doc.pipe(res);

    doc.roundedRect(0,0,W,H,28).fill('#0d1d3d');
    doc.roundedRect(12,12,W-24,H-24,22).lineWidth(2).stroke('#d9aa55');
    doc.save();
    doc.roundedRect(24,24,W-48,H-48,18).clip();
    doc.opacity(.06).circle(500,90,120).fill('#ffffff');
    doc.opacity(.05).circle(120,360,160).fill('#d9aa55');
    doc.restore();

    const logoExists=await fs.access(logoPath).then(()=>true).catch(()=>false);
    if(logoExists) doc.image(logoPath,32,30,{width:72,height:72,fit:[72,72]});
    doc.fillColor('#ffffff').fontSize(25).font('Helvetica-Bold').text('TITAN LMS',118,35);
    doc.fillColor('#d9aa55').fontSize(9).font('Helvetica-Bold').text('TAJ INSTITUTE OF TECHNOLOGY & APPLIED NETWORKS',118,67,{width:330});
    doc.fillColor('#b9c6df').fontSize(7).font('Helvetica').text('OFFICIAL STUDENT IDENTITY CARD',118,84);

    const photo=await imageBuffer(student.profileImage);
    if(photo) doc.image(photo,34,126,{width:122,height:154,fit:[122,154]});
    else {doc.roundedRect(34,126,122,154,16).fill('#24365f');doc.fillColor('#d9aa55').fontSize(60).font('Helvetica-Bold').text((student.name||'S')[0].toUpperCase(),76,174);}

    const x=178;
    doc.fillColor('#d9aa55').fontSize(8).font('Helvetica-Bold').text('STUDENT NAME',x,124);
    doc.fillColor('#ffffff').fontSize(20).font('Helvetica-Bold').text(student.name||'Student',x,138,{width:275,ellipsis:true});
    doc.fillColor('#cbd5e8').fontSize(8).font('Helvetica').text(student.email||'—',x,166,{width:275,ellipsis:true});

    const field=(label,value,y)=>{doc.fillColor('#d9aa55').fontSize(7).font('Helvetica-Bold').text(label,x,y);doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold').text(String(value||'—'),x,y+12,{width:118,ellipsis:true});};
    field('STUDENT ID',student.studentId,195);field('ROLL NUMBER',student.rollNumber,238);field('BATCH',student.batch,281);
    const x2=312; const field2=(label,value,y)=>{doc.fillColor('#d9aa55').fontSize(7).font('Helvetica-Bold').text(label,x2,y);doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold').text(String(value||'—'),x2,y+12,{width:110,ellipsis:true});};
    field2('ENROLLED',new Date(student.enrollmentDate||student.createdAt).toLocaleDateString(),195);field2('PHONE',student.phone||'—',238);field2('COURSES',String(enrollments.length),281);

    doc.image(qrBuffer,462,125,{width:112,height:112});
    doc.fillColor('#d9aa55').fontSize(7).font('Helvetica-Bold').text('SCAN TO VERIFY',458,242,{width:120,align:'center'});
    doc.fillColor('#cbd5e8').fontSize(6.5).font('Helvetica').text('Live student verification',454,253,{width:128,align:'center'});

    doc.fillColor('#d9aa55').fontSize(7).font('Helvetica-Bold').text('AUTHORIZED SIGNATURE',34,316);
    doc.moveTo(34,332).lineTo(150,332).lineWidth(1).stroke('#d9aa55');
    doc.fillColor('#cbd5e8').fontSize(7).font('Helvetica').text('Valid while the student record is active.',178,321,{width:250});
    doc.fillColor('#d9aa55').fontSize(7).font('Helvetica-Bold').text('TITAN LMS • VERIFIED ID',454,321,{width:120,align:'right'});
    doc.end();
  }catch(e){next(e)}
}
