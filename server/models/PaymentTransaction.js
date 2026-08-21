import mongoose from 'mongoose';
const paymentTransactionSchema=new mongoose.Schema({
  fee:{type:mongoose.Schema.Types.ObjectId,ref:'Fee',required:true,index:true},
  student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  amount:{type:Number,required:true,min:0.01},
  paymentMethod:{type:String,enum:['cash','bank_transfer','jazzcash','easypaisa','card','online','other'],default:'cash'},
  transactionId:{type:String,trim:true,default:''},
  receiptId:{type:String,required:true,unique:true},
  paymentDate:{type:Date,default:Date.now},
  receivedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  note:{type:String,default:''}
},{timestamps:true});
paymentTransactionSchema.index({fee:1,paymentDate:-1});
export default mongoose.model('PaymentTransaction',paymentTransactionSchema);
