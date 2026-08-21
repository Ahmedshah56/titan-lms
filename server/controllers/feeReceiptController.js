import fs from 'fs/promises';
import path from 'path';
import PDFDocument from 'pdfkit';
import Fee from '../models/Fee.js';
import PaymentTransaction from '../models/PaymentTransaction.js';

export async function generateFeeReceipt(req,res,next){try{
 const tx=await PaymentTransaction.findOne({receiptId:req.params.receiptId}).populate('student','name email studentId rollNumber').populate('fee');
 if(!tx)return res.status(404).json({success:false,message:'Receipt not found'});
 if(req.user.role==='student'&&String(tx.student._id)!==String(req.user._id))return res.status(403).json({success:false,message:'Not allowed'});
 const doc=new PDFDocument({size:'A4',margin:50});res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition',`attachment; filename="${tx.receiptId}.pdf"`);doc.pipe(res);
 const logo=path.resolve(process.cwd(),'uploads','titan-mark.png');if(await fs.access(logo).then(()=>true).catch(()=>false))doc.image(logo,50,45,{width:62,height:62,fit:[62,62]});
 doc.fillColor('#102044').fontSize(22).font('Helvetica-Bold').text('TITAN LMS',125,52);doc.fillColor('#666').fontSize(9).font('Helvetica').text('TAJ INSTITUTE OF TECHNOLOGY & APPLIED NETWORKS',125,80);
 doc.moveDown(3);doc.fillColor('#102044').fontSize(20).font('Helvetica-Bold').text('FEE PAYMENT RECEIPT');doc.moveTo(50,145).lineTo(545,145).stroke('#d8a84e');
 const rows=[['Receipt ID',tx.receiptId],['Invoice',tx.fee?.invoiceNumber||'—'],['Student',tx.student.name],['Student ID',tx.student.studentId||'—'],['Fee',tx.fee?.title||'—'],['Payment Date',new Date(tx.paymentDate).toLocaleString()],['Payment Method',tx.paymentMethod.replaceAll('_',' ')],['Transaction ID',tx.transactionId||'—'],['Amount Paid',`PKR ${tx.amount.toLocaleString()}`],['Remaining Balance',`PKR ${Math.max(0,(tx.fee?.amount||0)-(tx.fee?.paidAmount||0)).toLocaleString()}`]];
 let y=180;for(const [k,v] of rows){doc.fillColor('#64748b').fontSize(10).font('Helvetica-Bold').text(k,70,y,{width:170});doc.fillColor('#0f172a').fontSize(11).font('Helvetica').text(v,250,y,{width:260});y+=32;}
 doc.roundedRect(50,y+15,495,75,12).fill('#f8fafc');doc.fillColor('#0f172a').fontSize(11).font('Helvetica').text('Thank you. This receipt is generated from the live TITAN LMS payment ledger.',70,y+38,{width:455,align:'center'});
 doc.fillColor('#64748b').fontSize(8).text('Authorized by TITAN LMS · Keep this receipt for your records.',50,760,{align:'center',width:495});doc.end();
}catch(e){next(e)}}
