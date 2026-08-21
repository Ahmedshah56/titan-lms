import { useEffect, useMemo, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Save, ShieldCheck, UserRound } from 'lucide-react';
import { getUser, http, saveSession, resolveMediaUrl } from '../../../api';
import DashboardHeader from '../../../components/dashboards/DashboardHeader';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Avatar from '../../../components/common/Avatar';

export default function ProfilePage({ role = 'teacher' }) {
  const current = getUser() || {};
  const [name, setName] = useState(current.name || '');
  const [bio, setBio] = useState(current.bio || '');
  const [profileImage, setProfileImage] = useState(current.profileImage || '');
  const [phone, setPhone] = useState(current.phone || '');
  const [batch, setBatch] = useState(current.batch || '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    http.get('/users/me').then(({ data }) => {
      if (data.user) {
        setName(data.user.name || '');
        setBio(data.user.bio || '');
        setProfileImage(data.user.profileImage || '');
        setPhone(data.user.phone || '');
        setBatch(data.user.batch || '');
        saveSession(null, data.user);
      }
    }).catch(() => {});
  }, []);

  const initials = useMemo(() => (name || 'U').split(' ').map(v => v[0]).slice(0,2).join('').toUpperCase(), [name]);

  async function chooseImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
      setError('Please choose a PNG, JPG/JPEG or WebP image.');
      return;
    }
    if (file.size > 1024 * 1024) {
      setError('Please choose an image smaller than 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfileImage(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true); setSaved(false); setError('');
    try {
      const { data } = await http.patch('/users/me', { name, bio, profileImage, phone, batch });
      saveSession(null, data.user);
      setSaved(true);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  }

  const label = role === 'teacher' ? 'Teacher Profile' : role === 'admin' ? 'Administrator Profile' : 'Student Profile';

  return <>
    <DashboardHeader icon={UserRound} title="Profile & Settings" subtitle={`Manage your ${role} profile, photo and account information.`} />
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="overflow-hidden p-0">
        <div className="h-28 bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-500" />
        <div className="-mt-12 px-6 pb-6 text-center">
          <div className="relative mx-auto h-24 w-24">
            {profileImage
              ? <img src={resolveMediaUrl(profileImage)} alt={name} className="h-24 w-24 rounded-[28px] border-4 border-white object-cover shadow-xl" />
              : <div className="grid h-24 w-24 place-items-center rounded-[28px] border-4 border-white bg-indigo-100 text-2xl font-black text-indigo-600 shadow-xl">{initials}</div>}
            <label className="absolute -bottom-2 -right-2 grid h-10 w-10 cursor-pointer place-items-center rounded-2xl border-4 border-white bg-slate-900 text-white shadow-lg hover:bg-indigo-600">
              <Camera size={17} />
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} className="hidden" />
            </label>
          </div>
          <h2 className="mt-4 text-xl font-black text-slate-950">{name || 'Your Name'}</h2>
          <p className="mt-1 text-sm text-slate-500">{current.email}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-extrabold capitalize text-emerald-700"><ShieldCheck size={14}/> {label}</span>
          <p className="mt-5 text-xs leading-5 text-slate-400">PNG, JPG/JPEG or WebP · maximum 1 MB</p>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <form onSubmit={save} className="space-y-6">
          <div>
            <span className="text-xs font-black uppercase tracking-[.18em] text-indigo-600">Personal information</span>
            <h2 className="mt-2 text-2xl font-black text-slate-950">Keep your profile up to date</h2>
            <p className="mt-1 text-sm text-slate-500">Your name and profile photo appear across your Titan LMS workspace.</p>
          </div>
          <label className="block text-sm font-bold text-slate-700">Full name
            <input value={name} onChange={e=>setName(e.target.value)} required maxLength={100} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-bold text-slate-700">Phone
            <input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={30} placeholder="03xx-xxxxxxx" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50" />
          </label><label className="block text-sm font-bold text-slate-700">Batch
            <input value={batch} onChange={e=>setBatch(e.target.value)} maxLength={80} placeholder="TITAN Batch 01" className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50" />
          </label></div><label className="block text-sm font-bold text-slate-700">Email address
            <input value={current.email || ''} disabled className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-400 outline-none" />
          </label>
          <label className="block text-sm font-bold text-slate-700">Bio
            <textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={500} rows={5} placeholder="Tell your learning community a little about yourself…" className="mt-2 w-full resize-none rounded-2xl border border-slate-200 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50" />
            <span className="mt-1 block text-right text-[11px] text-slate-400">{bio.length}/500</span>
          </label>
          {error && <div className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">{error}</div>}
          {saved && <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700"><CheckCircle2 size={18}/> Profile saved successfully.</div>}
          <Button disabled={busy} className="w-full sm:w-auto">{busy ? <><Loader2 size={17} className="animate-spin"/> Saving…</> : <><Save size={17}/> Save Changes</>}</Button>
        </form>
      </Card>
    </div>
  </>
}
