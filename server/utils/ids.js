import Counter from '../models/Counter.js';

export async function nextSequence(key){
  const row=await Counter.findOneAndUpdate({_id:key},{$inc:{seq:1}},{new:true,upsert:true,setDefaultsOnInsert:true});
  return row.seq;
}

export async function generateStudentIdentity(){
  const seq=await nextSequence('student');
  const year=new Date().getFullYear();
  const padded=String(seq).padStart(5,'0');
  return {studentId:`TITAN-STU-${padded}`,rollNumber:`TITAN-${year}-${String(seq).padStart(4,'0')}`};
}

export async function nextReceiptId(){
  const seq=await nextSequence('receipt');
  return `TITAN-RCP-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${String(seq).padStart(5,'0')}`;
}

export async function nextInvoiceNumber(){
  const seq=await nextSequence('invoice');
  return `TITAN-INV-${new Date().getFullYear()}-${String(seq).padStart(5,'0')}`;
}
