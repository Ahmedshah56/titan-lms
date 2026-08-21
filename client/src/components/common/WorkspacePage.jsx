import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, MoreHorizontal, Award, BookOpen, FileText, Megaphone, CreditCard, History, Settings, Users, BarChart3, ClipboardList, Target, ShieldCheck, UserCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { http, getUser } from '../../api';
import { Link } from 'react-router-dom';
import Card from './Card';
import DashboardHeader from '../dashboards/DashboardHeader';

const configs={
 learning:{title:'Learning Center',sub:'Discover courses and continue building your skills.',icon:BookOpen,api:'/courses',type:'courses'},
 assignments:{title:'Assignments',sub:'Stay on top of coursework, deadlines and submissions.',icon:ClipboardList,api:'/assignments',type:'assignments'},
 quizzes:{title:'Quizzes',sub:'Test your knowledge and track your results.',icon:Target,api:'/teacher/quizzes',type:'quizzes'},
 achievements:{title:'Achievements',sub:'Your milestones, streaks and learning wins.',icon:Award,type:'achievements'},
 certificates:{title:'Certificates',sub:'View and celebrate your verified learning achievements.',icon:Award,type:'certificates'},
 notifications:{title:'Notifications',sub:'Keep up with assignments, announcements and platform updates.',icon:Megaphone,api:'/notifications',type:'notifications'},
 students:{title:'Students',sub:'Monitor learners, engagement and account status.',icon:Users,api:'/users',type:'users'},
 teachers:{title:'Teachers',sub:'Manage instructor access and platform participation.',icon:ShieldCheck,api:'/users',type:'teachers'},
 courses:{title:'My Courses',sub:'Create, organize and manage your teaching catalog.',icon:BookOpen,api:'/teacher/courses',type:'teacherCourses'},
 content:{title:'Course Content',sub:'Organize lessons, resources and learning materials.',icon:FileText,type:'content'},
 announcements:{title:'Announcements',sub:'Keep your learning community informed.',icon:Megaphone,api:'/announcements',type:'announcements'},
 grades:{title:'Grades',sub:'Review learner performance and assessment outcomes.',icon:BarChart3,type:'grades'},
 analytics:{title:'Analytics',sub:'Understand engagement, completion and learning outcomes.',icon:BarChart3,type:'analytics'},
 enrollments:{title:'Enrollments',sub:'Track who is joining courses and where they are progressing.',icon:UserCheck,type:'enrollments'},
 payments:{title:'Payments',sub:'Monitor transactions, subscriptions and revenue.',icon:CreditCard,type:'payments'},
 reviews:{title:'Reviews',sub:'Review learner feedback and course quality signals.',icon:Award,type:'reviews'},
 reports:{title:'Reports',sub:'Generate operational and learning performance reports.',icon:BarChart3,type:'reports'},
 logs:{title:'Activity Logs',sub:'Audit important events across the platform.',icon:History,type:'logs'},
 settings:{title:'Platform Settings',sub:'Configure platform preferences and administration controls.',icon:Settings,type:'settings'},
 profile:{title:'Profile & Settings',sub:'Keep your account information and preferences up to date.',icon:Settings,type:'profile'},
};

function extractRows(data){return data.courses||data.assignments||data.quizzes||data.notifications||data.announcements||data.users||[];}

export default function WorkspacePage({kind}){
 const c=configs[kind]||configs.learning;
 const currentUser=getUser();
 const canCreate=['teacher','admin'].includes(currentUser?.role);
 const [rows,setRows]=useState([]),[query,setQuery]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const u=getUser();let endpoint=c.api;
   if(kind==='students')endpoint=u?.role==='teacher'?'/teacher/students':'/users?role=student';
   if(kind==='teachers')endpoint='/users?role=teacher';
   if(kind==='courses')endpoint=u?.role==='teacher'?'/teacher/courses':'/courses';
   if(kind==='quizzes')endpoint=u?.role==='student'?'/quizzes':'/teacher/quizzes';
   if(endpoint){const r=await http.get(endpoint);setRows(extractRows(r.data));} else setRows([]);
  }catch(e){setError(e.response?.data?.message||`Unable to load ${c.title.toLowerCase()}.`);setRows([])}finally{setLoading(false)}
 },[c.api,c.title,kind]);
 useEffect(()=>{if(!['achievements','certificates','grades','analytics','enrollments','payments','reviews','reports','logs','settings','content','profile'].includes(kind))load()},[kind,load]);

 const special=['achievements','certificates','grades','analytics','enrollments','payments','reviews','reports','logs','settings','content','profile'].includes(kind);
 return <>
  <DashboardHeader icon={c.icon} title={c.title} subtitle={c.sub} action={canCreate&&['assignments','quizzes','content','announcements','courses'].includes(kind)?<Link to={kind==='courses'?'../courses':kind==='assignments'?'../assignments/create':kind==='quizzes'?'../quizzes':kind==='content'?'../content/create':'../announcements/create'} className="inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white"><Plus className="mr-2" size={17}/> Create New</Link>:null}/>
  {error&&<div className="mb-5 flex items-center justify-between rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700"><span className="flex items-center gap-2"><AlertCircle size={17}/>{error}</span><button onClick={load} className="font-black underline">Try Again</button></div>}
  {special?<Special kind={kind} loading={loading} error={error}/>:<><Card className="mb-5 p-4"><div className="flex items-center gap-3"><Search size={18} className="text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder={`Search ${c.title.toLowerCase()}…`}/><button onClick={load} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100" title="Refresh"><RefreshCw size={16}/></button></div></Card><Card className="overflow-hidden"><div className="grid divide-y divide-slate-100">{loading?<div className="p-12 text-center text-sm text-slate-400">Loading live data…</div>:!rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase())).length?<Empty icon={c.icon} title="Nothing here yet" text="This workspace is ready for your next action."/>:rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase())).slice(0,20).map((r,i)=><Row key={r._id||i} row={r} type={c.type} index={i}/>)}</div></Card></>}
 </>;
}

