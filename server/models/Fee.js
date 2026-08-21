import mongoose from 'mongoose';
const feeSchema=new mongoose.Schema({
 student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 title:{type:String,required:true,trim:true,maxLength:160},
 amount:{type:Number,required:true,min:0.01},
 paidAmount:{type:Number,default:0,min:0},
 dueDate:{type:Date},
 status:{type:String,enum:['pending','partial','paid','overdue'],default:'pending'},
 note:{type:String,default:'',maxLength:500},
 invoiceNumber:{type:String,unique:true,sparse:true},
 createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
 lastPaymentDate:{type:Date}
},{timestamps:true});
feeSchema.pre('validate',function(next){
 if(this.paidAmount>this.amount)this.invalidate('paidAmount','Paid amount cannot exceed total amount');
 if(this.paidAmount<0)this.invalidate('paidAmount','Paid amount cannot be negative');
 if(this.paidAmount>=this.amount)this.status='paid';
 else if(this.paidAmount>0)this.status='partial';
 else if(this.dueDate&&new Date(this.dueDate)<new Date())this.status='overdue';
 else this.status='pending';
 next();
});
feeSchema.index({student:1,createdAt:-1});
export default mongoose.model('Fee',feeSchema);
