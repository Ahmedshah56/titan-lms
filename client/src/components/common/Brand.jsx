import { Link } from 'react-router-dom';

export default function Brand({className=''}){
  return <Link to="/" aria-label="TITAN LMS home" className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}>
    <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-slate-200/80 shadow-sm">
      <img src="/titan-mark.png" alt="TITAN" className="h-10 w-10 object-contain" />
    </span>
    <span className="whitespace-nowrap font-display text-[18px] font-extrabold tracking-tight text-slate-950">TITAN <span className="text-indigo-600">LMS</span></span>
  </Link>;
}