function Empty({icon:Icon,title,text}){return <div className="p-12 text-center"><Icon className="mx-auto text-slate-300" size={34}/><h3 className="mt-4 font-display font-extrabold">{title}</h3><p className="mt-1 text-sm text-slate-400">{text}</p></div>}
function Row({row,type,index}){const title=row.title||row.name||`Learning item ${index+1}`;const meta=type==='courses'?`${row.category||'Course'} · ${row.level||'Beginner'}`:type==='assignments'?`${row.course?.title||'Course'} · ${row.dueDate?new Date(row.dueDate).toLocaleDateString():'No due date'}`:type==='notifications'?row.message:type==='announcements'?row.message:`${row.email||'Platform record'} · ${row.role||''}`;return <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">{type==='courses'?<BookOpen size={19}/>:type==='assignments'?<ClipboardList size={19}/>:type==='notifications'?<Megaphone size={19}/>:<Users size={19}/>}</span><div className="min-w-0 flex-1"><b className="block text-sm">{title}</b><small className="mt-1 block truncate text-xs text-slate-400">{meta}</small></div><span className="text-xs font-bold text-slate-400">{row.status||'Active'}</span><button className="grid h-9 w-9 place-items-center rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600" aria-label="More"><MoreHorizontal size={17}/></button></div>}

function Special({kind}){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let alive=true;const run=async()=>{setLoading(true);setError('');try{let data=[];const u=getUser();if(kind==='enrollments'){const c=await http.get('/admin/courses');const courses=c.data.courses||[];const all=await Promise.all(courses.map(x=>http.get(`/admin/courses/${x._id}/students`).then(r=>r.data.enrollments||[]).catch(()=>[])));data=all.flat()}else if(kind==='analytics'&&u?.role==='teacher'){const r=await http.get('/analytics/teacher');data=r.data.data?.students||[]}else if(kind==='grades'&&u?.role==='teacher'){const r=await http.get('/assignments');data=r.data.assignments||[]}else if(kind==='content'&&u?.role==='teacher'){const r=await http.get('/teacher/courses');data=(r.data.courses||[]).flatMap(c=>(c.modules||[]).flatMap(m=>(m.lessons||[]).map(l=>({...l,courseTitle:c.title,moduleTitle:m.title}))));}if(alive)setRows(data)}catch(e){if(alive)setError(e.response?.data?.message||'Unable to load this workspace.')}finally{if(alive)setLoading(false)}};run();return()=>{alive=false}},[kind]);
 const map={achievements:['🏆 Quiz Master','⚡ Fast Learner','🔥 Learning Streak'],certificates:[],payments:[],reviews:[],reports:[],logs:[],settings:[]};
 if(['enrollments','analytics','grades','content'].includes(kind))return <div className="grid gap-5 lg:grid-cols-2">{error&&<Card className="p-8 text-center text-sm text-red-600 lg:col-span-2">{error}</Card>}{loading?<Card className="p-10 text-center text-sm text-slate-400 lg:col-span-2">Loading live data…</Card>:!rows.length&&!error?<Card className="p-10 text-center text-sm text-slate-400 lg:col-span-2">No live records found.</Card>:rows.slice(0,50).map((x,i)=><Card key={x._id||i} className="p-5"><span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600">{kind}</span><h3 className="mt-2 font-display font-extrabold">{x.student?.name||x.title||x.name||x.courseTitle||'Record'}</h3><p className="mt-1 text-xs text-slate-500">{x.student?.email||x.course?.title||x.moduleTitle||x.email||''}</p><div className="mt-4 flex flex-wrap gap-2 text-[10px] font-bold text-slate-500"><span className="rounded-full bg-slate-100 px-3 py-1">{x.progress!=null?`${x.progress}% progress`:x.riskLevel||x.status||'Live record'}</span>{x.averageProgress!=null&&<span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-600">Avg {x.averageProgress}%</span>}</div></Card>)}</div>;
 const items=map[kind]||[];return <div className="grid gap-5 lg:grid-cols-2">{items.length?items.map(x=><Card key={x} className="p-6"><h3 className="font-display font-extrabold">{x}</h3><p className="mt-2 text-xs text-slate-500">This section is available from your live learning data.</p></Card>):<Card className="p-12 text-center lg:col-span-2"><Settings className="mx-auto text-slate-300" size={34}/><h3 className="mt-4 font-black">No data to show yet</h3><p className="mt-1 text-sm text-slate-400">This section will populate as your LMS activity grows.</p></Card>}</div>;
}
