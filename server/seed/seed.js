import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Quiz from "../models/Quiz.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Notification from "../models/Notification.js";
import Attendance from '../models/Attendance.js';
import Fee from '../models/Fee.js';
import PaymentTransaction from '../models/PaymentTransaction.js';
import ActivityLog from '../models/ActivityLog.js';
import Counter from '../models/Counter.js';
import {generateStudentIdentity,nextInvoiceNumber,nextReceiptId} from '../utils/ids.js';

await mongoose.connect(process.env.MONGODB_URI);
await Promise.all([
  User.deleteMany({}), Course.deleteMany({}), Enrollment.deleteMany({}), Quiz.deleteMany({}), Assignment.deleteMany({}), Submission.deleteMany({}),
  QuizAttempt.deleteMany({}), Notification.deleteMany({}), Attendance.deleteMany({}), Fee.deleteMany({}), PaymentTransaction.deleteMany({}), ActivityLog.deleteMany({}), Counter.deleteMany({})
]);
const hash=p=>bcrypt.hash(p,12);
const adminHash=process.env.ADMIN_PASSWORD_HASH||(process.env.ADMIN_PASSWORD?await bcrypt.hash(process.env.ADMIN_PASSWORD,12):null);
if(!adminHash)throw new Error('Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in server/.env before running the seed.');
const admin=await User.create({name:process.env.ADMIN_NAME||'TITAN LMS Administrator',email:(process.env.ADMIN_EMAIL||'admin@titanlms.local').toLowerCase(),password:adminHash,role:'admin',isEmailVerified:true,isActive:true,bio:'TITAN LMS administrator'});

const studentNames=['Muhammad Ahmed','Abdul Rehman','Hamza Khan','Usman Ali','Hassan Raza','Abdullah Farooq','Ibrahim Malik','Bilal Ahmed','Saad Hassan','Zain Ul Abideen','Ali Hamza','Talha Siddiqui','Ayan Sheikh','Danish Iqbal','Huzaifa Ahmed','Muhammad Haris','Arham Khan','Rayyan Malik','Ibrahim Shah','Ahmad Hassan','Musa Ali','Abdullah Khan','Saif Ullah','Umar Farooq','Fahad Ahmed','Shahzaib Khan','Abdul Basit','Waleed Hassan','Sameer Ahmed','Mustafa Raza'];
const teacherNames=['Muhammad Asif','Abdul Wahid','Imran Ahmed','Faisal Khan','Salman Raza','Tariq Mahmood','Yasir Ali','Kamran Siddiqui','Adeel Hassan','Saqib Ahmed','Asad Ullah','Naveed Iqbal','Owais Khan','Shahid Malik','Rashid Ahmed','Arif Hussain','Junaid Khan','Farhan Ali','Noman Ahmed','Adnan Siddiqui','Waqas Hassan','Kashif Raza','Shahbaz Ahmed','Naveed Khan','Irfan Malik','Rizwan Ahmed','Sohail Raza','Atif Hussain','Kashan Ali','Aqib Khan'];
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
const teachers=[];for(let i=0;i<teacherNames.length;i++){teachers.push(await User.create({name:teacherNames[i],email:`${slug(teacherNames[i])}${String(i+1).padStart(2,'0')}@gmail.com`,password:await hash('Teacher@123'),role:'teacher',isEmailVerified:true,isActive:true,enrollmentDate:new Date(2026,0,5),batch:'TITAN Faculty 2026'}));}
const students=[];for(let i=0;i<studentNames.length;i++){const identity=await generateStudentIdentity();students.push(await User.create({name:studentNames[i],email:`${slug(studentNames[i])}${String(i+1).padStart(2,'0')}@gmail.com`,password:await hash('Student@123'),role:'student',isEmailVerified:true,isActive:true,...identity,enrollmentDate:new Date(2026,0,10+(i%8)),batch:`TITAN Batch ${String((i%4)+1).padStart(2,'0')}`,phone:`0300${String(1000000+i).slice(-7)}`,xp:i===0?1240:100+(i*25),streak:i===0?7:i%5}));}

