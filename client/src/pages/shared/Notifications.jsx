import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, RefreshCw, Loader2 } from 'lucide-react';
import DashboardHeader from '../../components/dashboards/DashboardHeader';
import Card from '../../components/common/Card';
import { http } from '../../api';

export default function Notifications(){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
  const load=useCallback(async()=>{
    setLoading(true); setError('');
    try { const {data}=await http.get('/notifications'); setItems(data.notifications||[]); }
    catch(e){ setError(e.response?.data?.message||'Unable to load notifications.'); }
    finally{ setLoading(false); }
  },[]);
  useEffect(()=>{load()},[load]);
  async function markRead(id){
    try { await http.patch(`/notifications/${id}/read`); setItems(prev=>prev.map(n=>n._id===id?{...n,read:true}:n)); }
    catch(e){ console.error(e); }
  }
  async function markAll(){
    const unread=items.filter(n=>!n.read);
    await Promise.allSettled(unread.map(n=>http.patch(`/notifications/${n._id}/read`)));
    setItems(prev=>prev.map(n=>({...n,read:true})));
  }
  return <>
    <DashboardHeader icon={Bell} title="Notifications" subtitle="Stay up to date with your learning workspace." action={<button onClick={load} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold"><RefreshCw size={16}/> Refresh</button>}/>
    {error&&<div className="mb-5 flex items-center justify-between rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700"><span>{error}</span><button onClick={load} className="font-black underline">Try Again</button></div>}
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><b className="text-sm">Your updates</b><p className="mt-1 text-xs text-slate-400">{items.filter(n=>!n.read).length} unread</p></div><button disabled={!items.some(n=>!n.read)} onClick={markAll} className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-600 disabled:opacity-40"><CheckCheck size={15}/> Mark all read</button></div>
      {loading?<div className="grid place-items-center p-12 text-sm text-slate-400"><Loader2 className="animate-spin"/>Loading notifications…</div>:!items.length?<div className="p-14 text-center"><Bell className="mx-auto text-slate-300" size={36}/><h3 className="mt-4 font-display font-extrabold">No notifications yet</h3><p className="mt-1 text-sm text-slate-400">You're all caught up.</p></div>:<div className="divide-y divide-slate-100">{items.map(n=><button key={n._id} onClick={()=>markRead(n._id)} className={`flex w-full gap-4 p-5 text-left transition hover:bg-slate-50 ${n.read?'':'bg-indigo-50/40'}`}><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-600"><Bell size={18}/></span><span className="min-w-0 flex-1"><b className="block text-sm text-slate-900">{n.title||'Notification'}</b><span className="mt-1 block text-xs leading-5 text-slate-500">{n.message||''}</span><time className="mt-2 block text-[10px] font-semibold text-slate-400">{n.createdAt?new Date(n.createdAt).toLocaleString():''}</time></span>{!n.read&&<i className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600"/>}</button>)}</div>}
    </Card>
  </>;
}
