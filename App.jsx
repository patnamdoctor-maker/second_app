import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, onSnapshot, doc, updateDoc, 
  serverTimestamp, deleteDoc, getDocs, query, setDoc, getDoc 
} from 'firebase/firestore';
import { 
  Activity, User, Stethoscope, Calendar, FileText, 
  Video, DollarSign, Printer, CheckCircle, 
  ChevronRight, ChevronDown, LogOut, Plus, Upload, Pill, Pencil, X, 
  Trash2, Settings, Search, Clock, CreditCard, History, Save, Briefcase, 
  Mail, LayoutDashboard, Phone, AlertCircle, FilePlus, Eye, Hash, Image as ImageIcon,
  Receipt, Beaker, ShoppingBag
} from 'lucide-react';

/* --- FIREBASE CONFIGURATION --- */
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "AIzaSyCttsHAE-UPhhBbSwafpt-kxa_priQZkyI",
      authDomain: "patnam-clinic-hub.firebaseapp.com",
      projectId: "patnam-clinic-hub",
      storageBucket: "patnam-clinic-hub.firebasestorage.app",
      messagingSenderId: "819118122911",
      appId: "1:819118122911:web:e3b9f8ebad901db1bbbfaa",
      measurementId: "G-DYHEGBH36V"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'patnam-clinic-default';

/* --- CONSTANTS --- */
const DEFAULT_LOGO = "https://cdn-icons-png.flaticon.com/512/3063/3063822.png";
const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Default config (fallback)
const DEFAULT_CLINIC_DETAILS = {
  name: "PATNAM DOCTOR SUPERSPECIALITY CLINIC",
  location: "Medicity, Hyderabad",
  address: "123 Healthcare Blvd, Medicity, Hyderabad, Telangana 500081",
  phone: "+91 40 1234 5678",
  altPhone: "+91 98765 43210",
  email: "info@patnamclinic.com",
};

// --- UTILS ---
const convertFileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
};

