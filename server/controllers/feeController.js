import Fee from '../models/Fee.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import PaymentTransaction from '../models/PaymentTransaction.js';
import Notification from '../models/Notification.js';
import { logActivity } from '../utils/activity.js';
import { nextReceiptId, nextInvoiceNumber } from '../utils/ids.js';

function normalizeStatus(f){if(f.paidAmount>=f.amount)return 'paid';if(f.paidAmount>0)return 'partial';if(f.dueDate&&new Date(f.dueDate)<new Date())return 'overdue';return 'pending'}

async function populateFee(id){return Fee.findById(id).populate('student','name email profileImage studentId rollNumber').populate('createdBy','name email')}

export async function listFees(req,res,next){try{
 let filter={};if(req.user.role==='student')filter.student=req.user._id;if(req.query.studentId&&req.user.role==='admin')filter.student=req.query.studentId;
 const rows=await Fee.find(filter).populate('student','name email profileImage studentId rollNumber').populate('createdBy','name').sort({dueDate:1,createdAt:-1});
 for(const f of rows){const s=normalizeStatus(f);if(f.status!==s){f.status=s;await f.save();}}
 res.json({success:true,fees:rows});
}catch(e){next(e)}}

export async function createFee(req,res,next){try{
 const {studentId,title,amount,dueDate,note}=req.body;const value=Number(amount);
 if(!studentId||!String(title||'').trim()||!Number.isFinite(value)||value<=0)return res.status(400).json({success:false,message:'Student, fee title and a positive amount are required'});
 const student=await User.findOne({_id:studentId,role:'student',isActive:true});if(!student)return res.status(404).json({success:false,message:'Active student not found'});
 const fee=await Fee.create({student:studentId,title:String(title).trim(),amount:value,dueDate,note,createdBy:req.user._id,invoiceNumber:await nextInvoiceNumber()});
 await Notification.create({user:studentId,title:'New fee assigned',message:`${fee.title}: PKR ${value.toLocaleString()}`,type:'fee'});
 await logActivity(req.user,'FEE_CREATED',{feeId:fee._id,studentId,amount:value,invoiceNumber:fee.invoiceNumber});
 res.status(201).json({success:true,fee:await populateFee(fee._id)});
}catch(e){next(e)}}

export async function bulkCreateFees(req,res,next){try{
 const {courseId,studentIds=[],title='Training Fee',amount,dueDate,note}=req.body;const value=Number(amount);
 if(!Number.isFinite(value)||value<=0)return res.status(400).json({success:false,message:'A positive fee amount is required'});
 let ids=Array.isArray(studentIds)?studentIds.filter(Boolean):[];
 if(courseId){ids=await Enrollment.find({course:courseId}).distinct('student');}
 ids=[...new Set(ids.map(String))];if(!ids.length)return res.status(400).json({success:false,message:'No students selected'});
 const students=await User.find({_id:{$in:ids},role:'student',isActive:true}).select('_id');let created=0,skipped=0;
 for(const s of students){const duplicate=await Fee.exists({student:s._id,title:String(title).trim(),dueDate:dueDate?new Date(dueDate):null});if(duplicate){skipped++;continue;}const fee=await Fee.create({student:s._id,title:String(title).trim(),amount:value,dueDate,note,createdBy:req.user._id,invoiceNumber:await nextInvoiceNumber()});created++;await Notification.create({user:s._id,title:'New fee assigned',message:`${fee.title}: PKR ${value.toLocaleString()}`,type:'fee'});}
 await logActivity(req.user,'FEES_BULK_CREATED',{courseId,created,skipped,amount:value});res.status(201).json({success:true,created,skipped});
}catch(e){next(e)}}

export async function updateFee(req,res,next){try{
 const fee=await Fee.findById(req.params.id);if(!fee)return res.status(404).json({success:false,message:'Fee record not found'});
 const {paidAmount,dueDate,title,note,paymentMethod='cash',transactionId='',paymentDate}=req.body;
 if(paidAmount!==undefined){const nextPaid=Number(paidAmount);if(!Number.isFinite(nextPaid)||nextPaid<0||nextPaid>fee.amount)return res.status(400).json({success:false,message:'Paid amount must be between 0 and the total fee amount'});const delta=nextPaid-fee.paidAmount;
   if(delta>0){const tx={fee:fee._id,student:fee.student,amount:delta,paymentMethod,transactionId:String(transactionId||'').trim(),receiptId:await nextReceiptId(),paymentDate:paymentDate?new Date(paymentDate):new Date(),receivedBy:req.user._id};await PaymentTransaction.create(tx);fee.lastPaymentDate=tx.paymentDate;}
   fee.paidAmount=nextPaid;
 }
 if(title!==undefined)fee.title=String(title).trim().slice(0,160);if(dueDate!==undefined)fee.dueDate=dueDate;if(note!==undefined)fee.note=String(note).slice(0,500);fee.status=normalizeStatus(fee);await fee.save();
 await logActivity(req.user,'FEE_PAYMENT_UPDATED',{feeId:fee._id,studentId:fee.student,paidAmount:fee.paidAmount,paymentMethod:paymentMethod,transactionId:String(transactionId||'')});
 res.json({success:true,fee:await populateFee(fee._id)});
}catch(e){next(e)}}

export async function listPayments(req,res,next){try{
 const fee=await Fee.findById(req.params.id);if(!fee)return res.status(404).json({success:false,message:'Fee record not found'});
 if(req.user.role==='student'&&String(fee.student)!==String(req.user._id))return res.status(403).json({success:false,message:'Not allowed'});
 const payments=await PaymentTransaction.find({fee:fee._id}).populate('receivedBy','name role').sort({paymentDate:-1});res.json({success:true,payments});
}catch(e){next(e)}}

export async function sendDueReminders(req,res,next){try{
 const now=new Date();const horizon=new Date(Date.now()+3*86400000);const fees=await Fee.find({status:{$in:['pending','partial','overdue']},dueDate:{$lte:horizon}}).populate('student','name email');let sent=0;
 for(const fee of fees){await Notification.create({user:fee.student._id,title:fee.status==='overdue'?'Fee overdue':'Fee due soon',message:`${fee.title} has PKR ${Math.max(0,fee.amount-fee.paidAmount).toLocaleString()} remaining.`,type:'fee-reminder'});sent++;}
 await logActivity(req.user,'FEE_REMINDERS_SENT',{count:sent,at:now});res.json({success:true,sent});
}catch(e){next(e)}}