const courseData=[
 ['Modern Web Development','HTML, CSS, JavaScript, React and practical full-stack workflows.','AI & Web Development','Intermediate',teachers[0]],
 ['Graphic Designing','Professional visual design, Photoshop, Illustrator and branding workflows.','Graphic Designing','Beginner',teachers[1]],
 ['Digital Marketing & SEO','Build campaigns, social content, SEO foundations and analytics skills.','Digital Marketing','Beginner',teachers[2]],
 ['Data Science & AI','Python, data handling, machine learning and applied AI concepts.','Data Science & AI','Intermediate',teachers[3]],
 ['Freelancing & Online Earning','Profiles, proposals, client communication and delivery systems.','Freelancing','Beginner',teachers[4]],
 ['YouTube Automation','Content planning, production systems, optimization and channel growth.','YouTube Automation','Beginner',teachers[5]],
 ['Database Management','MongoDB, data modeling, queries and backend persistence.','Development','Intermediate',teachers[6]],
 ['UI/UX Design','User research, wireframes, design systems and usable interfaces.','Design','Intermediate',teachers[7]]
];
const courses=[];for(const [title,description,category,level,instructor] of courseData){courses.push(await Course.create({title,description,category,level,duration:24,instructor:instructor._id,published:true,thumbnail:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',modules:[{title:'Getting Started',order:1,lessons:[{title:'Introduction',description:'Understand the learning goals and foundations.',duration:12,order:1},{title:'Core Concepts',description:'Build a practical understanding through examples.',duration:18,order:2}]},{title:'Practical Skills',order:2,lessons:[{title:'Build Something',description:'Apply what you learned in a practical exercise.',duration:24,order:1},{title:'Review & Practice',description:'Review key concepts and strengthen your skills.',duration:16,order:2}]}]}));}

for(let i=0;i<students.length;i++){for(let j=0;j<Math.min(4,courses.length);j++){await Enrollment.create({student:students[i]._id,course:courses[j]._id,progress:i===0?[72,46,28,18][j]:[85,61,40,22][(i+j)%4],completedLessons:i===0?['lesson-demo']:[]});}}
for(const c of courses){await Quiz.create({course:c._id,title:`${c.title} Checkpoint Quiz`,timeLimit:10,published:true,questions:[{question:'Which approach best supports practical learning?',options:['Only reading','Practical exercises','Skipping practice','Memorizing everything'],correctIndex:1,marks:1},{question:'What is a useful way to measure progress?',options:['Guessing','Learning analytics','Ignoring results','Hiding scores'],correctIndex:1,marks:1},{question:'What should a teacher do when a student struggles?',options:['Ignore it','Use evidence and intervene','Remove the student','Hide the score'],correctIndex:1,marks:1}]});}
for(const c of courses.slice(0,6)){const a=await Assignment.create({course:c._id,title:`${c.title} Practical Assignment`,description:'Complete the practical task and submit your work for feedback.',dueDate:new Date(Date.now()+7*86400000),maxMarks:100});for(const s of students.slice(0,8)){await Submission.create({assignment:a._id,student:s._id,content:'Demo submission',score:s===students[0]?42:82,status:'graded'});}}
const quizzes=await Quiz.find();for(const s of students.slice(0,12)){for(const q of quizzes.slice(0,2)){await QuizAttempt.create({student:s._id,quiz:q._id,answers:[1,1,1],score:s===students[0]?1:3,percentage:s===students[0]?33:100});}}
for(const c of courses.slice(0,5)){for(let si=0;si<20;si++){const s=students[si];await Attendance.create({student:s._id,course:c._id,date:new Date(new Date().setHours(0,0,0,0)),status:si===0?'late':si%5===0?'absent':'present',markedBy:c.instructor});}}
for(const s of students){const paid=s===students[0]?2500:5000;const fee=await Fee.create({student:s._id,title:'Monthly Training Fee',amount:5000,paidAmount:paid,dueDate:new Date(Date.now()+10*86400000),createdBy:admin._id,invoiceNumber:await nextInvoiceNumber()});if(paid>0){await PaymentTransaction.create({fee:fee._id,student:s._id,amount:paid,paymentMethod:'cash',receiptId:await nextReceiptId(),paymentDate:new Date(),receivedBy:admin._id});}}
await Notification.create({user:students[0]._id,title:'Welcome to TITAN LMS',message:'Your learning journey starts here. Continue your course and check your upcoming assessments.',type:'welcome'});
await ActivityLog.create({user:admin._id,action:'SEED_COMPLETED',metadata:{students:students.length,teachers:teachers.length,courses:courses.length}});
console.log(`TITAN LMS seed complete: ${students.length} students, ${teachers.length} teachers, ${courses.length} courses.`);await mongoose.disconnect();
