import { useCallback, useEffect, useState } from 'react';
import { BarChart3, RefreshCw, AlertCircle, Users, GraduationCap, BookOpen, ClipboardList, Target, Bell } from 'lucide-react';
import DashboardHeader from '../../components/dashboards/DashboardHeader';
import Card from '../../components/common/Card';
import { http } from '../../api';

const cards=[['students','Students',Users],['teachers','Teachers',GraduationCap],['courses','Published Courses',BookOpen],['enrollments','Enrollments',Users],['assignments','Assignments',ClipboardList],['submissions','Submissions',ClipboardList],['quizzes','Quizzes',Target],['quizAttempts','Quiz Attempts',Target],['announcements','Announcements',Bell]];
export default function Reports(){
 const [report,setReport]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');try{const {data}=await http.get('/reports');setReport(data.report||null)}catch(e){setError(e.response?.data?.message||'Unable to load reports.')}finally{setLoading(false)}},[]);
 useEffect(()=>{load()},[load]);
 return <><DashboardHeader icon={BarChart3} title="Reports & Insights" subtitle="Live operational and learning metrics from live platform data." action={<button onClick={load} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold"><RefreshCw size={16}/> Refresh</button>}/>
 {error&&<Card className="mb-5 border-red-100 bg-red-50 p-5"><div className="flex items-center gap-3 text-sm font-semibold text-red-700"><AlertCircle size={18}/>{error}</div><button onClick={load} className="mt-3 text-xs font-black text-red-700 underline">Try Again</button></Card>}
 {loading?<Card className="p-12 text-center text-sm text-slate-400">Loading live report…</Card>:!report?<Card className="p-12 text-center text-sm text-slate-400">No report data is available yet.</Card>:<>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{cards.map(([key,label,Icon])=><Card key={key} className="p-5"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon size={19}/></span><small className="mt-4 block text-xs font-bold text-slate-400">{label}</small><b className="mt-1 block text-2xl font-black text-slate-950">{report[key]??0}</b></Card>)}</div>
 <div className="mt-6 grid gap-5 md:grid-cols-2"><Card className="p-6"><span className="text-xs font-black uppercase tracking-widest text-indigo-600">Learning health</span><h3 className="mt-2 text-xl font-black">Average course progress</h3><div className="mt-6 h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{width:`${Math.min(100,report.averageProgress||0)}%`}}/></div><div className="mt-3 flex justify-between text-xs font-bold text-slate-500"><span>0%</span><b>{report.averageProgress||0}% average</b><span>100%</span></div></Card><Card className="p-6"><span className="text-xs font-black uppercase tracking-widest text-emerald-600">Assessment health</span><h3 className="mt-2 text-xl font-black">Average quiz score</h3><div className="mt-6 h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{width:`${Math.min(100,report.averageQuizScore||0)}%`}}/></div><div className="mt-3 flex justify-between text-xs font-bold text-slate-500"><span>0%</span><b>{report.averageQuizScore||0}% average</b><span>100%</span></div></Card></div>
 </>}
 </>;
}
