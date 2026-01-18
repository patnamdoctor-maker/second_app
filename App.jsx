import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Activity, Stethoscope, Microscope, 
  History, Loader2, RefreshCw, 
  BarChart3, Table as TableIcon, UserPlus, 
  Clock, CheckCircle2, IndianRupee, Pill, 
  Save, FileText, Check, X, Search, 
  UserCheck, Droplets, AlertCircle, ChevronRight,
  Plus, Calendar, Info, LayoutDashboard, Menu,
  Package, CalendarDays, Users, Receipt, TrendingUp,
  Settings, ShoppingBag, ShieldCheck, Lock,
  Image as ImageIcon, PenTool, ArrowUpRight, Wallet,
  Briefcase, Building2, ClipboardList, MapPin, 
  ShieldAlert, PhoneCall, Fingerprint, IdCard, ListFilter,
  FileSearch, Activity as PulseIcon, Zap, Weight, Thermometer,
  Video, ExternalLink, Printer, FilePlus, Eye, Download,
  Globe, UserCog, Building, Key, Database, Send, Upload
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, doc, setDoc, getDoc, 
  onSnapshot, updateDoc, query, where, getDocs, deleteDoc,
  addDoc
} from 'firebase/firestore';
import { 
  getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken 
} from 'firebase/auth';

// --- Firebase Initialization ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'clinic-erp-v1';

// --- Utility Components ---

const Card = ({ children, className = "", title = "", subtitle = "" }) => (
  <div className={`bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden ${className}`}>
    {title && (
      <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
        <div>
          <h3 className="text-base font-bold text-slate-800 tracking-tight">{title}</h3>
          {subtitle && <p className="text-[12px] text-slate-500 font-medium mt-1">{subtitle}</p>}
        </div>
      </div>
    )}
    <div className="p-10">{children}</div>
  </div>
);

const Button = ({ children, onClick, variant = "primary", disabled = false, className = "", type = "button" }) => {
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    danger: "bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    ghost: "text-slate-400 hover:text-indigo-600"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`px-8 py-4 rounded-2xl text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${variants[variant]} ${className} active:scale-95 disabled:opacity-50`}>
      {children}
    </button>
  );
};

const InputField = ({ label, icon: Icon, ...props }) => (
  <div className="space-y-2">
    {label && <label className="text-[12px] font-bold text-slate-500 ml-2 flex items-center gap-2">
      {Icon && <Icon size={12} className="text-slate-400" />} {label}
    </label>}
    <input {...props} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all placeholder:text-slate-300 shadow-inner" />
  </div>
);

const SectionHeader = ({ icon: Icon, title, color = "text-slate-500" }) => (
  <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-2">
    <Icon size={18} className={color} />
    <h3 className={`text-[13px] font-bold tracking-tight ${color}`}>{title}</h3>
  </div>
);

// --- Sub-Module Components ---

const ReportGallery = ({ reports }) => {
  if (!reports || reports.length === 0) return <p className="text-sm text-slate-300 italic py-6 text-center font-medium">No diagnostic reports found.</p>;
  return (
    <div className="grid grid-cols-2 gap-4">
      {reports.map((r, idx) => (
        <a key={idx} href={r.url} target="_blank" rel="noreferrer" className="group relative aspect-[3/4] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 hover:border-indigo-400 transition-all shadow-md">
           {r.type?.includes('image') ? (
             <img src={r.url} alt="Report" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
           ) : (
             <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-50">
                <FileText size={28} className="text-slate-400" />
                <span className="text-[10px] font-bold text-slate-500 tracking-tighter">PDF Document</span>
             </div>
           )}
           <div className="absolute inset-0 bg-indigo-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
              <Eye size={24} className="text-white" />
           </div>
        </a>
      ))}
    </div>
  );
};

const PrintablePrescription = ({ data, clinic, doctor }) => (
  <div className="bg-white p-16 text-slate-900 font-sans max-w-[850px] mx-auto shadow-2xl" id="printable-area">
    <div className="flex justify-between items-start border-b-2 border-slate-900 pb-12 mb-12">
      <div>
        <h1 className="text-4xl font-black uppercase italic tracking-tighter leading-none">{clinic?.name || "Patnam Doctor"}</h1>
        <p className="text-[11px] font-bold tracking-[0.4em] uppercase mt-4 text-indigo-600">{clinic?.tagline || "Super Speciality Center"}</p>
        <p className="text-[11px] text-slate-500 mt-4 font-bold leading-relaxed max-w-[320px]">{clinic?.address}</p>
      </div>
      <div className="text-right">
        <p className="text-xl font-bold italic">Dr. {doctor?.name}</p>
        <p className="text-[11px] font-medium text-slate-500 mt-1">{doctor?.qualification}</p>
        <p className="text-[11px] font-bold text-indigo-600 mt-1 uppercase tracking-widest">Reg: {doctor?.registration}</p>
        <p className="text-sm font-bold text-slate-400 mt-10">Date: {data.date}</p>
      </div>
    </div>

    <div className="grid grid-cols-4 gap-10 p-10 bg-slate-50 border border-slate-100 rounded-[2rem] mb-12">
      <div className="col-span-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Patient name</p>
        <p className="font-bold text-lg uppercase">{data.patientName}</p>
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Age / Sex</p>
        <p className="font-bold text-sm">{data.age} years / {data.gender}</p>
      </div>
      <div className="text-right font-black text-4xl text-indigo-600 italic opacity-20">Rx</div>
    </div>

    <div className="grid grid-cols-5 gap-6 mb-16 px-6">
      {[
        { l: 'Weight', v: `${data.weight || '--'} kg` },
        { l: 'BP', v: data.bp || '--' },
        { l: 'Pulse', v: `${data.pulse || '--'} bpm` },
        { l: 'GRBS', v: data.grbs || '--' },
        { l: 'Temp', v: `${data.temperature || '--'} °F` }
      ].map((item, i) => (
        <div key={i} className="text-center">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.l}</p>
          <p className="text-base font-bold text-slate-900">{item.v}</p>
        </div>
      ))}
    </div>

    <div className="space-y-12 min-h-[500px]">
      <div><p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">Chief complaints</p><p className="text-sm italic leading-relaxed text-slate-700">{data.chiefComplaints || '---'}</p></div>
      <div><p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">Provisional diagnosis</p><p className="text-2xl font-black text-slate-900 uppercase tracking-tight">{data.provisionalDiagnosis || '---'}</p></div>
      <div className="bg-slate-900 text-white p-12 rounded-[2.5rem] shadow-xl">
        <p className="text-[11px] font-bold text-indigo-400 uppercase tracking-[0.3em] mb-6">Medications (Rx)</p>
        <pre className="font-mono text-xl leading-loose whitespace-pre-wrap font-bold">{data.medications || "No medications specified."}</pre>
      </div>
      <div><p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">Advice</p><p className="text-sm text-slate-600 leading-relaxed font-bold">{data.advice || "---"}</p></div>
    </div>

    <div className="mt-24 pt-12 border-t border-slate-100 flex justify-between items-end">
       <div className="text-[10px] text-slate-300 font-medium max-w-[300px]">Digital clinical record system. Authorized for branch pharmacy dispensing only.</div>
       <div className="text-center">
          {doctor?.signature ? <img src={doctor.signature} className="h-16 w-auto mx-auto mb-2 mix-blend-multiply" /> : <div className="h-10 w-48 border-b-2 border-slate-100 mb-4 opacity-50"></div>}
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Physician signature</p>
       </div>
    </div>
  </div>
);

