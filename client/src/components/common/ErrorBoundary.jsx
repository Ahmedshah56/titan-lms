import React from 'react';
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  state={hasError:false};
  static getDerivedStateFromError(){ return {hasError:true}; }
  componentDidCatch(error,info){ console.error('Titan LMS UI error:',error,info); }
  reset=()=>this.setState({hasError:false});
  render(){
    if(!this.state.hasError) return this.props.children;
    return <div className="grid min-h-[60vh] place-items-center p-8">
      <div className="w-full max-w-lg rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle/></span>
        <h1 className="mt-5 text-2xl font-black text-slate-950">Something went wrong.</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">This page hit an unexpected error. Your account and saved data are safe.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={()=>window.history.back()} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-extrabold text-slate-700"><ArrowLeft size={16}/> Back</button>
          <button onClick={this.reset} className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-extrabold text-white"><RotateCcw size={16}/> Try Again</button>
        </div>
      </div>
    </div>;
  }
}