const formatDate = (seconds) => {
    if (!seconds) return 'N/A';
    return new Date(seconds * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const generateUHID = () => {
    return `PID-${Math.floor(Date.now() % 1000000).toString().padStart(6, '0')}`;
};

// --- COMPONENTS ---

// 1. Availability Editor
const AvailabilityEditor = ({ availability = {}, onChange }) => {
    const addSlot = (day) => {
        const currentSlots = availability[day] || [];
        onChange({ ...availability, [day]: [...currentSlots, { start: "09:00", end: "13:00" }] });
    };
    const removeSlot = (day, index) => {
        const currentSlots = availability[day] || [];
        onChange({ ...availability, [day]: currentSlots.filter((_, i) => i !== index) });
    };
    const updateSlot = (day, index, field, value) => {
        const currentSlots = availability[day] || [];
        onChange({ ...availability, [day]: currentSlots.map((slot, i) => i === index ? { ...slot, [field]: value } : slot) });
    };

    return (
        <div className="space-y-4 border p-4 rounded-xl bg-slate-50/50 backdrop-blur-sm shadow-inner">
            <h4 className="font-bold text-sm text-slate-700 mb-2 flex items-center gap-2 uppercase tracking-wider"><Clock size={16}/> Weekly Schedule</h4>
            {DAYS_OF_WEEK.map(day => {
                const slots = availability[day] || [];
                return (
                    <div key={day} className="flex flex-col sm:flex-row sm:items-start gap-4 text-sm border-b border-slate-200 pb-2 last:border-0">
                        <div className="w-28 pt-2 font-semibold text-slate-800">{day}</div>
                        <div className="flex-1 space-y-2">
                            {slots.map((slot, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <input type="time" value={slot.start} onChange={(e) => updateSlot(day, idx, 'start', e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white focus:ring-2 ring-blue-500 outline-none" />
                                    <span className="text-slate-400 text-xs">to</span>
                                    <input type="time" value={slot.end} onChange={(e) => updateSlot(day, idx, 'end', e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white focus:ring-2 ring-blue-500 outline-none" />
                                    <button type="button" onClick={() => removeSlot(day, idx)} className="text-red-500 hover:text-red-700 p-1"><X size={14}/></button>
                                </div>
                            ))}
                            {slots.length === 0 && <span className="text-xs text-slate-400 italic pt-2 block">Unavailable</span>}
                            <button type="button" onClick={() => addSlot(day)} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 mt-1"><Plus size={12}/> Add Slot</button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// 2. Header
const Header = ({ userRole, userName, onLogout, logo, clinicSettings }) => (
  <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white p-4 shadow-lg shadow-blue-900/20 flex justify-between items-center print:hidden sticky top-0 z-50">
    <div className="flex items-center space-x-4">
      <div className="bg-white p-1.5 rounded-lg shadow-inner w-12 h-12 flex items-center justify-center">
        <img src={logo || DEFAULT_LOGO} alt="App Logo" className="w-full h-full object-contain" />
      </div>
      <div>
        <h1 className="font-bold text-lg md:text-xl tracking-widest uppercase font-sans text-transparent bg-clip-text bg-gradient-to-r from-blue-100 to-white">
           {clinicSettings?.name || DEFAULT_CLINIC_DETAILS.name}
        </h1>
        <p className="text-[10px] text-blue-200 tracking-wider uppercase">
           {clinicSettings?.location || DEFAULT_CLINIC_DETAILS.location} | Premium Teleconsultation Suite
        </p>
      </div>
    </div>
    <div className="flex items-center space-x-4">
      {userName && <span className="hidden md:inline text-xs font-medium text-blue-200 bg-white/5 px-3 py-1 rounded-full border border-white/10">Welcome, {userName}</span>}
      <span className="bg-blue-600/80 backdrop-blur-sm px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest border border-blue-400/30 shadow-lg">
        {userRole === 'admin' ? 'Master Admin' : userRole === 'reception' ? 'Reception Desk' : 'Doctor Panel'}
      </span>
      <button onClick={onLogout} className="text-blue-200 hover:text-white flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition border border-white/5"><LogOut size={14} /> Logout</button>
    </div>
  </div>
);

// 3. Billing Modal (UPDATED with Rx and Dx fields)
const BillingModal = ({ consultation, onClose, onSave }) => {
    // Initial state: Use existing bill items OR create a default "Consultation Fee" item from the initial payment amount
    const [items, setItems] = useState(
        consultation.billItems && consultation.billItems.length > 0 
        ? consultation.billItems 
        : [{ id: 1, desc: 'Consultation Fee', amount: Number(consultation.paymentAmount) || 0 }]
    );
    
    // Separate state for Pharmacy and Diagnostics
    const [pharmacyAmount, setPharmacyAmount] = useState(consultation.pharmacyAmount || 0);
    const [diagnosticsAmount, setDiagnosticsAmount] = useState(consultation.diagnosticsAmount || 0);
    
    const [newItem, setNewItem] = useState({ desc: '', amount: '' });

    const itemsTotal = items.reduce((sum, item) => sum + Number(item.amount), 0);
    const grandTotal = itemsTotal + Number(pharmacyAmount) + Number(diagnosticsAmount);

    const handleAddItem = () => {
        if (!newItem.desc || !newItem.amount) return;
        setItems([...items, { id: Date.now(), desc: newItem.desc, amount: Number(newItem.amount) }]);
        setNewItem({ desc: '', amount: '' });
    };

    const handleRemoveItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleSave = () => {
        onSave(consultation.id, items, grandTotal, pharmacyAmount, diagnosticsAmount);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
                <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Receipt className="text-blue-600" size={20}/> Billing & Invoice
                        </h3>
                        <p className="text-xs text-slate-500 font-bold uppercase">{consultation.name} | {consultation.uhid || 'No UHID'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-blue-100 rounded-full text-slate-400 hover:text-slate-600 transition"><X size={20}/></button>
                </div>
                
                <div className="p-6">
                    {/* Standard Bill Items */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden mb-4">
                        <div className="max-h-48 overflow-y-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-100 text-xs text-slate-500 uppercase font-bold sticky top-0">
                                    <tr>
                                        <th className="px-4 py-3 text-left">Service / Procedure</th>
                                        <th className="px-4 py-3 text-right">Amount (₹)</th>
                                        <th className="px-2 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {items.map((item) => (
                                        <tr key={item.id} className="group hover:bg-white">
                                            <td className="px-4 py-3 font-medium text-slate-700">{item.desc}</td>
                                            <td className="px-4 py-3 text-right font-mono text-slate-600">{Number(item.amount).toLocaleString()}</td>
                                            <td className="px-2 py-3 text-right">
                                                <button onClick={() => handleRemoveItem(item.id)} className="p-1 text-slate-300 hover:text-red-500 transition"><Trash2 size={14}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                    {items.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-slate-400 italic">No services added.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="flex gap-2 mb-6">
                        <input 
                            type="text" 
                            placeholder="Add Service (e.g., Procedure, Dressing)" 
                            className="flex-1 border p-2 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500"
                            value={newItem.desc}
                            onChange={(e) => setNewItem({...newItem, desc: e.target.value})}
                        />
                        <input 
                            type="number" 
                            placeholder="Cost" 
                            className="w-24 border p-2 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500"
                            value={newItem.amount}
                            onChange={(e) => setNewItem({...newItem, amount: e.target.value})}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                        />
                        <button onClick={handleAddItem} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"><Plus size={20}/></button>
                    </div>

                    {/* Pharmacy & Diagnostics Section */}
                    <div className="grid grid-cols-2 gap-4 mb-6 border-t border-slate-100 pt-4">
                        <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                                 <ShoppingBag size={12}/> Pharmacy Paid (₹)
                             </label>
                             <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg text-sm font-mono focus:ring-2 ring-green-500 outline-none bg-green-50/30"
                                value={pharmacyAmount}
                                onChange={(e) => setPharmacyAmount(e.target.value)}
                                placeholder="0"
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                                 <Beaker size={12}/> Diagnostics Paid (₹)
                             </label>
                             <input 
                                type="number" 
                                className="w-full border p-2 rounded-lg text-sm font-mono focus:ring-2 ring-purple-500 outline-none bg-purple-50/30"
                                value={diagnosticsAmount}
                                onChange={(e) => setDiagnosticsAmount(e.target.value)}
                                placeholder="0"
                             />
                        </div>
                    </div>

                    {/* Grand Total */}
                    <div className="bg-slate-800 text-white px-4 py-3 rounded-xl flex justify-between items-center mb-6 shadow-lg">
                        <span className="font-bold uppercase text-xs tracking-wider">Grand Total Amount</span>
                        <span className="font-bold text-xl">₹{grandTotal.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-50 rounded-lg text-sm">Cancel</button>
                        <button onClick={handleSave} className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-lg shadow-green-500/30 flex items-center gap-2">
                            <Save size={16}/> Save Invoice
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// 4. Patient Profile Modal
const PatientProfile = ({ patient, history = [], onClose, onViewPrescription }) => {
    const [activeTab, setActiveTab] = useState('overview');
    
    // Aggregate reports from all consultations
    const allReports = history.reduce((acc, consult) => {
        if(consult.reports && Array.isArray(consult.reports)) {
            return [...acc, ...consult.reports.map(r => ({...r, date: consult.createdAt}))];
        }
        return acc;
    }, []);

    return (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[90vh]">
                
                {/* Sidebar / Info Panel */}
                <div className="w-full md:w-1/3 bg-slate-50 p-6 border-r border-slate-200 flex flex-col overflow-y-auto">
                    <div className="mb-6 text-center">
                        <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center text-blue-600">
                            <User size={36}/>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">{patient.name}</h2>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold mt-2">
                             <Hash size={12}/> {patient.uhid || 'NO UHID'}
                        </div>
                    </div>
                    
                    <div className="space-y-4 text-sm">
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-slate-500">Age / Sex</span>
                            <span className="font-semibold">{patient.age} / {patient.sex}</span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-slate-500">Mobile</span>
                            <span className="font-semibold">{patient.phone}</span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-slate-500">Aadhaar</span>
                            <span className="font-semibold">{patient.aadhaar || 'N/A'}</span>
                        </div>
                         <div className="flex justify-between border-b pb-2">
                            <span className="text-slate-500">Email</span>
                            <span className="font-semibold truncate max-w-[150px]">{patient.email || 'N/A'}</span>
                        </div>
                         <div className="pt-2">
                            <span className="block text-slate-500 mb-1 text-xs uppercase font-bold">Chronic Conditions / History</span>
                            <p className="bg-amber-50 text-amber-900 p-3 rounded-lg border border-amber-100 italic text-xs leading-relaxed">
                                {patient.chronicConditions || 'No recorded chronic history.'}
                            </p>
                        </div>
                    </div>
                    
                    <button onClick={onClose} className="mt-auto pt-6 w-full text-center text-slate-500 hover:text-slate-800 font-bold text-sm">Close Profile</button>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col bg-white">
                    <div className="flex border-b border-slate-100">
                        {['overview', 'timeline', 'reports'].map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`flex-1 py-4 text-sm font-bold uppercase tracking-wide transition-colors ${activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:bg-slate-50'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                        <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Visits</div>
                                        <div className="text-3xl font-bold text-slate-800">{history.length}</div>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                        <div className="text-slate-500 text-xs font-bold uppercase mb-1">Last Visit</div>
                                        <div className="text-lg font-bold text-slate-800">
                                            {history.length > 0 ? formatDate(history[0].createdAt?.seconds) : 'N/A'}
                                        </div>
                                    </div>
                                </div>

                                <h3 className="font-bold text-slate-800 flex items-center gap-2"><Activity size={18} className="text-blue-500"/> Recent Vitals</h3>
                                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                                            <tr>
                                                <th className="px-4 py-3 text-left">Date</th>
                                                <th className="px-4 py-3 text-left">BP</th>
                                                <th className="px-4 py-3 text-left">Pulse</th>
                                                <th className="px-4 py-3 text-left">Weight</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {history.slice(0, 5).map(visit => (
                                                <tr key={visit.id}>
                                                    <td className="px-4 py-3 font-medium">{formatDate(visit.createdAt?.seconds)}</td>
                                                    <td className="px-4 py-3">{visit.bp || '-'}</td>
                                                    <td className="px-4 py-3">{visit.pulse || '-'}</td>
                                                    <td className="px-4 py-3">{visit.weight || '-'}</td>
                                                </tr>
                                            ))}
                                            {history.length === 0 && <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400 italic">No vitals recorded yet.</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'timeline' && (
                            <div className="space-y-6">
                                {history.length === 0 ? <p className="text-center text-slate-400 mt-10">No consultation history found.</p> : (
                                    history.map((consult, idx) => (
                                        <div key={consult.id} className="relative pl-8 pb-6 border-l-2 border-slate-200 last:border-0">
                                            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>
                                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                                            {formatDate(consult.createdAt?.seconds)}
                                                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase border ${consult.status === 'completed' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>{consult.status}</span>
                                                        </h4>
                                                        <p className="text-sm text-blue-600 font-medium">Dr. {consult.doctorName}</p>
                                                    </div>
                                                </div>
                                                
                                                {consult.clinicalData && (
                                                    <div className="space-y-3 text-sm border-t pt-3 border-slate-100">
                                                        {consult.clinicalData.provisionalDiagnosis && (
                                                            <div>
                                                                <span className="text-xs font-bold text-slate-400 uppercase">Diagnosis</span>
                                                                <p className="text-slate-800">{consult.clinicalData.provisionalDiagnosis}</p>
                                                            </div>
                                                        )}
                                                        {consult.clinicalData.medications && (
                                                            <div>
                                                                <span className="text-xs font-bold text-slate-400 uppercase">Prescription</span>
                                                                <p className="font-mono text-xs bg-slate-50 p-2 rounded border border-slate-100 whitespace-pre-wrap">{consult.clinicalData.medications}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                
                                                {consult.status === 'completed' && onViewPrescription && (
                                                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                                                        <button 
                                                            onClick={() => onViewPrescription(consult)}
                                                            className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase hover:bg-blue-100 transition"
                                                        >
                                                            <Printer size={14}/> View Prescription
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <div>
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FileText size={18}/> Files & Reports</h3>
                                {allReports.length === 0 ? (
                                    <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                                        <FilePlus className="mx-auto text-slate-300 mb-2" size={32}/>
                                        <p className="text-slate-400">No reports uploaded for this patient.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {allReports.map((report, idx) => (
                                            <div key={idx} className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition group">
                                                <div className="bg-purple-100 p-2.5 rounded-lg text-purple-600">
                                                    {report.type?.includes('image') ? <ImageIcon size={20}/> : <FileText size={20}/>}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-sm text-slate-800 truncate">{report.name}</p>
                                                    <p className="text-xs text-slate-500">{formatDate(report.date?.seconds)}</p>
                                                </div>
                                                <a 
                                                    href={report.data} 
                                                    download={report.name} 
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                    title="Download"
                                                >
                                                    <Plus className="rotate-45" size={20}/>
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// 5. Prescription Preview
const PrescriptionPreview = ({ patient, doctor, clinicalData, onClose, onPrint, onEdit, readOnly, logo, clinicSettings }) => {
  if (!patient || !doctor || !clinicalData) return null;
  
  const details = clinicSettings || DEFAULT_CLINIC_DETAILS;

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-slate-900/80 backdrop-blur-sm z-[9999] overflow-auto flex justify-center py-8">
       <div className="bg-white max-w-[210mm] w-full min-h-[297mm] p-8 print:p-0 relative shadow-2xl print:shadow-none print:m-0 print:w-full print:absolute print:top-0 print:left-0 flex flex-col" style={{ fontFamily: '"Aptos Body", "Calibri", "Arial", sans-serif' }}>
        
        {/* Controls */}
        <div className="print:hidden flex justify-between mb-8 border-b pb-4 sticky top-0 bg-white z-10 font-sans">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><FileText className="text-blue-600"/> Prescription Preview</h2>
            <div className="flex gap-3">
               {!readOnly && onEdit && <button onClick={onEdit} className="px-4 py-2 text-sm bg-slate-100 rounded-lg hover:bg-slate-200 font-medium text-slate-700">Edit</button>}
               <button onClick={onClose} className="px-4 py-2 text-sm bg-slate-100 rounded-lg hover:bg-slate-200 font-medium text-slate-700">Close</button>
               <button onClick={onPrint} className="px-6 py-2 text-sm bg-blue-700 text-white rounded-lg font-bold hover:bg-blue-800 flex items-center gap-2 shadow-lg shadow-blue-500/30"><Printer size={16}/> Print</button>
            </div>
        </div>

        <table className="w-full text-black text-sm leading-snug">
           <thead>
               <tr>
                   <td>
                       <div className="flex flex-col justify-center items-center border-b-2 border-black mb-4 pb-2">
                            <img src={logo || DEFAULT_LOGO} alt="Header" className="h-20 w-auto object-contain mb-2" />
                            <h2 className="font-bold text-lg uppercase tracking-wide">{details.name}</h2>
                            <p className="text-sm">{details.location}</p>
                       </div>
                   </td>
               </tr>
           </thead>

           <tfoot>
               <tr>
                   <td>
                       <div className="h-auto pt-4 border-t-2 border-black text-xs text-center text-gray-600 mt-auto">
                           <p className="mb-1">{details.address} | Ph: {details.phone} {details.altPhone && `, ${details.altPhone}`}</p>
                           <p className="italic">Remark: This is an electronically generated prescription.</p>
                       </div>
                   </td>
               </tr>
           </tfoot>

           <tbody>
               <tr>
                   <td className="align-top">
                       <div className="px-2">
                           <div className="flex justify-between items-start mb-4 text-sm">
                                <div className="w-1/3 pt-2">
                                   <p><span className="font-bold">Date:</span> {patient.createdAt ? new Date(patient.createdAt.seconds * 1000).toLocaleDateString() : new Date().toLocaleDateString()}</p>
                                   {patient.uhid && <p><span className="font-bold">UHID:</span> {patient.uhid}</p>}
                                </div>
                                <div className="w-2/3 text-right">
                                    <p className="font-bold text-lg uppercase">{doctor.name}</p>
                                    {doctor.designation && <p className="font-bold text-sm uppercase">{doctor.designation}</p>}
                                    <p className="text-sm">{doctor.qualification}</p>
                                    <p className="text-sm">{doctor.registration}</p>
                                </div>
                           </div>

                           <div className="flex justify-between mb-2 text-sm font-medium">
                                <div className="flex-1"><span className="font-bold">Name:</span> {patient.name}</div>
                                <div className="flex-1 text-center"><span className="font-bold">Age/Sex:</span> {patient.age} / {patient.sex}</div>
                                <div className="flex-1 text-right"><span className="font-bold">Weight:</span> {patient.weight}</div>
                           </div>

                           <div className="flex justify-between mb-4 text-sm font-medium border-b border-black pb-2">
                                <div className="flex-1"><span className="font-bold">BP:</span> {patient.bp}</div>
                                <div className="flex-1 text-center"><span className="font-bold">Ph:</span> {patient.phone}</div>
                                <div className="flex-1 text-right"><span className="font-bold">Pulse:</span> {patient.pulse}</div>
                           </div>

                           <div className="space-y-3 text-sm">
                               {patient.chronicConditions && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5 uppercase text-xs">History / Chronic Conditions:</h3>
                                        <p className="whitespace-pre-wrap pl-1 italic">{patient.chronicConditions}</p>
                                    </div>
                                )}

                               {clinicalData.chiefComplaint && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">Chief Complaints:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.chiefComplaint}</p>
                                   </div>
                                )}
                               
                               {clinicalData.history && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">History:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.history}</p>
                                   </div>
                                )}

                               {clinicalData.examFindings && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">Examination:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.examFindings}</p>
                                   </div>
                                )}

                               {clinicalData.provisionalDiagnosis && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">Provisional Diagnosis:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.provisionalDiagnosis}</p>
                                   </div>
                                )}

                               {clinicalData.prevInvestigations && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">Previous Investigations:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.prevInvestigations}</p>
                                   </div>
                                )}

                               {clinicalData.advisedInvestigations && (
                                    <div>
                                        <h3 className="font-bold underline mb-0.5">Investigations advised:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.advisedInvestigations}</p>
                                   </div>
                                )}

                                <div className="mt-4">
                                    <h3 className="font-bold underline mb-1 text-lg">Medications:</h3>
                                    <div className="whitespace-pre-wrap pl-1 font-mono text-sm min-h-[100px]">
                                       {clinicalData.medications}
                                   </div>
                                </div>

                               {clinicalData.followUp && (
                                    <div className="mt-4">
                                        <h3 className="font-bold underline mb-0.5">Advise:</h3>
                                        <p className="whitespace-pre-wrap pl-1">{clinicalData.followUp}</p>
                                   </div>
                                )}
                           </div>

                           <div className="mt-8 flex flex-col items-end">
                                {doctor.signatureUrl ? (
                                    <img src={doctor.signatureUrl} alt="Signature" className="h-14 object-contain mb-1" />
                                ) : (
                                    <div className="h-14 mb-1 flex items-end font-cursive text-xl">Sign: ________________</div>
                                )}
                                <p className="font-bold text-center min-w-[200px]">({doctor.name})</p>
                           </div>
                        </div>
                   </td>
               </tr>
           </tbody>
        </table>
       </div>
    </div>
  );
};

// --- ADMIN VIEW ---

const AdminView = ({ appLogo, setAppLogo, prescriptionLogo, setPrescriptionLogo, clinicSettings, setClinicSettings }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [doctors, setDoctors] = useState([]);
  const [receptionists, setReceptionists] = useState([]);
  const [allConsultations, setAllConsultations] = useState([]);
  const [filterDoctor, setFilterDoctor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('today'); 
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const [editingDocId, setEditingDocId] = useState(null);
  const [editingRecId, setEditingRecId] = useState(null);
  
  const [docForm, setDocForm] = useState({ name: '', spec: '', designation: '', email: '', password: '', googleMeetUrl: '', qualification: '', registration: '', signatureUrl: '', availability: {} });
  const [recForm, setRecForm] = useState({ username: '', email: '', password: '', mobile: '', address: '' });
  
  const [clinicForm, setClinicForm] = useState(clinicSettings || DEFAULT_CLINIC_DETAILS);

  useEffect(() => {
    const unsubDocs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), (snap) => setDoctors(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubRecs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'receptionists'), (snap) => setReceptionists(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubCons = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'consultations'), (snap) => setAllConsultations(snap.docs.map(d => ({id: d.id, ...d.data()}))));
    return () => { unsubDocs(); unsubRecs(); unsubCons(); };
  }, []);

  const handleLogoUpload = async (e, type) => {
      const file = e.target.files[0];
      if (file) {
          try {
            const base64 = await convertFileToBase64(file);
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'config'), { [type]: base64 }, { merge: true });
            if(type === 'appLogo') setAppLogo(base64);
            if(type === 'prescriptionLogo') setPrescriptionLogo(base64);
            alert("Logo updated!");
          } catch (e) { console.error("Error", e); alert("Upload failed"); }
      }
  };

  const handleDocSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDocId) { 
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'doctors', editingDocId), docForm); 
        alert("Doctor updated"); 
        setEditingDocId(null); 
      } else { 
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), docForm); 
        alert("Doctor added"); 
      }
      setDocForm({ name: '', spec: '', designation: '', email: '', password: '', googleMeetUrl: '', qualification: '', registration: '', signatureUrl: '', availability: {} });
    } catch (error) { console.error(error); alert("Operation failed."); }
  };

  const handleEditDoctor = (d) => {
     setEditingDocId(d.id);
     setDocForm({ name: d.name, spec: d.spec, designation: d.designation || '', email: d.email, password: d.password, googleMeetUrl: d.googleMeetUrl || '', qualification: d.qualification, registration: d.registration, signatureUrl: d.signatureUrl || '', availability: d.availability || {} });
     window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editingRecId) {
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'receptionists', editingRecId), recForm);
            alert("Receptionist updated");
            setEditingRecId(null);
        } else {
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'receptionists'), recForm);
            alert("Receptionist added");
        }
        setRecForm({ username: '', email: '', password: '', mobile: '', address: '' });
    } catch (error) { console.error(error); alert("Operation failed."); }
  };

  const handleEditReceptionist = (r) => {
     setEditingRecId(r.id);
     setRecForm({ username: r.username, email: r.email, password: r.password, mobile: r.mobile || '', address: r.address || '' });
  };

  const handleSaveClinicDetails = async (e) => {
     e.preventDefault();
     try {
         await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'config'), { clinicDetails: clinicForm }, { merge: true });
         setClinicSettings(clinicForm);
         alert("Clinic details updated successfully!");
     } catch (error) {
         console.error(error);
         alert("Failed to save clinic details.");
     }
  };

  const filteredConsults = allConsultations.filter(c => {
      const docMatch = filterDoctor === 'all' || c.doctorId === filterDoctor;
      const statusMatch = filterStatus === 'all' || c.status === filterStatus;
      
      const pDate = c.createdAt ? new Date(c.createdAt.seconds * 1000) : new Date();
      const today = new Date();
      today.setHours(0,0,0,0);
      let dateMatch = true;
      
      if (filterType === 'today') dateMatch = pDate >= today;
      if (filterType === '7days') { const d = new Date(); d.setDate(d.getDate()-7); dateMatch = pDate >= d; }
      if (filterType === '30days') { const d = new Date(); d.setDate(d.getDate()-30); dateMatch = pDate >= d; }
      if (filterType === 'custom' && customRange.start && customRange.end) {
          dateMatch = pDate >= new Date(customRange.start) && pDate <= new Date(customRange.end);
      }

      return docMatch && statusMatch && dateMatch;
  });
  
  const totalRevenue = filteredConsults.reduce((acc, curr) => acc + (Number(curr.paymentAmount) || 0), 0);
  const totalPharmacy = filteredConsults.reduce((acc, curr) => acc + (Number(curr.pharmacyAmount) || 0), 0);
  const totalDiagnostics = filteredConsults.reduce((acc, curr) => acc + (Number(curr.diagnosticsAmount) || 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3"><Settings className="text-blue-600"/> Master Administration</h2>
      <div className="flex flex-wrap gap-4 mb-8">
        {['dashboard', 'doctors', 'reception', 'settings'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 rounded-xl font-bold uppercase text-xs tracking-wider transition-all shadow-sm ${activeTab === tab ? 'bg-blue-600 text-white shadow-blue-500/40 scale-105' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-xl border border-white/20">
               <div className="flex flex-wrap justify-between items-end mb-6 gap-4">
                   <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><CreditCard size={24} className="text-blue-600"/> Financial & Ops Overview</h3>
                   <div className="flex gap-2 flex-wrap items-end">
                       <div className="flex flex-col">
                           <label className="text-[10px] font-bold uppercase text-slate-500 mb-1">Date Range</label>
                           <select className="border border-slate-200 p-2 rounded-lg bg-white text-sm font-medium focus:ring-2 ring-blue-500 outline-none" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                                <option value="today">Today</option>
                                <option value="7days">Last 7 Days</option>
                                <option value="30days">Last 30 Days</option>
                                <option value="custom">Custom Range</option>
                           </select>
                       </div>
                       {filterType === 'custom' && (
                           <div className="flex gap-2">
                                <input type="date" className="border p-2 rounded-lg text-sm" value={customRange.start} onChange={e => setCustomRange({...customRange, start: e.target.value})} />
                                <input type="date" className="border p-2 rounded-lg text-sm" value={customRange.end} onChange={e => setCustomRange({...customRange, end: e.target.value})} />
                           </div>
                       )}
                       <div className="flex flex-col">
                           <label className="text-[10px] font-bold uppercase text-slate-500 mb-1">Filter by Doctor</label>
                           <select className="border border-slate-200 p-2 rounded-lg bg-white text-sm font-medium focus:ring-2 ring-blue-500 outline-none" value={filterDoctor} onChange={(e) => setFilterDoctor(e.target.value)}><option value="all">All Doctors</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                       </div>
                       <div className="flex flex-col">
                           <label className="text-[10px] font-bold uppercase text-slate-500 mb-1">Status</label>
                           <select className="border border-slate-200 p-2 rounded-lg bg-white text-sm font-medium focus:ring-2 ring-blue-500 outline-none" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}><option value="all">All Status</option><option value="pending">Pending</option><option value="completed">Completed</option></select>
                       </div>
                   </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                   <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-2xl shadow-lg shadow-blue-500/20">
                       <p className="text-xs font-bold uppercase opacity-80">Total Revenue</p>
                       <p className="text-3xl font-bold mt-2">₹{totalRevenue.toLocaleString()}</p>
                   </div>
                   <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-green-500">
                       <p className="text-xs font-bold uppercase text-green-600">Pharmacy Revenue</p>
                       <p className="text-2xl font-bold text-slate-800 mt-2">₹{totalPharmacy.toLocaleString()}</p>
                   </div>
                   <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-purple-500">
                       <p className="text-xs font-bold uppercase text-purple-600">Diagnostics Revenue</p>
                       <p className="text-2xl font-bold text-slate-800 mt-2">₹{totalDiagnostics.toLocaleString()}</p>
                   </div>
                   <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                       <p className="text-xs font-bold uppercase text-slate-500">Total Consultations</p>
                       <p className="text-3xl font-bold text-slate-800 mt-2">{filteredConsults.length}</p>
                   </div>
               </div>

               <div className="overflow-x-auto rounded-xl border border-slate-200">
                   <table className="min-w-full divide-y divide-slate-200 text-sm">
                       <thead className="bg-slate-50">
                           <tr>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Date</th>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Patient</th>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Doctor</th>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Total Bill</th>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Pharmacy</th>
                               <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase text-xs">Diagnostics</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-200 bg-white">
                            {filteredConsults.map(c => (
                                <tr key={c.id} className="hover:bg-blue-50/50 transition">
                                    <td className="px-6 py-4 text-slate-600">{formatDate(c.createdAt?.seconds)}</td>
                                    <td className="px-6 py-4 font-semibold text-slate-800">{c.name}</td>
                                    <td className="px-6 py-4 text-slate-600">{c.doctorName}</td>
                                    <td className="px-6 py-4 font-bold text-slate-800">₹{c.paymentAmount || 0}</td>
                                    <td className="px-6 py-4 font-mono text-green-600">₹{c.pharmacyAmount || 0}</td>
                                    <td className="px-6 py-4 font-mono text-purple-600">₹{c.diagnosticsAmount || 0}</td>
                                </tr>
                            ))}
                       </tbody>
                   </table>
               </div>
            </div>
        </div>
      )}

      {/* DOCTORS TAB */}
      {activeTab === 'doctors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-xl border border-slate-200 h-fit">
            <h3 className="font-bold text-lg mb-6 text-slate-800 flex items-center gap-2 border-b pb-2"><Briefcase size={20} className="text-blue-600"/> {editingDocId ? 'Edit Doctor' : 'Register Doctor'}</h3>
            <form onSubmit={handleDocSubmit} className="space-y-4">
             <input required placeholder="Dr. Name" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.name} onChange={e => setDocForm({...docForm, name: e.target.value})} />
             <input required placeholder="Designation" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.designation} onChange={e => setDocForm({...docForm, designation: e.target.value})} />
             <input required placeholder="Specialization" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.spec} onChange={e => setDocForm({...docForm, spec: e.target.value})} />
             <input required placeholder="Qualification" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.qualification} onChange={e => setDocForm({...docForm, qualification: e.target.value})} />
             <input required placeholder="Registration No." className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.registration} onChange={e => setDocForm({...docForm, registration: e.target.value})} />
             <input placeholder="Permanent Google Meet Link (Optional)" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.googleMeetUrl} onChange={e => setDocForm({...docForm, googleMeetUrl: e.target.value})} />
             <input required type="email" placeholder="Email" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.email} onChange={e => setDocForm({...docForm, email: e.target.value})} />
              <div className="relative">
                 <input required type="text" placeholder="Password (Visible to Admin)" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white transition outline-none focus:ring-2 ring-blue-500" value={docForm.password} onChange={e => setDocForm({...docForm, password: e.target.value})} />
                 <span className="absolute right-3 top-3 text-gray-400 text-xs">Visible</span>
             </div>
             <AvailabilityEditor availability={docForm.availability} onChange={(newAvail) => setDocForm({...docForm, availability: newAvail})} />
              <div className="border border-dashed border-slate-300 p-4 rounded-lg bg-slate-50"><label className="block text-xs font-bold mb-2 text-slate-500 uppercase">Upload Signature</label><input type="file" accept="image/*" onChange={(e) => {const file=e.target.files[0]; if(file) convertFileToBase64(file).then(b=>setDocForm({...docForm, signatureUrl:b}))}} className="text-sm w-full" /></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold shadow-lg">{editingDocId ? 'Update' : 'Register'}</button>{editingDocId && <button type="button" onClick={() => {setEditingDocId(null); setDocForm({ name: '', spec: '', designation: '', email: '', password: '', qualification: '', registration: '', signatureUrl: '', availability: {} })}} className="flex-1 bg-slate-500 text-white py-3 rounded-lg hover:bg-slate-600 font-bold">Cancel</button>}</div>
           </form>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {doctors.map(d => (
               <div key={d.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center hover:shadow-md transition">
                <div><h4 className="font-bold text-lg text-slate-800">{d.name}</h4><p className="text-sm font-semibold text-blue-600">{d.designation}</p><p className="text-xs text-slate-500 uppercase tracking-wide">{d.spec}</p></div>
                <div className="flex items-center gap-2"><button onClick={() => handleEditDoctor(d)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg border border-blue-100"><Pencil size={18}/></button><button onClick={() => {if(window.confirm("Delete?")) deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'doctors', d.id))}} className="text-red-500 hover:bg-red-50 p-2 rounded-lg border border-red-100"><Trash2 size={18}/></button></div>
              </div>
             ))}
          </div>
        </div>
      )}

      {/* RECEPTIONIST TAB */}
      {activeTab === 'reception' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
             <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-xl h-fit border border-slate-200">
                <h3 className="font-bold text-lg mb-6 text-slate-800 border-b pb-2">{editingRecId ? 'Edit Receptionist' : 'Add Receptionist'}</h3>
               <form onSubmit={handleRecSubmit} className="space-y-4">
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Username</label>
                      <input required className="w-full border p-3 rounded-lg bg-slate-50 outline-none focus:ring-2 ring-blue-500" value={recForm.username} onChange={e => setRecForm({...recForm, username: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                       <input required type="email" className="w-full border p-3 rounded-lg bg-slate-50 outline-none focus:ring-2 ring-blue-500" value={recForm.email} onChange={e => setRecForm({...recForm, email: e.target.value})} />
                  </div>
                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile No.</label>
                      <input required type="tel" className="w-full border p-3 rounded-lg bg-slate-50 outline-none focus:ring-2 ring-blue-500" value={recForm.mobile} onChange={e => setRecForm({...recForm, mobile: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                      <textarea className="w-full border p-3 rounded-lg bg-slate-50 outline-none focus:ring-2 ring-blue-500" rows="2" value={recForm.address} onChange={e => setRecForm({...recForm, address: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                      <input required type="text" className="w-full border p-3 rounded-lg bg-slate-50 outline-none focus:ring-2 ring-blue-500" value={recForm.password} onChange={e => setRecForm({...recForm, password: e.target.value})} />
                  </div>
                  <div className="flex gap-2 pt-2">
                      <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition">{editingRecId ? 'Update' : 'Register'}</button>
                      {editingRecId && <button type="button" onClick={() => {setEditingRecId(null); setRecForm({username:'', email: '', password: '', mobile: '', address: ''})}} className="flex-1 bg-slate-500 text-white py-3 rounded-lg hover:bg-slate-600 font-bold">Cancel</button>}
                  </div>
               </form>
             </div>
             <div className="lg:col-span-2 space-y-4">
               {receptionists.map(r => (
                   <div key={r.id} className="bg-white p-5 rounded-2xl shadow-sm flex justify-between items-center border border-slate-100">
                       <div>
                           <span className="font-bold text-lg text-slate-800 block">{r.username}</span>
                           <div className="text-xs text-slate-500 flex flex-col gap-1 mt-1">
                               <span className="flex items-center gap-1"><Mail size={12}/> {r.email}</span>
                                {r.mobile && <span className="flex items-center gap-1"><Phone size={12}/> {r.mobile}</span>}
                                {r.address && <span className="flex items-center gap-1 opacity-75">{r.address}</span>}
                           </div>
                       </div>
                       <div className="flex items-center gap-2">
                           <button onClick={() => handleEditReceptionist(r)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg border border-blue-100"><Pencil size={18}/></button>
                           <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'receptionists', r.id))} className="bg-red-50 text-red-500 p-2 rounded-lg hover:bg-red-100 transition"><Trash2 size={18}/></button>
                       </div>
                   </div>
                ))}
            </div>
          </div>
      )}

      {/* SETTINGS TAB */}
      {activeTab === 'settings' && (
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-4xl mx-auto animate-fade-in border border-slate-200">
              <h3 className="font-bold text-2xl mb-8 text-slate-800 flex items-center gap-2"><Settings className="text-blue-600"/> System Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                 <div className="space-y-4"><label className="block font-bold text-slate-700">App Logo (Header)</label><div className="bg-slate-100 p-6 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center"><img src={appLogo || DEFAULT_LOGO} alt="Current App Logo" className="h-20 w-auto object-contain mb-4 shadow-sm rounded" /><input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'appLogo')} className="text-xs w-full text-slate-500"/></div></div>
                 <div className="space-y-4"><label className="block font-bold text-slate-700">Prescription Header Logo</label><div className="bg-slate-100 p-6 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center"><img src={prescriptionLogo || DEFAULT_LOGO} alt="Current Rx Logo" className="h-20 w-auto object-contain mb-4 shadow-sm rounded" /><input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'prescriptionLogo')} className="text-xs w-full text-slate-500"/></div></div>
              </div>

              <div className="border-t border-slate-200 pt-8">
                 <h4 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2"><Briefcase size={20}/> Clinic Details</h4>
                 <form onSubmit={handleSaveClinicDetails} className="space-y-5">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="md:col-span-2">
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Clinic Name</label>
                             <input type="text" required className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.name} onChange={e => setClinicForm({...clinicForm, name: e.target.value})} />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Location / City</label>
                              <input type="text" required className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.location} onChange={e => setClinicForm({...clinicForm, location: e.target.value})} />
                          </div>
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mobile No</label>
                             <input type="text" required className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.phone} onChange={e => setClinicForm({...clinicForm, phone: e.target.value})} />
                         </div>
                         <div className="md:col-span-2">
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Address</label>
                             <textarea rows="2" required className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.address} onChange={e => setClinicForm({...clinicForm, address: e.target.value})} />
                         </div>
                         <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Alt. Contact No</label>
                             <input type="text" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.altPhone} onChange={e => setClinicForm({...clinicForm, altPhone: e.target.value})} />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                             <input type="email" className="w-full border p-3 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none transition" value={clinicForm.email} onChange={e => setClinicForm({...clinicForm, email: e.target.value})} />
                         </div>
                     </div>
                     <div className="flex justify-end pt-4">
                         <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"><Save size={18}/> Save Details</button>
                     </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

// --- RECEPTIONIST VIEW ---

const ReceptionistView = ({ user, currentUser, logo, prescriptionLogo, clinicSettings }) => {
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [loading, setLoading] = useState(false);
  const [consultations, setConsultations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  
  // Dashboard Filters
  const [filterDoctor, setFilterDoctor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('today'); 
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [viewingDoctor, setViewingDoctor] = useState(null);
  
  // New: Patient Profile Viewing
  const [selectedPatientProfile, setSelectedPatientProfile] = useState(null);
  const [profileHistory, setProfileHistory] = useState([]);
  
  // Editing State
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [billingConsultation, setBillingConsultation] = useState(null); // For billing modal
  
  // File Upload State
  const [reportFiles, setReportFiles] = useState([]);

  const [formData, setFormData] = useState({ name: '', age: '', sex: 'Male', phone: '', email: '', aadhaar: '', chronicConditions: '', bp: '', pulse: '', grbs: '', weight: '', doctorId: '', meetingLink: '', paymentMode: 'Cash', paymentAmount: '500' });

  useEffect(() => {
    const unsubDocs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), (snap) => setDoctors(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubCons = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'consultations')), (snap) => { const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })); data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)); setConsultations(data); });
    const unsubPatients = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'patients'), (snap) => setPatients(snap.docs.map(d => ({id: d.id, ...d.data()}))));
    return () => { unsubDocs(); unsubCons(); unsubPatients(); };
  }, []);

  const handleSearch = (e) => { 
      const term = e.target.value.toLowerCase(); 
      setSearchQuery(term); 
      if(term.length > 1) { 
         setSearchResults(patients.filter(p => 
              (p.name && p.name.toLowerCase().includes(term)) || 
             (p.aadhaar && String(p.aadhaar).includes(term)) || 
              (p.phone && String(p.phone).includes(term)) ||
              (p.uhid && String(p.uhid).toLowerCase().includes(term))
          )); 
      } else { 
         setSearchResults([]); 
      } 
  };

  const selectPatient = (p) => { setFormData({ ...formData, name: p.name, age: p.age, sex: p.sex, aadhaar: p.aadhaar || '', chronicConditions: p.chronicConditions || '', phone: p.phone || '', email: p.email || '' }); setSearchQuery(''); setSearchResults([]); };

  const handleDoctorChange = (e) => {
      const docId = e.target.value;
      const doctor = doctors.find(d => d.id === docId);
      setFormData(prev => ({
          ...prev, 
          doctorId: docId,
          meetingLink: doctor?.googleMeetUrl || '' 
      }));
  };

  const openPatientProfile = (patient) => {
      const history = consultations.filter(c => 
          c.uhid === patient.uhid || 
          (c.name === patient.name && c.phone === patient.phone)
      );
      history.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setProfileHistory(history);
      setSelectedPatientProfile(patient);
  };
  
  const handleReportUpload = async (e) => {
        const files = Array.from(e.target.files);
        const newReports = [];
        for (const file of files) {
            if (file.size > 500 * 1024) {
               alert(`File ${file.name} is too large (>500KB). Please upload smaller files.`);
               continue;
            }
            try {
                const base64 = await convertFileToBase64(file);
                newReports.push({ name: file.name, data: base64, type: file.type });
            } catch (err) {
               console.error("Error reading file", file.name, err);
            }
        }
        setReportFiles([...reportFiles, ...newReports]);
  };

  const removeReport = (index) => {
      setReportFiles(reportFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.doctorId) return alert("Please select a doctor");
    if (!formData.meetingLink) return alert("Missing Video Link. Please select a doctor with a configured link or create one manually.");

    setLoading(true);
    try {
      const doctor = doctors.find(d => d.id === formData.doctorId);
      if (!doctor) {
         alert("Selected doctor not found in records.");
         setLoading(false);
         return;
      }
      
      const safePatientId = `${formData.name.replace(/[^a-z0-9]/gi, '_')}-${formData.aadhaar || Math.floor(Math.random() * 10000)}`;
      const newUHID = generateUHID();
      
      const existingPatient = patients.find(p => p.id === safePatientId || (p.name === formData.name && p.phone === formData.phone));
      const uhidToUse = existingPatient?.uhid || newUHID;

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'consultations'), {
        ...formData, 
        uhid: uhidToUse,
        doctorName: doctor.name, 
        doctorSpec: doctor.spec, 
        doctorEmail: doctor.email, 
        doctorId: doctor.id,
        receptionistId: currentUser.id || 'unknown', 
        receptionistName: currentUser.username || 'Reception', 
        status: 'pending', 
        meetingLink: formData.meetingLink, 
        createdAt: serverTimestamp(), 
        clinicalData: null,
        reports: reportFiles
      });

      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', safePatientId), { 
          name: formData.name, 
          age: formData.age, 
          sex: formData.sex, 
          aadhaar: formData.aadhaar, 
          phone: formData.phone, 
          email: formData.email, 
          chronicConditions: formData.chronicConditions,
          uhid: uhidToUse,
          lastVisit: serverTimestamp()
      }, { merge: true });
      
      if (confirm(`Consultation Created! Send Google Meet invitations?`)) {
          const subject = `Consultation: ${formData.name} with Dr. ${doctor.name}`;
          const body = `Hello,\n\nA new consultation has been scheduled.\n\nPatient: ${formData.name}\nDoctor: ${doctor.name}\n\nJoin Google Meet: ${formData.meetingLink}\n\nRegards,\n${clinicSettings?.name || 'Clinic'}`;
          const recipients = [doctor.email, clinicSettings?.email || '', formData.email].filter(Boolean).join(',');
          window.open(`mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      }
      setFormData({ name: '', age: '', sex: 'Male', phone: '', email: '', aadhaar: '', chronicConditions: '', bp: '', pulse: '', grbs: '', weight: '', doctorId: '', meetingLink: '', paymentMode: 'Cash', paymentAmount: '500' });
      setReportFiles([]);
      setActiveTab('dashboard');
    } catch (err) { 
        console.error("Registration Error:", err); 
        alert(`Error registering patient: ${err.message}`); 
    } finally { 
        setLoading(false); 
    }
  };

  const handleUpdateConsultation = async (e) => {
      e.preventDefault();
      if (!editingConsultation) return;
      try {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', editingConsultation.id), {
             meetingLink: editingConsultation.meetingLink,
             paymentAmount: editingConsultation.paymentAmount,
             pharmacyAmount: editingConsultation.pharmacyAmount || 0,
             diagnosticsAmount: editingConsultation.diagnosticsAmount || 0
          });
          alert("Consultation details updated successfully.");
          setEditingConsultation(null);
      } catch (err) {
          console.error(err);
          alert("Failed to update consultation.");
      }
  };

  const handleSaveBilling = async (id, items, total, pharmacy, diagnostics) => {
      try {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'consultations', id), {
              billItems: items,
              paymentAmount: total,
              pharmacyAmount: pharmacy,
              diagnosticsAmount: diagnostics
          });
          setBillingConsultation(null);
          // alert("Invoice saved & ledger updated!");
      } catch (err) {
          console.error("Billing Error:", err);
          alert("Failed to save invoice.");
      }
  };

  const handleSendEmail = (consultation) => {
      const doc = doctors.find(d => d.id === consultation.doctorId);
      setViewingPatient(consultation);
      setViewingDoctor(doc);
      
      setTimeout(() => {
          if (confirm("Send Prescription Email?\n\nSTEP 1: An email draft will open. Please ATTACH the prescription PDF to it.\nSTEP 2: The Print window will open. Save as PDF to your device.\n\nProceed?")) {
              // ... email logic ...
              setTimeout(() => window.print(), 1000);
          }
      }, 500);
  };

  const filteredConsults = consultations.filter(c => {
      const docMatch = filterDoctor === 'all' || c.doctorId === filterDoctor;
      const statusMatch = filterStatus === 'all' || c.status === filterStatus;
      
      const pDate = c.createdAt ? new Date(c.createdAt.seconds * 1000) : new Date();
      const today = new Date();
      today.setHours(0,0,0,0);
      let dateMatch = true;
      
      if (filterType === 'today') dateMatch = pDate >= today;
      if (filterType === '7days') { const d = new Date(); d.setDate(d.getDate()-7); dateMatch = pDate >= d; }
      if (filterType === '30days') { const d = new Date(); d.setDate(d.getDate()-30); dateMatch = pDate >= d; }
      if (filterType === 'custom' && customRange.start && customRange.end) {
          dateMatch = pDate >= new Date(customRange.start) && pDate <= new Date(customRange.end);
      }

      return docMatch && statusMatch && dateMatch;
  });
  
  const totalRevenue = filteredConsults.reduce((acc, curr) => acc + (Number(curr.paymentAmount) || 0), 0);
  const selectedDoctor = doctors.find(d => d.id === formData.doctorId);
  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="max-w-7xl mx-auto p-4">
      {viewingPatient && viewingDoctor && <PrescriptionPreview patient={viewingPatient} doctor={viewingDoctor} clinicalData={viewingPatient.clinicalData} onClose={() => {setViewingPatient(null); setViewingDoctor(null)}} onPrint={() => window.print()} readOnly={true} logo={prescriptionLogo} clinicSettings={clinicSettings} />}
      
      {selectedPatientProfile && (
          <PatientProfile 
              patient={selectedPatientProfile} 
              history={profileHistory} 
              onClose={() => setSelectedPatientProfile(null)} 
              onViewPrescription={(consult) => {
                  const doc = doctors.find(d => d.id === consult.doctorId);
                  if (doc) {
                      setViewingPatient(consult);
                      setViewingDoctor(doc);
                  } else {
                      alert("Doctor profile for this prescription not found.");
                  }
              }}
          />
      )}

      {/* NEW: Billing Modal */}
      {billingConsultation && (
          <BillingModal 
              consultation={billingConsultation} 
              onClose={() => setBillingConsultation(null)} 
              onSave={handleSaveBilling} 
          />
      )}

      {/* Edit Consultation Modal */}
      {editingConsultation && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-2xl animate-fade-in">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Pencil size={20} className="text-blue-600"/> Edit Consultation</h3>
                     <button onClick={() => setEditingConsultation(null)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
                 </div>
                 <form onSubmit={handleUpdateConsultation} className="space-y-4">
                     <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Patient Name</label>
                         <input disabled className="w-full border p-3 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed" value={editingConsultation.name} />
                     </div>
                     <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Video Meeting Link (Google Meet)</label>
                         <div className="flex gap-2">
                             <input required type="text" className="w-full border p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none" value={editingConsultation.meetingLink} onChange={e => setEditingConsultation({...editingConsultation, meetingLink: e.target.value})} />
                             <button type="button" onClick={() => window.open('https://meet.google.com/new', '_blank')} className="px-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold text-xs flex items-center shadow"><Plus size={16}/></button>
                         </div>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Total Bill Amount</label>
                            <input required type="number" className="w-full border p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none font-bold" value={editingConsultation.paymentAmount} onChange={e => setEditingConsultation({...editingConsultation, paymentAmount: e.target.value})} />
                        </div>
                         <div>
                            <label className="block text-xs font-bold text-green-600 uppercase mb-1">Pharmacy Amt</label>
                            <input type="number" className="w-full border p-3 rounded-lg focus:ring-2 ring-green-500 outline-none bg-green-50/30" value={editingConsultation.pharmacyAmount || ''} onChange={e => setEditingConsultation({...editingConsultation, pharmacyAmount: e.target.value})} placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-purple-600 uppercase mb-1">Diagnostics Amt</label>
                            <input type="number" className="w-full border p-3 rounded-lg focus:ring-2 ring-purple-500 outline-none bg-purple-50/30" value={editingConsultation.diagnosticsAmount || ''} onChange={e => setEditingConsultation({...editingConsultation, diagnosticsAmount: e.target.value})} placeholder="0" />
                        </div>
                     </div>

                     <div className="flex justify-end pt-4 gap-2">
                        <button type="button" onClick={() => setEditingConsultation(null)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg">Cancel</button>
                         <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg">Save Changes</button>
                     </div>
                 </form>
              </div>
          </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-4 mb-6 print:hidden">
        {['dashboard', 'new', 'patients'].map(tab => (<button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 rounded-xl font-bold uppercase text-xs tracking-wider transition-all shadow-sm ${activeTab === tab ? 'bg-blue-600 text-white shadow-blue-500/40 scale-105' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{tab === 'new' ? 'New Patient' : tab === 'patients' ? 'Registered Patients' : 'Consultations'}</button>))}
      </div>

      {activeTab === 'new' && (
        <div className="bg-white/90 backdrop-blur p-8 rounded-3xl shadow-2xl border border-white/20 animate-fade-in relative">
          <div className="mb-8 relative">
              <div className="flex items-center border-2 border-blue-100 rounded-2xl overflow-hidden bg-blue-50/50"><span className="pl-4 text-blue-400"><Search size={22}/></span><input type="text" placeholder="Search existing patient by Name, Phone or Aadhaar..." className="w-full p-4 bg-transparent outline-none font-medium text-slate-700" value={searchQuery} onChange={handleSearch} /></div>
             {searchResults.length > 0 && (<div className="absolute top-full left-0 w-full bg-white shadow-2xl border border-blue-100 rounded-b-2xl z-50 max-h-60 overflow-y-auto">{searchResults.map((p, idx) => (<div key={idx} onClick={() => selectPatient(p)} className="p-4 hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-0"><p className="font-bold text-slate-800">{p.name} <span className="text-slate-500 font-normal">({p.age}/{p.sex})</span></p><p className="text-xs text-blue-500 font-mono mt-1">AADHAAR: {p.aadhaar || 'N/A'} | PH: {p.phone || 'N/A'}</p></div>))}</div>)}
          </div>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Patient Name</label><input required className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
               <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Age</label><input required type="number" className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} /></div>
               <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Sex</label><select className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.sex} onChange={e => setFormData({...formData, sex: e.target.value})}><option>Male</option><option>Female</option></select></div>
               <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Phone Number</label><input required type="tel" className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
               <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Email ID</label><input required type="email" className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
               <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Aadhaar</label><input className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.aadhaar} onChange={e => setFormData({...formData, aadhaar: e.target.value})} /></div>
               <div className="col-span-full"><label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">History</label><textarea rows="1" className="w-full border-b-2 border-slate-200 bg-slate-50/50 p-3 rounded-t-lg focus:border-blue-500 outline-none transition" value={formData.chronicConditions} onChange={e => setFormData({...formData, chronicConditions: e.target.value})} /></div>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
                <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                   <h3 className="text-sm font-bold text-blue-700 uppercase mb-4 flex items-center gap-2"><Activity size={18}/> Vitals</h3>
                   <div className="grid grid-cols-4 gap-6"><input placeholder="BP" className="p-3 border rounded-xl" value={formData.bp} onChange={e => setFormData({...formData, bp: e.target.value})} /><input placeholder="Pulse" className="p-3 border rounded-xl" value={formData.pulse} onChange={e => setFormData({...formData, pulse: e.target.value})} /><input placeholder="GRBS" className="p-3 border rounded-xl" value={formData.grbs} onChange={e => setFormData({...formData, grbs: e.target.value})} /><input placeholder="Weight" className="p-3 border rounded-xl" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} /></div>
                </div>
                
                <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100">
                    <h3 className="text-sm font-bold text-amber-700 uppercase mb-4 flex items-center gap-2"><FilePlus size={18}/> Upload Reports (Optional)</h3>
                    <input type="file" multiple onChange={handleReportUpload} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200"/>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {reportFiles.map((file, idx) => (
                                 <span key={idx} className="bg-white border border-amber-200 text-amber-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                                     {file.name} <button type="button" onClick={() => removeReport(idx)} className="text-red-500 hover:text-red-700"><X size={12}/></button>
                                 </span>
                        ))}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 italic">* Max size 500KB per file. Images/PDFs recommended.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Doctor</label>
                 <select className="w-full p-4 border-2 rounded-xl" value={formData.doctorId} onChange={handleDoctorChange}><option value="">Select Doctor</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                 {selectedDoctor && selectedDoctor.availability && selectedDoctor.availability[currentDayName] && (
                        <div className="mt-4 bg-blue-50 text-blue-900 p-4 rounded-xl border border-blue-100 shadow-inner">
                            <span className="font-bold flex items-center gap-2 mb-2 text-xs uppercase tracking-wider"><Clock size={14}/> Doctor's Availability ({currentDayName})</span> 
                            <div className="text-sm font-semibold">
                                {selectedDoctor.availability[currentDayName].length > 0 ? (
                                    selectedDoctor.availability[currentDayName].map((slot, i) => (
                                         <div key={i} className="flex justify-between border-b border-blue-200/50 pb-1 last:border-0">
                                            <span>Slot {i+1}:</span>
                                            <span>{formatTime(slot.start)} - {formatTime(slot.end)}</span>
                                         </div>
                                     ))
                                 ) : (
                                     <span className="text-red-500">Not Available Today</span>
                                 )}
                            </div>
                        </div>
                 )}
              </div>
              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Payment Amount</label>
                 <input type="number" className="w-full p-4 border-2 rounded-xl mb-4" value={formData.paymentAmount} onChange={e => setFormData({...formData, paymentAmount: e.target.value})} />
                 
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Video Meeting Link</label>
                 <div className="relative">
                     <input 
                       readOnly={!!selectedDoctor?.googleMeetUrl}
                       type="text" 
                       placeholder="Paste link here or select doctor with permanent link" 
                       className={`w-full p-4 border-2 rounded-xl font-mono text-sm ${!formData.meetingLink ? 'bg-red-50 border-red-100 text-red-500' : 'bg-green-50 border-green-100 text-green-700'}`} 
                       value={formData.meetingLink} 
                       onChange={e => setFormData({...formData, meetingLink: e.target.value})}
                     />
                     <div className="absolute right-3 top-3 flex gap-2">
                       {formData.meetingLink && <CheckCircle size={20} className="text-green-600"/>}
                        <button type="button" onClick={() => window.open('https://meet.google.com/new', '_blank')} className="bg-green-100 hover:bg-green-200 text-green-700 p-1 rounded-lg" title="Create New Link"><Plus size={16}/></button>
                     </div>
                 </div>
                 <p className="text-[10px] text-slate-400 mt-1 italic ml-1">
                     {formData.meetingLink && selectedDoctor?.googleMeetUrl
                       ? "* Link retrieved from Doctor's profile." 
                        : "* Manually create/paste link if doctor has no default."}
                 </p>
              </div>
            </div>
            <button disabled={loading} type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition transform active:scale-95">
               {loading ? 'Processing...' : 'Register & Schedule'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex flex-wrap gap-4 items-end">
               <div>
                   <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Date Range</label>
                   <select className="border p-2 rounded-lg text-sm bg-slate-50" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                       <option value="today">Today</option>
                        <option value="7days">Last 7 Days</option>
                       <option value="30days">Last 30 Days</option>
                       <option value="custom">Custom Range</option>
                   </select>
               </div>
                {filterType === 'custom' && (
                   <div className="flex gap-2">
                       <input type="date" className="border p-2 rounded-lg text-sm" value={customRange.start} onChange={e => setCustomRange({...customRange, start: e.target.value})} />
                       <input type="date" className="border p-2 rounded-lg text-sm" value={customRange.end} onChange={e => setCustomRange({...customRange, end: e.target.value})} />
                   </div>
                )}
            </div>

            {/* Reception Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="bg-white p-4 rounded-xl shadow border-l-4 border-blue-500"><p className="text-xs font-bold uppercase text-slate-500">Total</p><h3 className="text-2xl font-bold text-slate-800">{filteredConsults.length}</h3></div>
               <div className="bg-white p-4 rounded-xl shadow border-l-4 border-amber-500"><p className="text-xs font-bold uppercase text-slate-500">Pending</p><h3 className="text-2xl font-bold text-amber-600">{filteredConsults.filter(c => c.status === 'pending').length}</h3></div>
               <div className="bg-white p-4 rounded-xl shadow border-l-4 border-green-500"><p className="text-xs font-bold uppercase text-slate-500">Completed</p><h3 className="text-2xl font-bold text-green-600">{filteredConsults.filter(c => c.status === 'completed').length}</h3></div>
               <div className="bg-white p-4 rounded-xl shadow border-l-4 border-teal-500"><p className="text-xs font-bold uppercase text-slate-500">Revenue</p><h3 className="text-2xl font-bold text-teal-600">₹{totalRevenue.toLocaleString()}</h3></div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-100">
               <div className="flex justify-between items-center mb-6">
                   <h2 className="text-xl font-bold">Consultations</h2>
                   <div className="flex gap-2">
                       <select className="border p-2 rounded-lg" value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)}><option value="all">All Doctors</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                       <select className="border p-2 rounded-lg" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option value="all">All Status</option><option value="pending">Pending</option><option value="completed">Completed</option></select>
                   </div>
               </div>
               <table className="min-w-full text-sm">
                   <thead className="bg-slate-50"><tr><th className="px-6 py-4 text-left">Date & Time</th><th className="px-6 py-4 text-left">Patient</th><th className="px-6 py-4 text-left">Details</th><th className="px-6 py-4 text-left">Doctor</th><th className="px-6 py-4 text-left">Financials</th><th className="px-6 py-4 text-left">Status</th><th className="px-6 py-4">Action</th></tr></thead>
                   <tbody>{filteredConsults.map(c => (
                       <tr key={c.id} className="hover:bg-blue-50">
                           <td className="px-6 py-4 text-slate-500">{c.createdAt ? new Date(c.createdAt.seconds*1000).toLocaleString() : 'N/A'}</td>
                           <td className="px-6 py-4 font-bold">{c.name}</td>
                           <td className="px-6 py-4 text-xs text-slate-500"><div>{c.age} / {c.sex}</div><div className="font-mono">{c.phone}</div></td>
                           <td className="px-6 py-4">{c.doctorName}</td>
                           <td className="px-6 py-4">
                               <div className="text-xs font-bold text-slate-700">Total: ₹{c.paymentAmount || 0}</div>
                               {(Number(c.pharmacyAmount) > 0 || Number(c.diagnosticsAmount) > 0) && (
                                   <div className="flex gap-2 mt-1">
                                       {Number(c.pharmacyAmount) > 0 && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Rx: {c.pharmacyAmount}</span>}
                                       {Number(c.diagnosticsAmount) > 0 && <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">Dx: {c.diagnosticsAmount}</span>}
                                   </div>
                               )}
                           </td>
                           <td className="px-6 py-4">{c.status}</td>
                           <td className="px-6 py-4 flex gap-2">
                               <button onClick={() => setBillingConsultation(c)} className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 p-2 rounded-full shadow-sm border border-emerald-200" title="Bill/Invoice">
                                   <Receipt size={16}/>
                               </button>
                               {c.status === 'completed' ? (
                                   <>
                                    <button onClick={() => handleSendEmail(c)} className="text-green-600 hover:bg-green-100 p-2 rounded-full" title="Email & Print"><Mail size={16}/></button>
                                    <button onClick={() => {setViewingPatient(c); setViewingDoctor(doctors.find(d=>d.id===c.doctorId))}} className="text-blue-600 hover:bg-blue-100 p-2 rounded-full" title="View/Print"><Printer size={16}/></button>
                                   </>
                               ) : (
                                   <>
                                    <a href={c.meetingLink} target="_blank" className="text-blue-600 font-bold hover:underline flex items-center gap-1"><Video size={14}/> Join</a>
                                    <button onClick={() => setEditingConsultation(c)} className="text-slate-500 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50"><Pencil size={14}/></button>
                                   </>
                               )}
                           </td>
                       </tr>
                   ))}</tbody>
               </table>
           </div>
        </div>
      )}
      
      {activeTab === 'patients' && (
         <div className="bg-white rounded-3xl shadow-xl p-6">
             <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><User className="text-blue-600"/> Patient Registry</h2>
             
             {/* Patient Search in Registry */}
             <div className="mb-4">
                 <input 
                    type="text" 
                    placeholder="Search by Patient Name, ID, Mobile or Aadhaar..." 
                    className="w-full border p-3 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 ring-blue-500 outline-none transition"
                    onChange={(e) => {
                        const term = e.target.value.toLowerCase();
                        if (term === '') {
                             setSearchResults([]);
                             setSearchQuery('');
                        } else {
                             setSearchQuery(term);
                             setSearchResults(patients.filter(p => 
                                (p.name && p.name.toLowerCase().includes(term)) || 
                                (p.aadhaar && String(p.aadhaar).includes(term)) || 
                                (p.phone && String(p.phone).includes(term)) ||
                                (p.uhid && String(p.uhid).toLowerCase().includes(term))
                             ));
                        }
                    }}
                 />
             </div>

             <div className="overflow-x-auto border border-slate-200 rounded-xl">
                 <table className="min-w-full text-sm">
                     <thead className="bg-slate-50">
                         <tr>
                             <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Unique ID</th>
                             <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Patient Name</th>
                             <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Mobile</th>
                             <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Aadhaar</th>
                             <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Age/Sex</th>
                             <th className="px-6 py-4 text-right font-bold text-slate-600 uppercase">Actions</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                         {(searchQuery ? searchResults : patients).length === 0 ? (
                             <tr><td colSpan="6" className="p-8 text-center text-slate-400">No patients found.</td></tr>
                         ) : (searchQuery ? searchResults : patients).map(p => (
                             <tr key={p.id} onClick={() => openPatientProfile(p)} className="hover:bg-blue-50 cursor-pointer transition">
                                 <td className="px-6 py-4 font-mono font-medium text-blue-600">{p.uhid || 'N/A'}</td>
                                 <td className="px-6 py-4 font-bold text-slate-800">{p.name}</td>
                                 <td className="px-6 py-4 text-slate-600">{p.phone}</td>
                                 <td className="px-6 py-4 text-slate-600">{p.aadhaar || '-'}</td>
                                 <td className="px-6 py-4 text-slate-600">{p.age} / {p.sex}</td>
                                 <td className="px-6 py-4 text-right">
                                     <button className="text-blue-600 hover:text-blue-800 font-bold text-xs bg-blue-100 px-3 py-1 rounded-full">
                                         View Profile
                                     </button>
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
         </div>
      )}
    </div>
  );
};

// --- DOCTOR VIEW ---

const DoctorView = ({ user, currentDoctor, logo, prescriptionLogo, clinicSettings }) => {
  const [patients, setPatients] = useState([]);
  const [allConsultations, setAllConsultations] = useState([]);
  const [doctors, setDoctors] = useState([]); // Needed for Previewing history of other doctors
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeView, setActiveView] = useState('dashboard'); // Default to Dashboard
  const [isPreviewMode, setIsPreviewMode] = useState(false); 
  const [showSettings, setShowSettings] = useState(false);
  const [myAvailability, setMyAvailability] = useState(currentDoctor.availability || {});
  
  // Dashboard Filters
  const [filterType, setFilterType] = useState('today'); 
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Password Change
  const [newPassword, setNewPassword] = useState('');
  
  // Patient Profile Viewing
  const [viewingProfile, setViewingProfile] = useState(null);
  const [viewingProfileHistory, setViewingProfileHistory] = useState([]);
  const [viewingProfilePrescription, setViewingProfilePrescription] = useState(null);

  const [clinicalData, setClinicalData] = useState({ chiefComplaint: '', history: '', examFindings: '', provisionalDiagnosis: '', prevInvestigations: '', advisedInvestigations: '', medications: '', followUp: '' });

  useEffect(() => {
    if (!user) return;
    const unsubDocs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'), (snap) => setDoctors(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'consultations');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllConsultations(data);
      const myPatients = data.filter(d => d.doctorId === currentDoctor.id);
      myPatients.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setPatients(myPatients);
    });
    return () => { unsubscribe(); unsubDocs(); };
  }, [user, currentDoctor]);

  const handleStartConsult = (patient) => {
    setSelectedPatient(patient);
    setIsPreviewMode(patient.status === 'completed');
    if (patient.clinicalData) setClinicalData(patient.clinicalData);
    else setClinicalData({ chiefComplaint: '', history: '', examFindings: '', provisionalDiagnosis: '', prevInvestigations: '', advisedInvestigations: '', medications: '', followUp: '' });
    setActiveView('consult');
  };
  
  const handleViewProfile = (patientData) => {
      const history = allConsultations.filter(c => 
          c.uhid === patientData.uhid || 
          (c.name === patientData.name && c.phone === patientData.phone)
      );
      history.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setViewingProfileHistory(history);
      setViewingProfile(patientData);
  };

  const handleSaveConsult = async (status = 'completed') => {
    if (!selectedPatient) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'consultations', selectedPatient.id);
      await updateDoc(ref, { clinicalData, status, completedAt: serverTimestamp() });
      
      if (status === 'completed') {
          setIsPreviewMode(true);
          
          setTimeout(() => {
              if (confirm("Consultation Finalized.\n\nSTEP 1: An email draft will open. Please ATTACH the prescription PDF to it.\nSTEP 2: The Print window will open. Save as PDF to your device.\n\nProceed?")) {
                 // ... email logic ...
                 setTimeout(() => window.print(), 1000);
              }
          }, 500);
      } else {
          alert("Draft Saved Successfully");
      }
    } catch (err) { console.error(err); alert("Error saving data"); }
  };

  const handleUpdateSettings = async () => {
      try {
          const updateData = { availability: myAvailability };
          if (newPassword) updateData.password = newPassword;
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'doctors', currentDoctor.id), updateData);
          alert("Settings updated!"); setShowSettings(false);
      } catch(e) { console.error(e); alert("Failed to update"); }
  };
  
  if (showSettings) return (
      <div className="max-w-4xl mx-auto p-8">
          <button onClick={() => setShowSettings(false)} className="mb-4 text-slate-600 flex items-center gap-1 font-bold hover:text-blue-600">&larr; Back to Dashboard</button>
          <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-800"><Settings className="text-blue-600"/> Doctor Settings</h2>
              
              <div className="mb-8 border-b border-slate-100 pb-8">
                 <h3 className="font-bold text-lg mb-4 text-slate-600">Change Password</h3>
                 <input type="text" placeholder="Enter new password" className="w-full border p-3 rounded-lg" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                 <p className="text-xs text-gray-400 mt-2">Leave blank to keep current password.</p>
             </div>

              <h3 className="font-bold text-lg mb-4 text-slate-600">Availability</h3>
             <AvailabilityEditor availability={myAvailability} onChange={setMyAvailability} />
              
              <div className="mt-6 flex justify-end"><button onClick={handleUpdateSettings} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:scale-105 transition-transform">Save Changes</button></div>
          </div>
      </div>
  );

  const filteredPatients = patients.filter(p => {
      const pDate = p.createdAt ? new Date(p.createdAt.seconds * 1000) : new Date();
      const today = new Date();
      today.setHours(0,0,0,0);
      
      let dateMatch = true;
      if (filterType === 'today') dateMatch = pDate >= today;
      if (filterType === '7days') { const d = new Date(); d.setDate(d.getDate()-7); dateMatch = pDate >= d; }
      if (filterType === '30days') { const d = new Date(); d.setDate(d.getDate()-30); dateMatch = pDate >= d; }
      if (filterType === 'custom' && customRange.start && customRange.end) {
          dateMatch = pDate >= new Date(customRange.start) && pDate <= new Date(customRange.end);
      }

      const statusMatch = filterStatus === 'all' || p.status === filterStatus;
      return dateMatch && statusMatch;
  });

  if (activeView === 'dashboard') {
      const totalPending = filteredPatients.filter(p => p.status === 'pending').length;
      const totalCompleted = filteredPatients.filter(p => p.status === 'completed').length;

      return (
        <div className="max-w-7xl mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
               <div>
                  <h2 className="text-3xl font-bold text-slate-800">Hello, Dr. {currentDoctor.name}</h2>
                   <p className="text-slate-500">Overview</p>
               </div>
               <div className="flex gap-3">
                   <button onClick={() => setActiveView('list')} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-blue-700 transition font-bold"><Calendar size={18}/> View All Patients</button>
                   <button onClick={() => setShowSettings(true)} className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-4 py-3 rounded-xl hover:bg-slate-50 shadow-sm font-semibold transition"><Settings size={18}/></button>
               </div>
           </div>

            {/* FILTERS */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex flex-wrap gap-4 items-end">
               <div>
                   <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Date Range</label>
                   <select className="border p-2 rounded-lg text-sm bg-slate-50" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                       <option value="today">Today</option>
                       <option value="7days">Last 7 Days</option>
                       <option value="30days">Last 30 Days</option>
                       <option value="custom">Custom Range</option>
                   </select>
               </div>
               {filterType === 'custom' && (
                   <div className="flex gap-2">
                       <div><label className="text-xs font-bold text-slate-500 uppercase block mb-1">Start</label><input type="date" className="border p-2 rounded-lg text-sm" value={customRange.start} onChange={e => setCustomRange({...customRange, start: e.target.value})} /></div>
                       <div><label className="text-xs font-bold text-slate-500 uppercase block mb-1">End</label><input type="date" className="border p-2 rounded-lg text-sm" value={customRange.end} onChange={e => setCustomRange({...customRange, end: e.target.value})} /></div>
                   </div>
                )}
               <div>
                   <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Status</label>
                   <select className="border p-2 rounded-lg text-sm bg-slate-50" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                       <option value="all">All</option>
                       <option value="pending">Pending</option>
                       <option value="completed">Completed</option>
                   </select>
               </div>
           </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
               <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-xl shadow-blue-500/20">
                    <div className="flex justify-between items-start"><div><p className="text-xs font-bold uppercase opacity-80 mb-1">Total Patients (Filtered)</p><h3 className="text-4xl font-bold">{filteredPatients.length}</h3></div><User className="text-white/20" size={40}/></div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                   <div className="flex justify-between items-start"><div><p className="text-xs font-bold uppercase text-amber-600 mb-1">Pending</p><h3 className="text-4xl font-bold text-slate-800">{totalPending}</h3></div><Clock className="text-amber-100" size={40}/></div>
               </div>
               <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                   <div className="flex justify-between items-start"><div><p className="text-xs font-bold uppercase text-green-600 mb-1">Completed</p><h3 className="text-4xl font-bold text-slate-800">{totalCompleted}</h3></div><CheckCircle className="text-green-100" size={40}/></div>
               </div>
           </div>

            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
               <div className="flex justify-between items-center mb-6"><h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Calendar className="text-blue-500"/> Filtered List</h3></div>
                  {filteredPatients.length === 0 ? <div className="text-center py-10 text-slate-400">No appointments found for this filter.</div> : (
                   <div className="space-y-4">
                       {filteredPatients.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 transition cursor-pointer" onClick={() => handleStartConsult(p)}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-2 h-12 rounded-full ${p.status === 'completed' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                    <div><h4 className="font-bold text-slate-800">{p.name}</h4><p className="text-xs text-slate-500">{formatDate(p.createdAt?.seconds)}</p></div>
                                </div>
                                <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase hover:bg-blue-100">{p.status === 'completed' ? 'View' : 'Start'}</button>
                           </div>
                       ))}
                   </div>
                )}
           </div>
        </div>
      );
  }
  
  if (viewingProfile) {
      return (
          <div className="max-w-7xl mx-auto p-4">
               {viewingProfilePrescription && (
                   <PrescriptionPreview 
                        patient={viewingProfilePrescription} 
                        doctor={doctors.find(d => d.id === viewingProfilePrescription.doctorId) || currentDoctor} 
                        clinicalData={viewingProfilePrescription.clinicalData}
                        onClose={() => setViewingProfilePrescription(null)}
                        onPrint={() => window.print()}
                        readOnly={true}
                        logo={prescriptionLogo}
                        clinicSettings={clinicSettings}
                   />
               )}
               <PatientProfile 
                  patient={viewingProfile} 
                  history={viewingProfileHistory} 
                  onClose={() => setViewingProfile(null)} 
                  onViewPrescription={(consult) => setViewingProfilePrescription(consult)}
               />
          </div>
      );
  }

  if (activeView === 'list') return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8"><button onClick={() => setActiveView('dashboard')} className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-bold transition"><LayoutDashboard size={20}/> Back to Dashboard</button><h2 className="text-2xl font-bold text-slate-800">All Patients List</h2></div>
        
        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-xl">
            <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">UHID</th>
                        <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Name</th>
                        <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Mobile</th>
                        <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Visit Date</th>
                        <th className="px-6 py-4 text-left font-bold text-slate-600 uppercase">Status</th>
                        <th className="px-6 py-4 text-right font-bold text-slate-600 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {patients.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 font-mono text-blue-600 font-medium">{p.uhid || 'N/A'}</td>
                            <td className="px-6 py-4 font-bold text-slate-800">{p.name}</td>
                            <td className="px-6 py-4 text-slate-600">{p.phone}</td>
                            <td className="px-6 py-4 text-slate-600">{formatDate(p.createdAt?.seconds)}</td>
                            <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-[10px] uppercase border ${p.status === 'completed' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>{p.status}</span></td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                <button onClick={() => handleViewProfile(p)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg" title="View History"><History size={16}/></button>
                                <button onClick={() => handleStartConsult(p)} className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold text-xs flex items-center gap-1">
                                    {p.status === 'completed' ? <><Eye size={16}/> View</> : <><Pencil size={16}/> Consult</>}
                                </button>
                            </td>
                        </tr>
                    ))}
                    {patients.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-slate-400">No patients found.</td></tr>}
                </tbody>
            </table>
        </div>
      </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4">
      {isPreviewMode && selectedPatient && (
       <PrescriptionPreview 
           patient={selectedPatient} 
           doctor={currentDoctor} 
           clinicalData={clinicalData} 
           onClose={() => setActiveView('list')} 
           onPrint={() => window.print()} 
           onEdit={selectedPatient.status === 'completed' ? null : () => setIsPreviewMode(false)} 
           readOnly={selectedPatient.status === 'completed'} 
           logo={prescriptionLogo} 
           clinicSettings={clinicSettings} 
        />
      )}
      <div className={`${isPreviewMode ? 'hidden' : 'block'} print:hidden`}>
          <div className="flex justify-between items-center mb-6"><button onClick={() => setActiveView('list')} className="text-slate-500 font-bold hover:text-blue-600 flex items-center gap-2 transition">&larr; Back to Patient List</button><a href={selectedPatient.meetingLink} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white px-6 py-2 rounded-full flex items-center gap-2 font-bold shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:scale-105 transition"><Video size={18}/> Join Video Room</a></div>
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden p-8 grid grid-cols-1 lg:grid-cols-2 gap-10 border border-slate-100">
             <div className="space-y-6">
               <div className="flex justify-between items-center border-b pb-4">
                   <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2"><Activity className="text-blue-500"/> Clinical Findings</h3>
                   <button onClick={() => handleViewProfile(selectedPatient)} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"><History size={14}/> View History</button>
               </div>
               
               {selectedPatient.chronicConditions && <div className="bg-amber-50 p-4 rounded-xl border border-amber-100"><label className="block text-xs font-bold text-amber-700 uppercase mb-1">Reception Notes / History</label><p className="text-sm text-slate-700">{selectedPatient.chronicConditions}</p></div>}
               
               {/* Doctor View: Reports Section */}
               {selectedPatient.reports && selectedPatient.reports.length > 0 && (
                   <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                       <h3 className="font-bold text-purple-800 flex items-center gap-2 mb-2"><FileText size={18}/> Patient Reports</h3>
                       <div className="flex flex-wrap gap-2">
                           {selectedPatient.reports.map((report, idx) => (
                                <a key={idx} href={report.data} download={report.name} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-purple-200 text-sm font-bold text-purple-700 hover:bg-purple-100 transition shadow-sm">
                                    <FileText size={14}/> {report.name}
                                 </a>
                           ))}
                       </div>
                   </div>
               )}

               <div className="space-y-4">
                  {['Chief Complaints', 'History of Present Illness', 'Examination Findings', 'Provisional Diagnosis'].map((label, i) => (
                      <div key={i}>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">{label}</label>
                          <textarea rows={i===3 ? 1 : 2} className="w-full border-2 border-slate-100 p-3 rounded-xl bg-slate-50/50 focus:bg-white focus:border-blue-400 outline-none transition resize-none" 
                             value={i===0?clinicalData.chiefComplaint:i===1?clinicalData.history:i===2?clinicalData.examFindings:clinicalData.provisionalDiagnosis}
                             onChange={e => setClinicalData({...clinicalData, [i===0?'chiefComplaint':i===1?'history':i===2?'examFindings':'provisionalDiagnosis']: e.target.value})} />
                      </div>
                   ))}
               </div>
            </div>
             <div className="space-y-6">
               <h3 className="font-bold text-xl border-b pb-4 text-slate-800 flex items-center gap-2"><Pill className="text-blue-500"/> Orders & Prescription</h3>
               <div className="space-y-4">
                  {['Previous Investigations', 'Investigations Advised', 'Medications (Rx)', 'Advice / Follow Up'].map((label, i) => (
                      <div key={i}>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">{label}</label>
                          <textarea rows={i===2 ? 6 : 2} className={`w-full border-2 border-slate-100 p-3 rounded-xl bg-slate-50/50 focus:bg-white focus:border-blue-400 outline-none transition resize-none ${i===2 ? 'font-mono text-sm' : ''}`}
                             placeholder={i===2 ? 'Tab. Name - Dose - Frequency - Duration' : ''}
                             value={i===0?clinicalData.prevInvestigations:i===1?clinicalData.advisedInvestigations:i===2?clinicalData.medications:clinicalData.followUp}
                             onChange={e => setClinicalData({...clinicalData, [i===0?'prevInvestigations':i===1?'advisedInvestigations':i===2?'medications':'followUp']: e.target.value})} />
                      </div>
                   ))}
               </div>
               <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                  <button onClick={() => handleSaveConsult('pending')} className="px-6 py-3 border-2 border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition">Save Draft</button>
                   <button onClick={() => handleSaveConsult('completed')} className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-blue-500/30 hover:scale-105 transition-transform flex items-center gap-2"><CheckCircle size={18}/> Finalize & Print</button>
               </div>
            </div>
          </div>
      </div>
    </div>
  );
};

// --- LOGIN ---

const LoginScreen = ({ onLogin, logo, clinicSettings }) => {
  const [role, setRole] = useState('doctor'); 
  const [creds, setCreds] = useState({ id: '', password: '' });
  const [doctors, setDoctors] = useState([]);
  const [receptionists, setReceptionists] = useState([]);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const dSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'doctors'));
        const rSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'receptionists'));
        setDoctors(dSnap.docs.map(d => ({id: d.id, ...d.data()})));
        setReceptionists(rSnap.docs.map(r => ({id: r.id, ...r.data()})));
      } catch (error) { console.error("Error fetching users:", error); }
    };
    fetchUsers();
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    
    if (role === 'admin') {
      if (creds.password === 'admin123') onLogin({ role: 'admin', name: 'Master Administrator' });
      else setLoginError("Invalid Admin Password");
    } else if (role === 'doctor') {
      const doc = doctors.find(d => d.id === creds.id);
      if (doc && doc.password === creds.password) onLogin({ role: 'doctor', ...doc });
      else setLoginError("Invalid Credentials");
    } else if (role === 'reception') {
      const rec = receptionists.find(r => r.id === creds.id);
      if (rec && rec.password === creds.password) onLogin({ role: 'reception', ...rec });
      else setLoginError("Invalid Credentials");
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 font-sans">
       <div className="bg-white p-10 rounded-3xl shadow-2xl border border-blue-50 w-full max-w-md">
         <div className="text-center mb-10">
             <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <img src={logo || DEFAULT_LOGO} alt="Clinic Logo" className="w-full h-full object-contain" />
            </div>
             <h1 className="text-2xl font-black text-blue-900 tracking-wide uppercase">{clinicSettings?.name || DEFAULT_CLINIC_DETAILS.name}</h1>
             <p className="text-blue-400 mt-2 font-medium tracking-widest text-xs uppercase">Secure Access Portal</p>
         </div>
         
         <div className="flex mb-8 bg-blue-50 p-1 rounded-xl">
            {['admin', 'doctor', 'reception'].map(r => (
                <button key={r} onClick={() => {setRole(r); setLoginError('')}} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${role === r ? 'bg-white text-blue-600 shadow-md' : 'text-blue-400 hover:text-blue-600'}`}>{r}</button>
             ))}
         </div>

         {loginError && (
            <div className="mb-6 bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm font-medium">
               <AlertCircle size={16}/> {loginError}
           </div>
         )}

         <form onSubmit={handleLogin} className="space-y-6">
           {role === 'admin' && (
               <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase ml-1">Admin Access Key</label>
                   <input type="password" required className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none transition" placeholder="Enter Password" onChange={e => setCreds({...creds, password: e.target.value})} />
               </div>
           )}
           {role === 'doctor' && (
              <>
               <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase ml-1">Select Profile</label>
                   <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 outline-none focus:border-blue-500 transition" onChange={e => setCreds({...creds, id: e.target.value})}><option value="">-- Choose Doctor --</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
               </div>
               <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
                   <input type="password" required className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none transition" placeholder="Enter Password" onChange={e => setCreds({...creds, password: e.target.value})} />
               </div>
              </>
           )}
           {role === 'reception' && (
              <>
               <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase ml-1">Select User</label>
                   <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 outline-none focus:border-blue-500 transition" onChange={e => setCreds({...creds, id: e.target.value})}><option value="">-- Choose Receptionist --</option>{receptionists.map(r => <option key={r.id} value={r.id}>{r.username}</option>)}</select>
               </div>
               <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
                   <input type="password" required className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 outline-none transition" placeholder="Enter Password" onChange={e => setCreds({...creds, password: e.target.value})} />
               </div>
              </>
           )}
           <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold shadow-xl shadow-blue-200 transition-all transform hover:scale-[1.02] uppercase tracking-wide text-sm mt-4">Login to Dashboard</button>
         </form>
       </div>
    </div>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('patnam_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });
  
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [appLogo, setAppLogo] = useState(DEFAULT_LOGO);
  const [prescriptionLogo, setPrescriptionLogo] = useState(DEFAULT_LOGO);
  const [clinicSettings, setClinicSettings] = useState(DEFAULT_CLINIC_DETAILS);

  useEffect(() => {
    const initAuth = async () => { 
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token); 
        } else {
            await signInAnonymously(auth); 
        }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, u => setFirebaseUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('patnam_user', JSON.stringify(currentUser));
    else localStorage.removeItem('patnam_user');
  }, [currentUser]);

  useEffect(() => {
    if (!firebaseUser) return;
    const fetchLogo = async () => {
        try {
            const docSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'config'));
            if (docSnap.exists()) {
                const data = docSnap.data();
               if(data.appLogo) setAppLogo(data.appLogo);
               if(data.prescriptionLogo) setPrescriptionLogo(data.prescriptionLogo);
               if(data.clinicDetails) setClinicSettings(data.clinicDetails);
            }
        } catch (e) { console.error("Logo fetch error", e); }
    };
    fetchLogo();
  }, [firebaseUser]);

  if (!firebaseUser) return <div className="min-h-screen flex items-center justify-center bg-white"><div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600"></div></div>;
  if (!currentUser) return <LoginScreen onLogin={setCurrentUser} logo={appLogo} clinicSettings={clinicSettings} />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header userRole={currentUser.role} userName={currentUser.name || currentUser.username} onLogout={() => setCurrentUser(null)} logo={appLogo} clinicSettings={clinicSettings} />
      <main className="py-8 px-4 print:p-0 print:m-0">
       {currentUser.role === 'admin' && <AdminView appLogo={appLogo} setAppLogo={setAppLogo} prescriptionLogo={prescriptionLogo} setPrescriptionLogo={setPrescriptionLogo} clinicSettings={clinicSettings} setClinicSettings={setClinicSettings} />}
       {currentUser.role === 'reception' && <ReceptionistView user={firebaseUser} currentUser={currentUser} logo={appLogo} prescriptionLogo={prescriptionLogo} clinicSettings={clinicSettings} />}
       {currentUser.role === 'doctor' && <DoctorView user={firebaseUser} currentDoctor={currentUser} logo={appLogo} prescriptionLogo={prescriptionLogo} clinicSettings={clinicSettings} />}
      </main>
      <style>{`
        @media print { @page { margin: 0; } body { background: white; } body > *:not(#root) { display: none; } #root > div { min-height: 0; } }
        .animate-fade-in { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