const PatientRegister = ({ consultations, role }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const list = useMemo(() => consultations.filter(c => 
    c.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.aadharNo?.includes(searchTerm)
  ), [consultations, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex-1 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
        <input type="text" placeholder="Search patient register..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-3xl outline-none text-sm font-bold shadow-sm" />
      </div>
      <Card title="Master patient register" subtitle="Unified historical archive">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-4 px-2">Patient name</th>
                <th className="py-4 px-2">Identity</th>
                <th className="py-4 px-2">Contact</th>
                <th className="py-4 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {list.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50 group transition-colors">
                  <td className="py-4 px-2 font-bold text-slate-900 uppercase italic tracking-tight">{p.patientName}</td>
                  <td className="py-4 px-2 font-mono text-slate-500">Ad: {p.aadharNo || '--'}<br/>Ab: {p.abhaId || '--'}</td>
                  <td className="py-4 px-2 font-medium text-slate-700">{p.mobileNo}</td>
                  <td className="py-4 px-2 text-right">
                    {role === 'super_admin' && (
                      <button onClick={async () => { if(confirm("Delete patient record?")) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', p.id)); }} className="p-2 text-slate-300 hover:text-rose-600 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const ConsultationRegister = ({ consultations, doctors, onUpdateBilling, onEdit, role, currentClinicId, setPrintView }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [checkoutCase, setCheckoutCase] = useState(null);

  const list = useMemo(() => {
    return consultations.filter(c => 
      (role === 'super_admin' ? true : c.clinicId === currentClinicId) &&
      c.status !== 'idle' && (c.patientName?.toLowerCase().includes(searchTerm.toLowerCase()))
    ).sort((a,b) => b.date.localeCompare(a.date));
  }, [consultations, searchTerm, role, currentClinicId]);

  return (
    <div className="space-y-6 animate-in fade-in">
      {checkoutCase && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6">
          <Card title={`Update bill: ${checkoutCase.patientName}`} className="w-full max-w-2xl shadow-2xl relative border-0">
            <button onClick={() => setCheckoutCase(null)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-900"><X size={20} /></button>
            <div className="space-y-6">
               <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                  <SectionHeader icon={FileText} title="Specialist prescription" color="text-indigo-600" />
                  <pre className="font-mono text-xs text-indigo-900 whitespace-pre-wrap">{checkoutCase.medications || "No meds logged."}</pre>
               </div>
               <div className="grid grid-cols-2 gap-6">
                  <div><label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Pharmacy (₹)</label><input type="number" className="w-full p-3 border rounded-xl font-bold shadow-inner" value={checkoutCase.medicineAmount || 0} onChange={(e) => setCheckoutCase({...checkoutCase, medicineAmount: Number(e.target.value)})} /></div>
                  <div><label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Labs (₹)</label><input type="number" className="w-full p-3 border rounded-xl font-bold shadow-inner" value={checkoutCase.diagnosticsAmount || 0} onChange={(e) => setCheckoutCase({...checkoutCase, diagnosticsAmount: Number(e.target.value)})} /></div>
               </div>
               <Button onClick={() => { onUpdateBilling(checkoutCase); setCheckoutCase(null); }} className="w-full py-4 uppercase tracking-widest font-black">Sync with ledger</Button>
            </div>
          </Card>
        </div>
      )}
      <Card title="Case history registry" subtitle="Archive for branch post-clinical billing">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-[11px] uppercase tracking-widest">
                <th className="py-4 px-2">Date</th>
                <th className="py-4 px-2">Patient</th>
                <th className="py-4 px-2">Specialist</th>
                <th className="py-4 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {list.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-2 text-slate-500 font-medium">{c.date}</td>
                  <td className="py-4 px-2 font-bold text-slate-900 uppercase italic tracking-tight">{c.patientName}</td>
                  <td className="py-4 px-2 text-indigo-600 font-semibold">{doctors.find(d => d.id === c.doctorId)?.name || '---'}</td>
                  <td className="py-4 px-2 text-right flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => setPrintView(c)} className="flex items-center gap-1.5 text-slate-700 font-bold bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100">Print Rx</button>
                    <button onClick={() => setCheckoutCase(c)} className="flex items-center gap-1.5 text-indigo-600 font-bold bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">Update Bill</button>
                    <button onClick={() => onEdit(c)} className="p-2 text-slate-300 hover:text-indigo-600"><Edit3 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const StaffModule = ({ doctors, role, currentClinicId }) => {
  const [newDoctor, setNewDoctor] = useState({ 
    name: '', email: '', phone: '', specialty: '', photo: '', 
    qualification: '', registration: '', designation: '', signature: '' 
  });
  
  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewDoctor(prev => ({ ...prev, [field]: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const addDoctor = async () => {
    if (!newDoctor.name || !newDoctor.email) return alert("Fill required specialist info.");
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), { ...newDoctor, clinicId: currentClinicId });
    setNewDoctor({ name: '', email: '', phone: '', specialty: '', photo: '', qualification: '', registration: '', designation: '', signature: '' });
    alert("Specialist registered in clinic database.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
      {role === 'super_admin' && (
        <Card title="Add specialist" className="lg:col-span-1 h-fit">
          <div className="space-y-5">
            <div className="flex justify-center mb-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                  {newDoctor.photo ? <img src={newDoctor.photo} className="w-full h-full object-cover" /> : <User className="text-slate-300" size={32} />}
                </div>
                <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 bg-indigo-600/10 rounded-3xl transition-all">
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'photo')} className="hidden" />
                  <Upload size={20} className="text-indigo-600" />
                </label>
              </div>
            </div>

            <InputField label="Full name" value={newDoctor.name} onChange={e => setNewDoctor({...newDoctor, name: e.target.value})} />
            <InputField label="Designation" value={newDoctor.designation} onChange={e => setNewDoctor({...newDoctor, designation: e.target.value})} placeholder="e.g. Senior Consultant" />
            <InputField label="Qualification" value={newDoctor.qualification} onChange={e => setNewDoctor({...newDoctor, qualification: e.target.value})} placeholder="e.g. MBBS, MD" />
            <InputField label="State registration ID" value={newDoctor.registration} onChange={e => setNewDoctor({...newDoctor, registration: e.target.value})} />
            
            <div className="grid grid-cols-2 gap-4">
               <InputField label="Phone number" type="tel" value={newDoctor.phone} onChange={e => setNewDoctor({...newDoctor, phone: e.target.value})} />
               <InputField label="Email" type="email" value={newDoctor.email} onChange={e => setNewDoctor({...newDoctor, email: e.target.value})} />
            </div>
            
            <InputField label="Clinical specialty" value={newDoctor.specialty} onChange={e => setNewDoctor({...newDoctor, specialty: e.target.value})} />

            <div className="space-y-2">
               <label className="text-[12px] font-bold text-slate-500 ml-2">Digital signature</label>
               <div className="relative border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-indigo-400 transition-all bg-slate-50/50 group cursor-pointer">
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'signature')} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className="flex flex-col items-center gap-2">
                     {newDoctor.signature ? <img src={newDoctor.signature} className="h-10 w-auto mix-blend-multiply" /> : <PenTool className="text-slate-300" size={20} />}
                     <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{newDoctor.signature ? "Signature linked" : "Upload signature photo"}</p>
                  </div>
               </div>
            </div>

            <Button onClick={addDoctor} className="w-full">Register physician</Button>
          </div>
        </Card>
      )}
      <Card title="Branch registry" className={`${role === 'super_admin' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {doctors.map(doc => (
            <div key={doc.id} className="p-6 border rounded-[2.5rem] flex items-center gap-6 bg-white shadow-sm hover:border-indigo-300 transition-all">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border shadow-inner overflow-hidden">
                {doc.photo ? <img src={doc.photo} className="w-full h-full object-cover" /> : <Stethoscope size={24} className="text-slate-300" />}
              </div>
              <div>
                <p className="text-base font-bold text-slate-900 uppercase italic leading-none mb-1">{doc.name}</p>
                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">{doc.specialty}</p>
                <p className="text-[9px] text-slate-400 font-medium uppercase mt-1">ID: {doc.registration || 'N/A'}</p>
              </div>
              {role === 'super_admin' && (
                <button onClick={async () => { if(confirm("Remove specialist?")) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'doctors', doc.id)); }} className="ml-auto p-2 text-slate-300 hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100">
                   <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

const AppointmentModule = ({ appointments, doctors, onStartSession, currentClinicId }) => {
  const [booking, setBooking] = useState({ 
    patient: '', date: '', doctorId: '', weight: '', bp: '', grbs: '', pulse: '', temperature: '', consultationAmount: 500, paymentMode: 'Cash', reports: [] 
  });

  const handleReportUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBooking(prev => ({ ...prev, reports: [...prev.reports, { url: reader.result, type: file.type, name: file.name }] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const bookNow = async () => {
    if (!booking.patient || !booking.date || !booking.doctorId) return alert("Missing visit info.");
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'appointments'), { ...booking, status: 'scheduled', clinicId: currentClinicId });
    setBooking({ patient: '', date: '', doctorId: '', weight: '', bp: '', grbs: '', pulse: '', temperature: '', consultationAmount: 500, paymentMode: 'Cash', reports: [] });
    alert("Visit scheduled.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
      <Card title="Scheduling & Triage" subtitle="Digitize reports and record vitals">
        <div className="space-y-4">
          <InputField label="Patient name" placeholder="Full name" value={booking.patient} onChange={e => setBooking({...booking, patient: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Visit date" type="datetime-local" value={booking.date} onChange={e => setBooking({...booking, date: e.target.value})} />
            <div className="space-y-2">
               <label className="text-[12px] font-bold text-slate-500 ml-2">Physician</label>
               <select value={booking.doctorId} onChange={e => setBooking({...booking, doctorId: e.target.value})} className="w-full p-4 border border-slate-200 rounded-2xl text-sm font-bold bg-white text-indigo-600 outline-none shadow-inner">
                 <option value="">Select</option>
                 {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
               </select>
            </div>
          </div>
          <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl grid grid-cols-2 gap-4 shadow-inner">
             <InputField placeholder="Wt (kg)" value={booking.weight} onChange={e => setBooking({...booking, weight: e.target.value})} />
             <InputField placeholder="BP" value={booking.bp} onChange={e => setBooking({...booking, bp: e.target.value})} />
             <InputField placeholder="GRBS" value={booking.grbs} onChange={e => setBooking({...booking, grbs: e.target.value})} />
             <InputField placeholder="Pulse" value={booking.pulse} onChange={e => setBooking({...booking, pulse: e.target.value})} />
          </div>
          <div className="relative border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-indigo-400 bg-slate-50/50 group cursor-pointer transition-all">
             <input type="file" multiple accept="image/*,application/pdf" onChange={handleReportUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
             <div className="flex flex-col items-center gap-2">
                <FilePlus className="text-slate-300 group-hover:text-indigo-600 transition-colors" size={24} />
                <p className="text-[10px] font-bold text-slate-400">Link reports ({booking.reports.length})</p>
             </div>
          </div>
          <Button onClick={bookNow} className="w-full">Confirm Slot</Button>
        </div>
      </Card>
      <Card title="Physician queue" className="lg:col-span-2 shadow-inner bg-slate-50/30">
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a.id} className="p-5 border border-slate-100 rounded-2xl flex items-center justify-between hover:border-indigo-200 transition-all bg-white shadow-sm group">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100"><Calendar size={24} /></div>
                <div><p className="text-base font-bold text-slate-900 uppercase italic tracking-tight">{a.patient}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(a.date).toLocaleTimeString()}</p></div>
              </div>
              <button onClick={() => onStartSession(a)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 shadow-md">Open assessment</button>
            </div>
          ))}
          {appointments.length === 0 && <p className="py-20 text-center text-slate-300 font-bold uppercase italic opacity-40">Queue cleared</p>}
        </div>
      </Card>
    </div>
  );
};

const DoctorDashboard = ({ doctor, appointments, consultations, onStartSession }) => {
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const myConsults = consultations.filter(c => c.doctorId === doctor.id && c.date === today);
    return {
      seen: myConsults.length,
      revenue: myConsults.reduce((acc, curr) => acc + (Number(curr.consultationAmount) || 0), 0),
      queue: appointments.filter(a => a.doctorId === doctor.id).length
    };
  }, [doctor, appointments, consultations]);

  return (
    <div className="space-y-10 animate-in fade-in">
       <div className="bg-white p-10 rounded-[3rem] border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-20 opacity-[0.02] pointer-events-none"><Stethoscope size={300} /></div>
          <div className="flex gap-8 items-center relative z-10">
             <div className="w-24 h-24 rounded-3xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-inner overflow-hidden shadow-2xl">
                {doctor.photo ? <img src={doctor.photo} className="w-full h-full object-cover" /> : <Stethoscope size={40}/>}
             </div>
             <div>
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.4em] mb-3">Specialist account</p>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none italic uppercase">Dr. {doctor.name || "Physician"}</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-4 italic">{doctor.specialty || "Specialist"} • {doctor.qualification}</p>
             </div>
          </div>
          <div className="flex gap-12 relative z-10">
             <div className="text-right border-l-2 border-slate-100 pl-10"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Patient volume</p><p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{stats.seen}</p></div>
             <div className="text-right border-l-2 border-slate-100 pl-10"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Clinic income</p><p className="text-4xl font-black text-emerald-600 tracking-tighter leading-none">₹{stats.revenue.toLocaleString()}</p></div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <Card title="Live handovers" subtitle="Patients waiting for clinical assessment">
             <div className="space-y-4">
                {appointments.filter(a => a.doctorId === doctor.id).map(a => (
                  <div key={a.id} className="p-6 border border-slate-100 rounded-[2.5rem] flex items-center justify-between bg-slate-50/50 hover:border-indigo-400 transition-all group hover:bg-white shadow-sm active:scale-95">
                     <div>
                        <p className="font-bold text-slate-900 text-lg uppercase italic tracking-tight mb-1">{a.patient}</p>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2"><Clock size={12}/> Handover logged {new Date(a.date).toLocaleTimeString()}</p>
                     </div>
                     <button onClick={() => onStartSession(a)} className="px-10 py-4 bg-indigo-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all">Process case</button>
                  </div>
                ))}
             </div>
          </Card>
          <Card title="Activity log" subtitle="Cases finalized today">
             <div className="space-y-4">
                {consultations.filter(c => c.doctorId === doctor.id && c.date === new Date().toISOString().split('T')[0]).slice(0, 8).map(c => (
                  <div key={c.id} className="flex items-center gap-4 p-5 border border-slate-50 rounded-[2rem] hover:bg-slate-50 transition-all border-l-[6px] border-l-emerald-500">
                     <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner"><CheckCircle2 size={20} /></div>
                     <div><p className="text-sm font-bold text-slate-800 uppercase tracking-tight mb-1 italic">{c.patientName}</p><p className="text-[10px] text-slate-400 font-bold uppercase">{c.provisionalDiagnosis || "General"}</p></div>
                  </div>
                ))}
             </div>
          </Card>
       </div>
    </div>
  );
};

const PhysicianPortal = ({ formData, handleInput, consultations, doctors, consultationId, finalizeCase, setViewingOldRecord, activeClinic }) => {
  const currentDoctor = doctors.find(d => d.id === formData.doctorId);
  const history = useMemo(() => consultations.filter(c => c.patientName === formData.patientName && c.id !== consultationId).sort((a,b) => b.date.localeCompare(a.date)), [consultations, formData.patientName, consultationId]);

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in pb-40">
       <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative border-b-8 border-indigo-600 overflow-hidden">
          <div className="absolute top-0 right-0 p-20 opacity-[0.03] -mr-20"><Stethoscope size={400} /></div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-12 relative z-10">
             <div className="flex gap-8 items-center">
                <div className="w-24 h-24 rounded-[2rem] bg-white/10 flex items-center justify-center border-2 border-white/20 overflow-hidden shadow-2xl">
                   {activeClinic?.logo ? <img src={activeClinic.logo} className="w-full h-full object-cover" /> : <Building2 size={48} className="opacity-20" />}
                </div>
                <div>
                   <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">{activeClinic?.name || "Patnam Doctor"}</h1>
                   <p className="text-[12px] font-bold text-indigo-400 tracking-[0.5em] uppercase mt-4">{activeClinic?.tagline || "Clinic Group"}</p>
                </div>
             </div>
             <a href={`https://meet.google.com/new`} target="_blank" className="flex items-center gap-4 py-5 px-14 bg-indigo-500 hover:bg-indigo-400 text-white rounded-[1.5rem] font-black transition-all shadow-2xl text-[14px] uppercase tracking-widest active:scale-95">
                <Video size={24} /> Start video call
             </a>
          </div>
          <div className="mt-12 pt-10 border-t border-white/10 grid grid-cols-2 md:grid-cols-6 gap-10">
             <div className="col-span-2"><p className="text-[11px] font-bold text-indigo-400 uppercase mb-3">Patient handover</p><p className="text-3xl font-black tracking-tight text-white uppercase italic">{formData.patientName || "Await patient"}</p><p className="text-sm text-slate-400 font-bold mt-2 uppercase tracking-widest">{formData.age}y • {formData.gender} • ID: {formData.aadharNo || '--'}</p></div>
             <div className="text-center bg-white/5 p-5 rounded-[2rem] border border-white/5 shadow-inner"><p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Weight</p><p className="text-xl font-black text-indigo-400">{formData.weight || '--'} kg</p></div>
             <div className="text-center bg-white/5 p-5 rounded-[2rem] border border-white/5 shadow-inner"><p className="text-[10px] font-bold text-slate-500 uppercase mb-2">BP</p><p className="text-xl font-black text-teal-400">{formData.bp || '--'}</p></div>
             <div className="text-center bg-white/5 p-5 rounded-[2rem] border border-white/5 shadow-inner"><p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Pulse</p><p className="text-xl font-black text-amber-400">{formData.pulse || '--'}</p></div>
             <div className="text-center bg-white/5 p-5 rounded-[2rem] border border-white/5 shadow-inner"><p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Temp</p><p className="text-xl font-black text-rose-400">{formData.temperature || '--'} °F</p></div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1 space-y-8">
             <Card title="Handover media" subtitle="Digital uploads from triage desk"><ReportGallery reports={formData.reports} /></Card>
             <Card title="History archive" subtitle="Previous visit summary">
                <div className="space-y-4">
                   {history.map(rec => (
                      <button key={rec.id} onClick={() => setViewingOldRecord(rec)} className="w-full p-6 border border-slate-100 rounded-[2rem] text-left bg-slate-50/50 hover:border-indigo-300 transition-all group shadow-sm active:scale-95">
                         <div className="flex justify-between items-start mb-2"><p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{rec.date}</p><ExternalLink size={14} className="text-slate-300 group-hover:text-indigo-600" /></div>
                         <p className="text-sm font-bold text-slate-800 tracking-tight truncate uppercase italic">{rec.provisionalDiagnosis || "Assessment"}</p>
                      </button>
                   ))}
                </div>
             </Card>
          </div>
          <div className="lg:col-span-3">
             <Card title="Standard clinical assessment" subtitle="Standard physician assessment entry">
                <div className="space-y-12">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-3"><label className="text-[11px] font-bold text-slate-400 ml-3 uppercase tracking-widest">Chief complaints</label><textarea name="chiefComplaints" rows="5" value={formData.chiefComplaints} onChange={handleInput} className="w-full p-8 bg-slate-50 border-0 rounded-[2.5rem] outline-none text-[15px] leading-relaxed italic text-indigo-900 shadow-inner" placeholder="..." /></div>
                      <div className="space-y-3"><label className="text-[11px] font-bold text-slate-400 ml-3 uppercase tracking-widest">Medical history</label><textarea name="history" rows="5" value={formData.history} onChange={handleInput} className="w-full p-8 bg-slate-50 border-0 rounded-[2.5rem] outline-none text-[15px] leading-relaxed shadow-inner" placeholder="..." /></div>
                   </div>
                   <div className="space-y-8">
                      <SectionHeader icon={ShieldCheck} title="Observations & assessment" color="text-indigo-600" />
                      <textarea name="examination" rows="3" value={formData.examination} onChange={handleInput} className="w-full p-8 border border-slate-100 rounded-[2rem] outline-none font-bold text-sm bg-slate-50/20 leading-relaxed shadow-sm" placeholder="Examination findings..." />
                      <div className="space-y-3"><label className="text-[11px] font-bold text-indigo-600 ml-3 uppercase tracking-widest">Provisional diagnosis</label><input type="text" name="provisionalDiagnosis" value={formData.provisionalDiagnosis} onChange={handleInput} className="w-full p-8 border-2 border-indigo-50 rounded-[2.5rem] outline-none font-black text-indigo-700 text-2xl shadow-lg uppercase" placeholder="..." /></div>
                   </div>
                   <div className="bg-slate-900 rounded-[4rem] p-16 text-white shadow-2xl relative border-t-[12px] border-indigo-600 overflow-hidden">
                      <div className="flex items-center gap-6 mb-12"><div className="p-5 bg-white/10 rounded-2xl border border-white/20 shadow-inner"><Pill size={36} className="text-indigo-400" /></div><div><h4 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Medications (Rx)</h4><p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.4em] mt-4 italic">Pharmaceutical schedule</p></div></div>
                      <textarea name="medications" rows="12" value={formData.medications} onChange={handleInput} className="w-full p-12 bg-black/30 border border-white/5 rounded-[3rem] outline-none font-mono text-xl leading-[2.6] text-indigo-100 shadow-inner" placeholder="1. Medicine — Dose — Duration..." />
                   </div>
                   <div className="space-y-4"><label className="text-[11px] font-bold text-slate-400 ml-3 uppercase tracking-widest">Physician advice</label><textarea name="advice" rows="4" value={formData.advice} onChange={handleInput} className="w-full p-10 border border-slate-100 rounded-[2.5rem] outline-none text-sm font-bold leading-relaxed bg-slate-50/50 shadow-sm" /></div>
                   <div className="pt-16 border-t border-slate-100 flex flex-col md:flex-row gap-8">
                      <Button onClick={finalizeCase} className="flex-1 py-10 text-[15px] font-black uppercase tracking-[0.5em] shadow-2xl active:scale-95"><ShieldCheck size={32} /> Finalize and commit case</Button>
                      <Button onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', consultationId), formData); alert("Case draft synced."); }} variant="secondary" className="px-20 text-[13px] font-bold">Save draft</Button>
                   </div>
                </div>
             </Card>
          </div>
       </div>
    </div>
  );
};

const SettingsModule = ({ role, clinics, currentClinicId, onClinicAdd }) => {
  const [newClinic, setNewClinic] = useState({ name: '', tagline: '', logo: '', address: '', phone: '', email: '' });
  if (role !== 'super_admin') return <div className="py-40 text-center text-slate-200 font-black uppercase tracking-[0.5em]"><Lock className="mx-auto mb-6 opacity-10" size={100} /> Super admin governance required</div>;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in">
      <Card title="Add clinic branch" className="lg:col-span-1 h-fit">
         <div className="space-y-6">
            <InputField label="Clinic name" value={newClinic.name} onChange={e => setNewClinic({...newClinic, name: e.target.value})} />
            <InputField label="Tagline" value={newClinic.tagline} onChange={e => setNewClinic({...newClinic, tagline: e.target.value})} />
            <Button onClick={() => onClinicAdd(newClinic)} className="w-full">Create branch</Button>
         </div>
      </Card>
      <div className="lg:col-span-2 space-y-6">
         {clinics.map(clinic => (
           <div key={clinic.id} className={`p-8 bg-white border rounded-[2.5rem] flex items-center justify-between transition-all ${currentClinicId === clinic.id ? 'border-indigo-500 shadow-2xl' : 'border-slate-200'}`}>
              <div className="flex gap-8">
                 <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center border shadow-inner"><Building size={40} className="text-slate-300" /></div>
                 <div><p className="text-2xl font-bold text-slate-900 uppercase italic tracking-tighter">{clinic.name}</p><p className="text-[11px] text-indigo-600 font-bold uppercase tracking-widest mt-2">{clinic.tagline}</p></div>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

// --- Main App Controller ---

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('receptionist');
  const [consultations, setConsultations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [currentClinicId, setCurrentClinicId] = useState(null);
  const [consultationId, setConsultationId] = useState(null);
  const [viewingOldRecord, setViewingOldRecord] = useState(null);
  const [printView, setPrintView] = useState(null);

  const initialFormState = {
    date: new Date().toISOString().split('T')[0],
    patientName: '', mobileNo: '', email: '', aadharNo: '', abhaId: '', age: '', gender: 'Male',
    bloodGroup: '', address: '', emergencyContactName: '', emergencyContactPhone: '', allergies: '',
    doctorId: '', weight: '', bp: '', grbs: '', pulse: '', temperature: '', history: '', examination: '', 
    chiefComplaints: '', provisionalDiagnosis: '', medications: '', advice: '', reports: [], feePaid: false, 
    consultationAmount: 500, medicineAmount: 0, diagnosticsAmount: 0, referralRevenue: 0, paymentMode: 'Cash', status: 'idle'
  };

  const [formData, setFormData] = useState(initialFormState);

  // Memos
  const activeClinic = useMemo(() => clinics.find(c => c.id === currentClinicId), [clinics, currentClinicId]);
  const financeMetrics = useMemo(() => {
    const sourceData = role === 'super_admin' ? consultations : consultations.filter(c => c.clinicId === currentClinicId);
    return sourceData.reduce((acc, c) => {
      const bill = (Number(c.consultationAmount) || 0) + (Number(c.medicineAmount) || 0) + (Number(c.diagnosticsAmount) || 0);
      acc.grossRevenue += bill;
      if (c.feePaid) acc.paidRevenue += bill; else acc.pendingRevenue += bill;
      return acc;
    }, { grossRevenue: 0, paidRevenue: 0, pendingRevenue: 0 });
  }, [consultations, role, currentClinicId]);

  // Effects
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (u) => { 
      setUser(u); 
      if (!u) {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) { await signInWithCustomToken(auth, __initial_auth_token); } 
        else { await signInAnonymously(auth); }
      }
      setLoading(false);
      const params = new URLSearchParams(window.location.search);
      if (params.get('consultationId')) { setConsultationId(params.get('consultationId')); setRole('doctor'); setActiveTab('physician'); }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'consultations'), (snap) => setConsultations(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
    onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'clinics'), (snap) => {
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setClinics(list); if (list.length > 0 && !currentClinicId) setCurrentClinicId(list[0].id);
    });
    onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), (snap) => setDoctors(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
    onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'appointments'), (snap) => setAppointments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
  }, [user]);

  useEffect(() => {
    if (consultationId && consultations.length > 0) {
      const active = consultations.find(c => c.id === consultationId);
      if (active) setFormData(active);
    }
  }, [consultationId, consultations]);

  const handleInput = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans text-slate-800 selection:bg-indigo-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        .animate-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @media print {
           body * { visibility: hidden; }
           #printable-area, #printable-area * { visibility: visible; }
           #printable-area { position: absolute; left: 0; top: 0; width: 100%; border: 0 !important; box-shadow: none !important; }
        }
      `}</style>

      {/* Detail Overlay */}
      {viewingOldRecord && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-8">
           <div className="bg-white rounded-[4rem] w-full max-w-6xl max-h-[94vh] overflow-y-auto relative shadow-2xl p-20 animate-in zoom-in-95">
              <button onClick={() => setViewingOldRecord(null)} className="fixed top-12 right-12 p-6 bg-slate-900 text-white rounded-3xl hover:scale-110 shadow-2xl z-[130] transition-all"><X size={32} /></button>
              <div className="flex justify-between items-start mb-16 border-b-4 border-slate-900 pb-12">
                 <div className="flex gap-8 items-center">
                    <div className="w-20 h-20 rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-xl"><Building size={32} /></div>
                    <div><h1 className="text-5xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">{activeClinic?.name}</h1><p className="text-[11px] font-bold text-slate-400 tracking-[0.5em] uppercase mt-6">Visit archive record</p></div>
                 </div>
                 <div className="text-right"><p className="text-2xl font-bold text-slate-900 italic">Dr. {doctors.find(d => d.id === viewingOldRecord.doctorId)?.name || 'Consultant'}</p><p className="text-[11px] font-bold text-indigo-600 uppercase mt-2">Consultation date: {viewingOldRecord.date}</p></div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
                 <div className="lg:col-span-3 space-y-12">
                    <section><SectionHeader icon={FileText} title="Presenting complaints" color="text-slate-800" /><p className="p-10 bg-slate-50 rounded-[3rem] italic text-lg leading-relaxed text-indigo-900 shadow-inner border border-slate-100">{viewingOldRecord.chiefComplaints || '---'}</p></section>
                    <section><SectionHeader icon={ShieldCheck} title="Diagnosis" /><p className="text-3xl font-black text-slate-900 uppercase tracking-tight italic">{viewingOldRecord.provisionalDiagnosis || '---'}</p></section>
                    <section className="bg-slate-900 text-white p-16 rounded-[3.5rem] shadow-2xl relative border-t-8 border-indigo-600"><SectionHeader icon={Pill} title="Archived Prescription" color="text-indigo-400" /><pre className="font-mono text-xl leading-loose whitespace-pre-wrap mt-8 text-indigo-50 font-bold">{viewingOldRecord.medications || "No Rx recorded."}</pre></section>
                 </div>
                 <div className="lg:col-span-1 space-y-12">
                    <section><SectionHeader icon={Microscope} title="Clinical media" /><div className="mt-4"><ReportGallery reports={viewingOldRecord.reports} /></div></section>
                    <section><SectionHeader icon={Activity} title="Recorded vitals" /><div className="space-y-4 p-8 bg-indigo-50/50 rounded-[2.5rem] font-bold text-xs uppercase tracking-widest shadow-inner"><p className="flex justify-between border-b border-indigo-100 pb-3">Weight <span className="text-slate-900">{viewingOldRecord.weight} kg</span></p><p className="flex justify-between border-b border-indigo-100 pb-3">BP <span className="text-slate-900">{viewingOldRecord.bp}</span></p><p className="flex justify-between border-b border-indigo-100 pb-3">Pulse <span className="text-slate-900">{viewingOldRecord.pulse}</span></p><p className="flex justify-between">Temp <span className="text-slate-900">{viewingOldRecord.temperature} °F</span></p></div></section>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Print View Overlay */}
      {printView && (
        <div className="fixed inset-0 z-[150] bg-slate-900/95 backdrop-blur-xl flex items-center justify-center p-8">
           <div className="absolute top-10 right-10 flex gap-6">
              <Button variant="primary" onClick={() => window.print()} className="px-16 py-6 text-sm"><Printer size={24}/> Print clinical record</Button>
              <Button variant="secondary" onClick={() => setPrintView(null)} className="p-6 rounded-full"><X size={32}/></Button>
           </div>
           <div className="bg-white shadow-2xl overflow-y-auto max-h-full rounded-sm scale-95 origin-center">
              <PrintablePrescription data={printView} clinic={clinics.find(c => c.id === printView.clinicId)} doctor={doctors.find(d => d.id === printView.doctorId)} />
           </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      {role !== 'doctor' && (
        <aside className="w-72 bg-slate-900 text-white sticky top-0 h-screen flex flex-col z-50 shadow-2xl">
          <div className="p-12 border-b border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl font-black italic shadow-indigo-900/40 text-xl leading-none">CH</div>
            <div><h1 className="text-2xl font-black tracking-tighter text-white leading-none italic uppercase">Clinic hub</h1><p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">Specialist OS</p></div>
          </div>
          <nav className="flex-1 p-8 space-y-2 overflow-y-auto">
            {[
              { id: 'dashboard', label: 'Main dashboard', icon: LayoutDashboard },
              { id: 'intake', label: 'Patient admission', icon: UserPlus },
              { id: 'patient_register', label: 'Patient master', icon: ListFilter },
              { id: 'appointments', label: 'Scheduling & triage', icon: CalendarDays },
              { id: 'physician', label: 'Clinical portal', icon: Activity },
              { id: 'consultation_register', label: 'Case history archive', icon: FileSearch },
              { id: 'staff', label: 'Specialist registry', icon: Users },
              { id: 'billing', label: 'Financial ledger', icon: Receipt },
              { id: 'settings', label: 'Hub settings', icon: Settings },
            ].map(item => (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-6 py-5 rounded-[1.8rem] text-[14px] font-bold transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-900/40' : 'text-slate-500 hover:text-white hover:bg-slate-800'}`}>
                <item.icon size={20} /> {item.label}
              </button>
            ))}
          </nav>
        </aside>
      )}

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-white/30">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-12 py-6 flex flex-col md:flex-row justify-between items-center sticky top-0 z-40 gap-6">
          <div className="flex items-center gap-10">
             <div className="flex gap-2 p-1.5 bg-slate-100 rounded-[2rem] border border-slate-200">
                <button onClick={() => { setRole('receptionist'); setActiveTab('dashboard'); }} className={`px-8 py-3 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${role === 'receptionist' && activeTab !== 'physician' ? 'bg-white text-indigo-600 shadow-md border-slate-100' : 'text-slate-500'}`}>Receptionist</button>
                <button onClick={() => { setRole('super_admin'); setActiveTab('dashboard'); }} className={`px-8 py-3 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${role === 'super_admin' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}>Super admin</button>
                <button onClick={() => { setRole('doctor'); setActiveTab('doctor_dash'); }} className={`px-8 py-3 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${role === 'doctor' && activeTab !== 'physician' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}>Doctor page</button>
             </div>
             {role !== 'doctor' && (
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-[2rem] flex items-center gap-4 shadow-sm">
                   <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white overflow-hidden shadow-lg border-2 border-indigo-400">
                      {activeClinic?.logo ? <img src={activeClinic.logo} className="w-full h-full object-cover" /> : <Building size={24} />}
                   </div>
                   <div className="flex flex-col">
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none mb-1">Active branch</p>
                     <select value={currentClinicId || ''} onChange={(e) => setCurrentClinicId(e.target.value)} className="bg-transparent text-sm font-black text-slate-800 focus:outline-none cursor-pointer pr-10 uppercase italic">
                        {clinics.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                   </div>
                </div>
             )}
          </div>
          <button onClick={() => window.location.reload()} className="p-4 text-slate-300 hover:text-indigo-600 transition-all bg-slate-50 rounded-2xl border border-slate-100 shadow-inner"><RefreshCw size={24} /></button>
        </header>

        <div className="p-12 space-y-12">
           {activeTab === 'doctor_dash' && role === 'doctor' && (
              <DoctorDashboard 
                 doctor={doctors[0] || { name: 'Sarah Jenkins', specialty: 'Specialist' }} 
                 appointments={appointments} consultations={consultations} 
                 onStartSession={async (a) => { setFormData({...initialFormState, ...a, status: 'pending', id: a.linkId}); setConsultationId(a.linkId); setActiveTab('physician'); }} 
              />
           )}

           {activeTab === 'physician' && consultationId && (
              <PhysicianPortal 
                 formData={formData} handleInput={handleInput} consultations={consultations} activeClinic={activeClinic}
                 doctors={doctors} consultationId={consultationId} setViewingOldRecord={setViewingOldRecord}
                 finalizeCase={async () => {
                    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', consultationId), { ...formData, status: 'completed' });
                    setPrintView({...formData, clinicId: currentClinicId});
                    alert("Assessment record finalized and archive synchronized."); 
                    setActiveTab('consultation_register'); setConsultationId(null);
                 }}
              />
           )}

           {activeTab === 'dashboard' && role !== 'doctor' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 animate-in fade-in">
                {[
                  { label: 'Visits today', val: consultations.filter(c => (role === 'super_admin' || c.clinicId === currentClinicId) && c.date === new Date().toISOString().split('T')[0]).length, icon: UserCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Settled revenue', val: `₹${financeMetrics.paidRevenue.toLocaleString()}`, icon: Wallet, color: 'text-teal-600', bg: 'bg-teal-50' },
                  { label: 'Credit pending', val: `₹${financeMetrics.pendingRevenue.toLocaleString()}`, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
                  { label: 'Estimated total', val: `₹${(financeMetrics.paidRevenue + financeMetrics.pendingRevenue).toLocaleString()}`, icon: TrendingUp, color: 'text-sky-600', bg: 'bg-sky-50' }
                ].map(stat => (
                  <Card key={stat.label} className="group hover:border-indigo-100 transition-all shadow-md active:scale-95">
                    <div className="flex items-center justify-between p-2">
                      <div><p className="text-[12px] font-bold text-slate-400 mb-2 uppercase tracking-widest leading-none">{stat.label}</p><h4 className={`text-3xl font-black ${stat.color} tracking-tighter italic`}>{stat.val}</h4></div>
                      <div className={`p-5 rounded-[1.8rem] ${stat.bg} ${stat.color} shadow-inner group-hover:rotate-12 transition-transform`}><stat.icon size={32} /></div>
                    </div>
                  </Card>
                ))}
             </div>
           )}

           {activeTab === 'intake' && (
            <div className="max-w-5xl mx-auto animate-in fade-in">
               <Card title="Patient identity registration" subtitle={`Branch: ${activeClinic?.name}`}>
                  <div className="space-y-16">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        <InputField label="Patient full name" name="patientName" value={formData.patientName} onChange={handleInput} placeholder="Legal name" />
                        <InputField label="Aadhar ID" name="aadharNo" value={formData.aadharNo} onChange={handleInput} placeholder="12-digit number" />
                        <InputField label="Abhaar ID" name="abhaId" value={formData.abhaId} onChange={handleInput} placeholder="14-digit clinic ID" />
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                        <InputField label="Age" type="number" name="age" value={formData.age} onChange={handleInput} />
                        <div className="space-y-2">
                           <label className="text-[12px] font-bold text-slate-500 ml-2 uppercase tracking-widest">Gender</label>
                           <select name="gender" value={formData.gender} onChange={handleInput} className="w-full p-4 border border-slate-200 rounded-2xl bg-white text-sm font-bold shadow-inner outline-none"><option>Male</option><option>Female</option><option>Other</option></select>
                        </div>
                        <InputField label="Phone number" type="tel" name="mobileNo" value={formData.mobileNo} onChange={handleInput} />
                        <InputField label="Known allergies" name="allergies" value={formData.allergies} onChange={handleInput} placeholder="e.g. Penicillin" />
                     </div>
                     <InputField label="Residential address" name="address" value={formData.address} onChange={handleInput} placeholder="Full home address..." />
                     <Button onClick={async () => { if (!formData.patientName) return alert("Patient name required."); await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', `REC-${Date.now()}`), { ...formData, id: `REC-${Date.now()}`, status: 'idle', clinicId: currentClinicId }); alert("Identity record created."); setFormData(initialFormState); }} className="w-full py-8 font-black uppercase tracking-[0.5em] shadow-2xl">Register into clinical archive</Button>
                  </div>
               </Card>
            </div>
           )}

           {activeTab === 'patient_register' && <PatientRegister consultations={consultations.filter(c => role === 'super_admin' ? true : c.clinicId === currentClinicId)} role={role} />}
           {activeTab === 'appointments' && <AppointmentModule appointments={appointments.filter(a => a.clinicId === currentClinicId)} doctors={doctors} onStartSession={async (a) => { setFormData({...initialFormState, ...a, status: 'pending', id: a.linkId}); setConsultationId(a.linkId); setActiveTab('physician'); }} currentClinicId={currentClinicId} />}
           {activeTab === 'consultation_register' && <ConsultationRegister role={role} consultations={consultations} doctors={doctors} currentClinicId={currentClinicId} setPrintView={setPrintView} onUpdateBilling={async (updated) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', updated.id), updated)} onEdit={(c) => { setFormData(c); setConsultationId(c.id); setActiveTab('physician'); }} />}
           {activeTab === 'staff' && <StaffModule doctors={doctors.filter(d => role === 'super_admin' ? true : d.clinicId === currentClinicId)} role={role} currentClinicId={currentClinicId} />}
           {activeTab === 'settings' && <SettingsModule role={role} clinics={clinics} currentClinicId={currentClinicId} onClinicAdd={async (c) => await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'clinics'), c)} />}
           
           {activeTab === 'billing' && (
              <div className="space-y-12 animate-in fade-in">
                 <Card title="Commercial financial ledger" subtitle={`Ledger settlements for branch: ${activeClinic?.name}`}>
                   <div className="overflow-x-auto">
                     <table className="w-full text-left text-xs min-w-[800px]">
                        <thead><tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-[0.2em]"><th className="py-6 px-6 text-[10px]">Visit date</th><th className="py-6 px-6 text-[10px]">Patient name</th><th className="py-6 px-6 text-[10px]">Bill total</th><th className="py-6 px-6 text-right text-[10px]">Ledger status</th></tr></thead>
                        <tbody className="divide-y divide-slate-50">{consultations.filter(c => role === 'super_admin' ? true : c.clinicId === currentClinicId).map(c => {
                          const total = (Number(c.consultationAmount) || 0) + (Number(c.medicineAmount) || 0) + (Number(c.diagnosticsAmount) || 0);
                          return (
                            <tr key={c.id} className="hover:bg-slate-50/50 transition-all">
                               <td className="py-6 px-6 text-slate-500 font-bold uppercase">{c.date}</td>
                               <td className="py-6 px-6 font-black text-slate-900 uppercase italic tracking-tighter">{c.patientName}</td>
                               <td className="py-6 px-6 font-black text-indigo-700 text-base">₹{total.toLocaleString()}</td>
                               <td className="py-6 px-6 text-right">
                                  <button onClick={async () => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', c.id), { feePaid: !c.feePaid })} className={`px-10 py-4 rounded-[1.5rem] font-black text-[11px] border tracking-[0.3em] uppercase transition-all ${c.feePaid ? 'bg-teal-50 text-teal-600 border-teal-100 shadow-inner' : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-600 hover:text-white shadow-xl'}`}>{c.feePaid ? 'Settled' : 'Mark paid'}</button>
                               </td>
                            </tr>
                          );
                        })}</tbody>
                     </table>
                   </div>
                 </Card>
              </div>
           )}
        </div>
      </main>
    </div>
  );
};

export default App;
