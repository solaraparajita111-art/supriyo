/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  PhoneOff, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Phone, 
  Search, 
  MoreVertical, 
  History,
  X,
  MessageSquare,
  Calendar,
  Filter,
  ArrowRight,
  LayoutDashboard,
  Clock,
  ChevronRight,
  Trash2,
  Sparkles,
  RefreshCw,
  Lightbulb,
  Download,
  Upload,
  CheckSquare,
  Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { read, utils } from 'xlsx';
import { useStudents } from './hooks/useStudents';
import { Student, RiskLevel, CallOutcome, RiskReason, EngagementType } from './types';
import { analyzeStudentData } from './services/geminiService';

function AIInsightsSection({ students }: { students: Student[] }) {
  const [insights, setInsights] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "Scanning student enrollment records...",
    "Analyzing attendance and communication gaps...",
    "Aggregating dropout risk factors...",
    "Consulting Gemini AI for recovery strategies...",
    "Finalizing your personalized dashboard..."
  ];

  React.useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const getInsights = async () => {
    setIsLoading(true);
    setInsights(null);
    setError(null);
    try {
      const result = await analyzeStudentData(students);
      if (result) {
        setInsights(result);
      } else {
        setError("Could not generate insights. Please try again.");
      }
    } catch (err) {
      setError("AI analysis failed. Check your data or connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="mb-10 rounded-2xl sm:rounded-[2.5rem] bg-indigo-900 p-5 sm:p-8 text-white shadow-2xl shadow-indigo-200">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md">
            <Sparkles className="text-indigo-300" size={20} sm:size={24} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">AI Recovery Insights</h2>
            <p className="text-[10px] sm:text-sm text-indigo-300 font-medium italic">Powered by Gemini AI</p>
          </div>
        </div>
        <button 
          onClick={getInsights}
          disabled={isLoading || students.length === 0}
          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-900 transition-all hover:bg-indigo-50 active:scale-95 disabled:opacity-50"
        >
          {isLoading ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {insights ? 'Refresh Insights' : 'Analyze Data'}
        </button>
      </div>

      {!insights && !isLoading && !error && (
        <div className="flex flex-col items-center justify-center py-12 text-center text-indigo-200/60 border border-dashed border-white/10 rounded-3xl">
          <Lightbulb size={40} className="mb-4 opacity-30" />
          <p className="max-w-xs font-medium">Click analyze to get automated recommendations for at-risk students.</p>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-8">
          <div className="relative">
            <div className="h-20 w-20 animate-pulse rounded-full bg-indigo-500/20" />
            <RefreshCw 
              className="absolute left-1/2 top-1/2 -ml-3 -mt-3 animate-spin text-indigo-400" 
              size={24} 
            />
            <div className="absolute inset-0 animate-ping rounded-full border border-indigo-400/30" />
          </div>
          
          <div className="w-full max-w-sm space-y-4">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">Analysis Progress</p>
                <div className="h-6 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p 
                      key={loadingStep}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-sm font-medium text-white"
                    >
                      {loadingMessages[loadingStep]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
              <p className="text-xl font-black text-indigo-300">
                {Math.round(((loadingStep + 1) / loadingMessages.length) * 100)}%
              </p>
            </div>
            
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                initial={{ width: "0%" }}
                animate={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-6 text-center text-red-200">
          <p className="font-bold">{error}</p>
        </div>
      )}

      {insights && !isLoading && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <div className="space-y-6">
            <div className="rounded-3xl bg-white/5 p-6 border border-white/10">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-indigo-300">
                <AlertTriangle size={16} />
                High Risk Attention Required
              </h3>
              <div className="space-y-3">
                {insights.highRiskStudents.map((s: any, idx: number) => (
                  <div key={idx} className="rounded-2xl bg-white/10 p-4 border border-white/5 hover:bg-white/15 transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-white">{s.name}</p>
                      <span className="text-[10px] font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full uppercase">{s.reason}</span>
                    </div>
                    <p className="text-xs text-indigo-100/70 italic">Strategy: {s.action}</p>
                  </div>
                ))}
                {insights.highRiskStudents.length === 0 && (
                  <p className="text-sm text-indigo-300/60 italic">No immediate high-risk alerts identified.</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-indigo-950/40 p-6 border border-white/5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-emerald-300">
                <LayoutDashboard size={16} />
                Trend Analysis & Strategic Advice
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase mb-2">Patterns Spotted</h4>
                  <ul className="space-y-1.5">
                    {insights.generalTrends.map((t: string, idx: number) => (
                      <li key={idx} className="flex gap-2 text-sm text-indigo-100">
                        <span className="text-indigo-500 mt-1">•</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase mb-2">Growth Strategy</h4>
                  <ul className="space-y-1.5">
                    {insights.strategicAdvice.map((a: string, idx: number) => (
                      <li key={idx} className="flex gap-2 text-sm text-indigo-100">
                        <span className="text-emerald-500 mt-1">→</span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}

export default function App() {
  const { students, addStudent, bulkAddStudents, updateStudent, deleteStudent, bulkUpdate, bulkDelete, logCall, bulkLogCall, isLoaded } = useStudents();
  
  const [view, setView] = useState<'dashboard' | 'activity'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<RiskLevel | 'ALL'>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = utils.sheet_to_json(ws);
        
        const formattedStudents = data.map((row: any) => {
          // Helper to find a value by flexible key lookup
          const findValue = (keys: string[]) => {
            const rowKeys = Object.keys(row);
            for (const key of keys) {
              // Try exact match
              if (row[key] !== undefined) return row[key];
              // Try case-insensitive and trimmed match
              const match = rowKeys.find(rk => 
                rk.toLowerCase().trim() === key.toLowerCase().trim()
              );
              if (match) return row[match];
            }
            // Fallback: try partial matches for common headers
            if (keys.includes('Name')) {
              const partialMatch = rowKeys.find(rk => 
                rk.toLowerCase().includes('name') || rk.toLowerCase().includes('candidate')
              );
              if (partialMatch) return row[partialMatch];
            }
            if (keys.includes('Phone')) {
              const partialMatch = rowKeys.find(rk => 
                rk.toLowerCase().includes('phone') || rk.toLowerCase().includes('mobile') || rk.toLowerCase().includes('contact')
              );
              if (partialMatch) return row[partialMatch];
            }
            return undefined;
          };

          return {
            name: findValue(['Name', 'Full Name', 'Student Name', 'Candidate Member']) || 'Unknown',
            id: String(findValue(['ID', 'Register ID', 'Roll No']) || crypto.randomUUID()),
            phone: String(findValue(['Phone', 'Mobile', 'Contact No']) || ''),
            fatherName: findValue(['Father Name', 'S/O', 'Guardian Name']) || '',
            fatherPhone: findValue(['Father Phone', 'Father Mobile', 'Emergency Contact']) || '',
            traineeCode: findValue(['Trainee Code', 'TC', 'Student Code']) || '',
            courseName: findValue(['Course', 'Course Name', 'Stream']) || 'General',
            riskLevel: 'LOW' as RiskLevel,
            status: (String(findValue(['Status']) || 'ACTIVE')).toUpperCase() as any,
            reasons: [],
          };
        });

        if (formattedStudents.length > 0) {
          bulkAddStudents(formattedStudents);
          // Optional: simple toast or notification
        }
      } catch (err) {
        console.error("Failed to parse file", err);
      }
    };
    reader.readAsBinaryString(file);
    if (e.target) e.target.value = ''; // Reset input
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setIsBulkDeleting(false);
  };

  // Stats calculations
  const stats = useMemo(() => {
    const highRisk = students.filter(s => s.riskLevel === 'HIGH').length;
    const nonResponsive = students.filter(s => s.unansweredCalls > 0).length;
    const readyToRecover = students.filter(s => s.unansweredCalls >= 3).length;
    return { highRisk, nonResponsive, readyToRecover, total: students.length };
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.phone.includes(searchQuery) ||
                          s.fatherName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.traineeCode?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRisk = filterRisk === 'ALL' || s.riskLevel === filterRisk;
      return matchesSearch && matchesRisk;
    });
  }, [students, searchQuery, filterRisk]);

  const handleDelete = (id: string) => {
    deleteStudent(id);
    setSelectedIds(prev => prev.filter(i => i !== id));
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    bulkDelete([...selectedIds]);
    setSelectedIds([]);
    setIsBulkDeleting(false);
  };

  const toggleSelectAll = () => {
    const filteredIds = filteredStudents.map(s => s.id);
    const allInFilteredSelected = filteredIds.every(id => selectedIds.includes(id));

    if (allInFilteredSelected) {
      setSelectedIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const isAllSelected = filteredStudents.length > 0 && filteredStudents.every(s => selectedIds.includes(s.id));
  const hasSomeSelected = filteredStudents.some(s => selectedIds.includes(s.id));

  const exportToCSV = () => {
    const headers = ["ID", "Trainee Code", "Name", "Father Name", "Phone", "Father Phone", "Course", "Risk Level", "Status", "Unanswered Calls", "Last Contacted", "Reasons"];
    const rows = filteredStudents.map(s => [
      s.id,
      s.traineeCode || "",
      s.name,
      s.fatherName || "",
      s.phone,
      s.fatherPhone || "",
      s.courseName,
      s.riskLevel,
      s.status,
      s.unansweredCalls,
      s.lastContactedAt || "Never",
      s.reasons.join("; ")
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `student_recovery_data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-md md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Users size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Institute Tracker</h1>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Student Follow-up & Recovery</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center bg-slate-100 rounded-full p-1 self-center">
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${view === 'dashboard' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>
              <button 
                onClick={() => setView('activity')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${view === 'activity' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Clock size={16} />
                Daily Activity
              </button>
            </nav>
            <button 
              onClick={exportToCSV}
              className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-95"
            >
              <Download size={18} />
              Export
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-95"
            >
              <Upload size={18} />
              Import
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept=".xlsx, .xls, .csv" 
              />
            </button>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-800 active:scale-95"
              id="add-student-btn"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Add Student</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center bg-white border border-slate-200 shadow-2xl rounded-full p-1.5 ring-4 ring-slate-900/5">
        <button 
          onClick={() => setView('dashboard')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all ${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          <LayoutDashboard size={18} />
          {view === 'dashboard' && <span>Dashboard</span>}
        </button>
        <button 
          onClick={() => setView('activity')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all ${view === 'activity' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          <Clock size={18} />
          {view === 'activity' && <span>Activity</span>}
        </button>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        {view === 'dashboard' ? (
          <>
            {/* Dashboard Stats - prioritized at the top */}
            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" id="stats-dashboard">
              <StatCard 
                label="Total Students" 
                value={stats.total} 
                icon={<Users className="text-blue-600" />} 
                color="bg-blue-50"
              />
              <StatCard 
                label="High Risk Level" 
                value={stats.highRisk} 
                icon={<AlertTriangle className="text-red-600" />} 
                color="bg-red-50"
                alert={stats.highRisk > 0}
              />
              <StatCard 
                label="Non-Responsive" 
                value={stats.nonResponsive} 
                icon={<PhoneOff className="text-orange-600" />} 
                color="bg-orange-50"
              />
              <StatCard 
                label="Ready for Recovery" 
                value={stats.readyToRecover} 
                icon={<CheckCircle2 className="text-emerald-600" />} 
                color="bg-emerald-50"
              />
            </section>

            {/* AI Insights Dashboard */}
            <AIInsightsSection students={students} />

            {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none ring-indigo-500/20 transition-all focus:ring-4"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <Filter size={16} className="text-slate-400" />
            {(['ALL', 'LOW', 'MEDIUM', 'HIGH'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setFilterRisk(r)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  filterRisk === r 
                    ? 'bg-slate-900 text-white' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Selection Info */}
        <div className="mb-4 flex items-center justify-between px-2">
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleSelectAll}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                isAllSelected 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {isAllSelected ? <CheckSquare size={16} /> : <Square size={16} />}
              {isAllSelected ? 'Deselect All' : 'Select All'}
            </button>
            {selectedIds.length > 0 && (
              <p className="text-sm font-medium text-slate-500 animate-in fade-in slide-in-from-left-2">
                <span className="font-bold text-indigo-600">{selectedIds.length}</span> students selected
              </p>
            )}
          </div>
          <p className="text-sm font-medium text-slate-400">
            Showing <span className="font-bold text-slate-600">{filteredStudents.length}</span> students
          </p>
        </div>

        {/* Student List */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" id="student-grid">
          <AnimatePresence mode="popLayout">
            {filteredStudents.map((student) => (
              <StudentCard 
                key={student.id} 
                student={student} 
                isSelected={selectedIds.includes(student.id)}
                onToggleSelect={() => toggleSelect(student.id)}
                onLogCall={(outcome, note, engagement) => logCall(student.id, outcome, note, engagement)}
                onViewDetails={() => setSelectedStudent(student)}
                onDelete={() => handleDelete(student.id)}
              />
            ))}
          </AnimatePresence>
          {filteredStudents.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400">
              <Users size={48} className="mb-4 opacity-20" />
              <p className="font-medium">No students found matching your filters.</p>
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="mt-4 text-sm font-semibold text-indigo-600 hover:underline"
              >
                Add your first student
              </button>
            </div>
          )}
        </div>

        {/* Bulk Action Tray */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
            >
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 rounded-3xl bg-slate-900 px-6 py-4 text-white shadow-2xl w-[90vw] sm:w-auto">
                <div className="flex items-center gap-3 pr-0 sm:pr-6 border-b sm:border-b-0 sm:border-r border-white/10 pb-3 sm:pb-0 w-full sm:w-auto justify-center sm:justify-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-xs font-black">
                    {selectedIds.length}
                  </div>
                  <p className="text-sm font-bold">Selected</p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button 
                    onClick={() => {
                      bulkLogCall(selectedIds, 'WILL_COME', 'Bulk marked as WILL COME');
                      clearSelection();
                    }}
                    className="flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 whitespace-nowrap"
                  >
                    <CheckCircle2 size={16} />
                    <span className="hidden sm:inline">Mark Will Come</span>
                    <span className="sm:hidden">Recover</span>
                  </button>

                  <div className="group relative flex-1 sm:flex-none">
                    <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-xs font-bold text-indigo-300 hover:bg-white/10 whitespace-nowrap">
                      <AlertTriangle size={16} />
                      Reason
                    </button>
                    <div className="invisible absolute bottom-full left-1/2 sm:left-0 -translate-x-1/2 sm:translate-x-0 mb-2 w-48 rounded-2xl bg-white p-2 shadow-2xl group-hover:visible translate-y-2 group-hover:translate-y-0 transition-all opacity-0 group-hover:opacity-100 z-50">
                      {(Object.keys(RISK_REASON_LABELS) as RiskReason[]).map(reason => (
                        <button
                          key={reason}
                          onClick={() => {
                            bulkUpdate(selectedIds, { reasons: [reason] });
                            clearSelection();
                          }}
                          className="w-full rounded-xl px-4 py-2 text-left text-xs font-bold text-slate-600 hover:bg-slate-50"
                        >
                          {RISK_REASON_LABELS[reason]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-1 sm:flex-none items-center justify-center gap-1">
                  {isBulkDeleting ? (
                    <div className="flex items-center gap-1 animate-in fade-in slide-in-from-right-2">
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           handleBulkDelete();
                         }}
                         className="rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-red-700"
                       >
                         Confirm
                       </button>
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           setIsBulkDeleting(false);
                         }}
                         className="rounded-lg bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-white/20"
                       >
                         X
                       </button>
                    </div>
                  ) : (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsBulkDeleting(true);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 size={16} />
                      <span className="sm:inline hidden">Delete</span>
                    </button>
                  )}
                  </div>

                  <button 
                    onClick={clearSelection}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:bg-white/10"
                    title="Clear Selection"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    ) : (
      <DailyActivityLog students={students} />
    )}
  </main>

      {/* Modals */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddStudentModal 
            onClose={() => setIsAddModalOpen(false)} 
            onAdd={addStudent} 
          />
        )}
        {selectedStudent && (
          <StudentDetailsModal 
            student={selectedStudent} 
            onClose={() => setSelectedStudent(null)}
            onUpdate={updateStudent}
            onDelete={handleDelete}
            onLogCall={logCall}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const RISK_REASON_LABELS: Record<RiskReason, string> = {
  FINANCIAL: 'Financial Issue',
  FAMILY: 'Family Problem',
  INTEREST: 'Lost Interest',
  DISTANCE: 'Distance/Travel',
  HEALTH: 'Health Issue',
  OTHER: 'Other Reasons'
};

const ENGAGEMENT_LABELS: Record<EngagementType, string> = {
  WELCOME_KIT: 'Welcome Kit Sent',
  ORIENTATION: 'Orientation Session',
  WHATSAPP_ADD: 'Added to Groups',
  STUDY_MATERIAL: 'Materials Shared',
  COUNSELING: 'Pre-study Counseling'
};

function DailyActivityLog({ students }: { students: Student[] }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const allCalls = useMemo(() => {
    return students.flatMap(s => s.history.map(h => ({ ...h, studentName: s.name, studentPhone: s.phone })))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [students]);

  const filteredByDateCalls = allCalls.filter(c => {
    const callDate = new Date(c.timestamp).toISOString().split('T')[0];
    return callDate === selectedDate;
  });

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Activity Log</h2>
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-sm">
          <Calendar size={18} className="text-indigo-600" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm font-bold border-none outline-none focus:ring-0 text-slate-700 cursor-pointer"
          />
          {!isToday && (
            <button 
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
              className="text-[10px] font-black uppercase text-indigo-600 hover:text-indigo-800"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        {/* Daily Summary and Recent Notes - Appears first on mobile */}
        <div className="space-y-6 md:order-2">
          <div className="rounded-2xl sm:rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-200">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider opacity-60">
              {isToday ? 'Today\'s' : new Date(selectedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-4 sm:space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-80">Total Contacts</span>
                <span className="text-xl font-bold">{filteredByDateCalls.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-400">Recovered</span>
                <span className="text-xl font-bold text-emerald-400">
                  {filteredByDateCalls.filter(c => c.outcome === 'WILL_COME').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-indigo-400">Engagements</span>
                <span className="text-xl font-bold text-indigo-400">
                  {filteredByDateCalls.filter(c => c.outcome === 'ENGAGEMENT').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-orange-400">Missed</span>
                <span className="text-xl font-bold text-orange-400">
                  {filteredByDateCalls.filter(c => c.outcome === 'UNANSWERED').length}
                </span>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-1000" 
                  style={{ width: filteredByDateCalls.length > 0 ? `${(filteredByDateCalls.filter(c => c.outcome === 'WILL_COME').length / filteredByDateCalls.length) * 100}%` : '0%' }}
                />
              </div>
              <p className="mt-2 text-[10px] uppercase font-bold tracking-tighter opacity-40">Success rate for this day</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-400">Recent Notes</h3>
            <div className="space-y-4">
              {allCalls.slice(0, 5).map(c => c.note && (
                <div key={c.id} className="border-l-2 border-slate-100 pl-3">
                  <p className="text-xs font-bold text-slate-800">{c.studentName}</p>
                  <p className="text-[10px] text-slate-400">{new Date(c.timestamp).toLocaleDateString()}</p>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">"{c.note}"</p>
                </div>
              ))}
              {allCalls.filter(c => c.note).length === 0 && (
                <p className="text-xs text-slate-400 italic">No notes recorded yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Timeline - Appears second on mobile */}
        <div className="md:col-span-2 space-y-4 md:order-1">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Timeline ({filteredByDateCalls.length})</h3>
          {filteredByDateCalls.length === 0 ? (
            <div className="rounded-2xl sm:rounded-3xl border border-dashed border-slate-200 bg-white p-8 sm:p-12 text-center">
              <Clock size={48} className="mx-auto mb-4 text-slate-200" />
              <p className="text-slate-500 font-medium">No activity logged for this date.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredByDateCalls.map((call) => (
                <div key={call.id} className="flex items-center justify-between rounded-2xl bg-white border border-slate-100 p-4 shadow-sm hover:shadow-md transition-all gap-4">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      call.outcome === 'UNANSWERED' ? 'bg-orange-50 text-orange-600' : 
                      call.outcome === 'WILL_COME' ? 'bg-emerald-50 text-emerald-600' : 
                      call.outcome === 'ENGAGEMENT' ? 'bg-indigo-50 text-indigo-600' :
                      'bg-slate-50 text-slate-600'
                    }`}>
                      {call.outcome === 'UNANSWERED' ? <PhoneOff size={18} /> : 
                       call.outcome === 'ENGAGEMENT' ? <CheckCircle2 size={18} /> :
                       <Phone size={18} />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{call.studentName}</h4>
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[10px] sm:text-xs text-slate-500">
                        <span className="font-bold uppercase text-slate-400">
                          {call.engagementType ? ENGAGEMENT_LABELS[call.engagementType] : call.outcome.replace('_', ' ')}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span>{new Date(call.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {call.note && (
                      <div className="max-w-[100px] sm:max-w-[200px] hidden xs:block">
                        <p className="text-[10px] sm:text-xs text-slate-500 truncate italic">"{call.note}"</p>
                      </div>
                    )}
                    <ChevronRight size={18} className="text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, icon, color, alert }: { label: string, value: number, icon: React.ReactNode, color: string, alert?: boolean }) {
  return (
    <div className={`relative flex flex-col gap-1 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md ${alert ? 'ring-2 ring-red-500 ring-offset-2' : ''}`}>
      <div className={`mb-2 flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="flex items-center gap-2">
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        {alert && <div className="h-2 w-2 animate-ping rounded-full bg-red-500" />}
      </div>
    </div>
  );
}

interface StudentCardProps {
  key?: string;
  student: Student;
  onLogCall: (outcome: CallOutcome, note: string, engagementType?: EngagementType) => void;
  onViewDetails: () => void;
  onDelete: () => void;
  isSelected?: boolean;
  onToggleSelect?: () => void;
}

function StudentCard({ student, onLogCall, onViewDetails, onDelete, isSelected, onToggleSelect }: StudentCardProps) {
  const [isLogging, setIsLogging] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [note, setNote] = useState('');
  const [pendingOutcome, setPendingOutcome] = useState<CallOutcome | null>(null);
  const [selectedEngagement, setSelectedEngagement] = useState<EngagementType | ''>('');

  const riskColors = {
    LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MEDIUM: 'bg-orange-50 text-orange-700 border-orange-200',
    HIGH: 'bg-red-50 text-red-700 border-red-200 animate-pulse',
  };

  const handleCallAction = (outcome: CallOutcome, engagement?: EngagementType) => {
    onLogCall(outcome, note, engagement);
    setNote('');
    setPendingOutcome(null);
    setSelectedEngagement('');
    setIsLogging(false);
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`group relative flex flex-col rounded-3xl border p-6 transition-all hover:shadow-xl hover:shadow-slate-200/50 ${
        isSelected ? 'border-indigo-600 bg-indigo-50/30' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect?.();
            }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-all ${
              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-300 hover:text-slate-400'
            }`}
          >
            <CheckCircle2 size={24} />
          </button>
          <div>
            <span className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${riskColors[student.riskLevel]}`}>
              {student.riskLevel} Risk
            </span>
            <h4 onClick={onViewDetails} className="mt-2 text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer">
              {student.name}
              {student.fatherName && <span className="ml-2 text-sm font-normal text-slate-400 font-sans">(S/O: {student.fatherName})</span>}
            </h4>
            <div className="flex flex-col gap-0.5">
              {student.traineeCode && <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{student.traineeCode}</p>}
              <p className="font-mono text-sm text-slate-500">{student.phone}</p>
              {student.fatherPhone && <p className="font-mono text-[10px] text-slate-400">Father: {student.fatherPhone}</p>}
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          {showConfirmDelete ? (
            <div className="flex items-center gap-1 animate-in slide-in-from-right-2 duration-200">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white hover:bg-red-700"
              >
                Confirm
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowConfirmDelete(false);
                }}
                className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowConfirmDelete(true);
              }}
              className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
              title="Delete Student"
            >
              <Trash2 size={18} />
            </button>
          )}
          <button 
            onClick={onViewDetails}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-900"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {student.reasons.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1">
          {student.reasons.map(reason => (
            <span key={reason} className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 uppercase">
              {RISK_REASON_LABELS[reason as RiskReason] || reason}
            </span>
          ))}
        </div>
      )}

      <div className="mb-4 space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <PhoneOff size={14} />
          <span>Unanswered: <b className={student.unansweredCalls > 2 ? 'text-red-600' : ''}>{student.unansweredCalls}</b></span>
        </div>
        {student.lastContactedAt && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar size={14} />
            <span>Last Call: {new Date(student.lastContactedAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100">
        {!isLogging ? (
          <div className="grid grid-cols-2 gap-2">
            <a 
              href={`tel:${student.phone}`}
              onClick={() => setIsLogging(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 active:scale-95"
            >
              <Phone size={16} />
              Call Now
            </a>
            <button 
               onClick={() => setIsLogging(true)}
               className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-900 transition-all hover:bg-slate-50 active:scale-95"
            >
              <History size={16} />
              Update
            </button>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <input 
              type="text" 
              placeholder="Quick note (optional)..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              autoFocus
            />
            {pendingOutcome ? (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Select Engagement Milestone</label>
                  <select 
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                    value={selectedEngagement}
                    onChange={(e) => setSelectedEngagement(e.target.value as EngagementType)}
                  >
                    <option value="">No specific milestone</option>
                    {Object.entries(ENGAGEMENT_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleCallAction(pendingOutcome, selectedEngagement || undefined)}
                    className="flex-1 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    Confirm Log
                  </button>
                  <button 
                    onClick={() => {
                      setPendingOutcome(null);
                      setSelectedEngagement('');
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <LogButton color="orange" icon={<PhoneOff size={14} />} label="No Pick" onClick={() => handleCallAction('UNANSWERED')} />
                <LogButton color="emerald" icon={<CheckCircle2 size={14} />} label="Will Come" onClick={() => setPendingOutcome('WILL_COME')} />
                <LogButton color="blue" icon={<MessageSquare size={14} />} label="Answered" onClick={() => setPendingOutcome('ANSWERED')} />
                <LogButton color="slate" icon={<X size={14} />} label="Cancel" onClick={() => setIsLogging(false)} />
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function LogButton({ color, icon, label, onClick }: { color: string, icon: React.ReactNode, label: string, onClick: () => void }) {
  const colors: Record<string, string> = {
    orange: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
    slate: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
  };

  return (
    <button 
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${colors[color]}`}
    >
      {icon}
      {label}
    </button>
  );
}

interface AddStudentModalProps {
  onClose: () => void;
  onAdd: (student: Omit<Student, 'id' | 'createdAt' | 'unansweredCalls' | 'history' | 'lastContactedAt'>) => void;
}

function AddStudentModal({ onClose, onAdd }: AddStudentModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [traineeCode, setTraineeCode] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [fatherPhone, setFatherPhone] = useState('');
  const [courseName, setCourseName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ name, phone, traineeCode, fatherName, fatherPhone, courseName, riskLevel: 'LOW', status: 'ACTIVE', reasons: [] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-8 shadow-2xl overflow-y-auto max-h-[95vh]"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">New Student</h2>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900">
            <X size={20} sm:size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="col-span-full">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Student's Full Name</label>
              <input 
                required
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="Student's name"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Student's Phone</label>
              <input 
                required
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="+91 00000 00000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Trainee Code</label>
              <input 
                type="text" 
                value={traineeCode}
                onChange={(e) => setTraineeCode(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="TC-000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Course Name</label>
              <input 
                required
                type="text" 
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="e.g. Full Stack Web"
              />
            </div>
            <div className="col-span-full pt-2 border-t border-slate-100 mt-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Family Details (Optional)</p>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Father's Name</label>
              <input 
                type="text" 
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="Father's name"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Father's Phone</label>
              <input 
                type="tel" 
                value={fatherPhone}
                onChange={(e) => setFatherPhone(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                placeholder="Father's phone"
              />
            </div>
          </div>
          
          <button 
            type="submit"
            className="w-full rounded-2xl bg-indigo-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-200 transition-all hover:bg-indigo-700 active:scale-95"
          >
            Create Profile
          </button>
        </form>
      </motion.div>
    </div>
  );
}

interface StudentDetailsModalProps {
  student: Student;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Student>) => void;
  onDelete: (id: string) => void;
  onLogCall: (studentId: string, outcome: CallOutcome, note: string, engagementType?: EngagementType) => void;
}

function StudentDetailsModal({ student, onClose, onUpdate, onDelete, onLogCall }: StudentDetailsModalProps) {
  const [customReason, setCustomReason] = useState('');
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl sm:rounded-[2rem] bg-white shadow-2xl"
      >
        <div className="flex h-full flex-col max-h-[95vh] sm:max-h-[85vh]">
          {/* Header */}
          <div className="bg-slate-900 p-5 sm:p-8 text-white">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-2xl sm:text-3xl font-bold break-words">{student.name}</h2>
                <p className="text-indigo-300 font-bold text-xs sm:text-sm mt-1 uppercase tracking-widest">{student.courseName}</p>
                <div className="mt-4 flex flex-col gap-3 opacity-90">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="flex items-center gap-2 text-sm"><Phone size={14} className="text-indigo-400" /> {student.phone}</span>
                    <span className="flex items-center gap-2 text-sm"><Users size={14} className="text-indigo-400" /> ID: {student.id.slice(0, 8)}</span>
                    {student.traineeCode && <span className="flex items-center gap-2 text-sm"><CheckCircle2 size={14} className="text-indigo-400" /> {student.traineeCode}</span>}
                  </div>
                  {(student.fatherName || student.fatherPhone) && (
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-white/10">
                      {student.fatherName && <span className="flex items-center gap-2 text-xs italic"><Users size={12} className="text-indigo-400" /> Father: {student.fatherName}</span>}
                      {student.fatherPhone && <span className="flex items-center gap-2 text-xs italic"><Phone size={12} className="text-indigo-400" /> F. Phone: {student.fatherPhone}</span>}
                    </div>
                  )}
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              >
                <X size={20} sm:size={24} />
              </button>
            </div>

            <div className="mt-6 sm:mt-8 flex flex-wrap gap-2 sm:gap-3">
              <div className="flex-1 min-w-[120px] rounded-xl sm:rounded-2xl bg-white/10 px-4 sm:px-6 py-3 sm:py-4 backdrop-blur-md">
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-60 text-indigo-200">Risk Status</p>
                <p className="mt-1 text-lg sm:text-xl font-bold">{student.riskLevel}</p>
              </div>
              <div className="flex-1 min-w-[120px] rounded-xl sm:rounded-2xl bg-white/10 px-4 sm:px-6 py-3 sm:py-4 backdrop-blur-md">
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-60 text-indigo-200">Missed Calls</p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-orange-400">{student.unansweredCalls}</p>
              </div>
              
              <div className="w-full sm:w-auto mt-2 sm:mt-auto flex items-center">
                {showConfirmDelete ? (
                  <div className="flex w-full items-center justify-between sm:justify-start gap-2 animate-in slide-in-from-right-2 bg-red-600/20 p-2 rounded-xl border border-red-600/30">
                    <span className="text-[10px] font-bold text-red-400">Permanently delete?</span>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => {
                          onDelete(student.id);
                          onClose();
                        }}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                      <button 
                        onClick={() => setShowConfirmDelete(false)}
                        className="rounded-lg bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-white/20"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowConfirmDelete(true)}
                    className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl sm:rounded-none sm:bg-transparent bg-red-600/10 py-3 sm:p-0 text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 size={14} className="sm:hidden" />
                    Delete Profile
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Risk Reasons */}
            <div className="p-5 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="text-red-500" size={20} />
                  Risk Analysis
                </h3>
              </div>
              <p className="text-xs text-slate-500 mb-4 font-medium uppercase tracking-wider">Specify why this student is at risk:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(RISK_REASON_LABELS) as RiskReason[]).map((reason) => {
                  const isSelected = student.reasons.includes(reason);
                  return (
                    <button
                      key={reason}
                      onClick={() => {
                        const newReasons = isSelected 
                          ? student.reasons.filter(r => r !== reason)
                          : [...student.reasons, reason];
                        onUpdate(student.id, { reasons: newReasons });
                      }}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left transition-all ${
                        isSelected 
                          ? 'bg-slate-900 border-slate-900 text-white shadow-lg' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-slate-300'}`}>
                        {isSelected && <CheckCircle2 size={10} className="text-white" />}
                      </div>
                      <span className="text-xs font-bold">{RISK_REASON_LABELS[reason]}</span>
                    </button>
                  );
                })}
                {/* Custom Reasons already added */}
                {student.reasons.filter(r => !Object.keys(RISK_REASON_LABELS).includes(r)).map(customR => (
                   <button
                      key={customR}
                      onClick={() => {
                        const newReasons = student.reasons.filter(r => r !== customR);
                        onUpdate(student.id, { reasons: newReasons });
                      }}
                      className="flex items-center gap-2 rounded-xl border p-3 text-left transition-all bg-slate-900 border-slate-900 text-white shadow-lg animate-in fade-in zoom-in duration-200"
                   >
                      <div className="h-4 w-4 rounded border flex items-center justify-center shrink-0 bg-indigo-500 border-indigo-500">
                        <CheckCircle2 size={10} className="text-white" />
                      </div>
                      <span className="text-xs font-bold truncate">{customR}</span>
                   </button>
                ))}
              </div>
              {/* Custom Reason Input */}
              <div className="mt-4 flex gap-2">
                <input 
                  type="text"
                  placeholder="Type custom reason..."
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const trimmed = customReason.trim();
                      if (trimmed && !student.reasons.includes(trimmed)) {
                        onUpdate(student.id, { reasons: [...student.reasons, trimmed] });
                        setCustomReason('');
                      }
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    const trimmed = customReason.trim();
                    if (trimmed && !student.reasons.includes(trimmed)) {
                      onUpdate(student.id, { reasons: [...student.reasons, trimmed] });
                      setCustomReason('');
                    }
                  }}
                  className="rounded-xl bg-slate-900 px-4 sm:px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-all active:scale-95"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Active Engagement Measures */}
            <div className="bg-indigo-50/50 p-5 sm:p-8 border-y border-indigo-100">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-indigo-600" size={20} />
                Daily Engagement
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mb-6 font-medium">Daily activities to keep the student engaged:</p>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                {(Object.keys(ENGAGEMENT_LABELS) as EngagementType[]).map((type) => {
                  const isCompleted = student.history.some(h => h.engagementType === type);
                  return (
                    <button
                      key={type}
                      onClick={() => {
                        if (!isCompleted) {
                          onLogCall(student.id, 'ENGAGEMENT', `Engagement completed: ${ENGAGEMENT_LABELS[type]}`, type);
                        }
                      }}
                      disabled={isCompleted}
                      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all ${
                        isCompleted 
                          ? 'bg-emerald-100 text-emerald-700 cursor-default' 
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-600 hover:text-indigo-600 shadow-sm'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                      <span className="truncate">{ENGAGEMENT_LABELS[type]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* History */}
            <div className="p-5 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <History className="text-indigo-600" size={20} />
                  Communication Logs
                </h3>
              </div>
              
              <div className="space-y-6">
                {student.history.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <PhoneOff size={32} className="mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No history recorded yet.</p>
                  </div>
                ) : (
                  student.history.map((record, i) => (
                    <div key={record.id} className="relative flex gap-4">
                      {i !== student.history.length - 1 && (
                        <div className="absolute left-4 top-10 bottom-[-24px] w-0.5 bg-slate-100" />
                      )}
                      <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                        record.outcome === 'UNANSWERED' ? 'bg-orange-50 border-orange-200 text-orange-600' : 
                        record.outcome === 'WILL_COME' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 
                        record.outcome === 'ENGAGEMENT' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' :
                        'bg-slate-50 border-slate-200 text-slate-600'
                      }`}>
                        {record.outcome === 'UNANSWERED' ? <PhoneOff size={14} /> : 
                         record.outcome === 'ENGAGEMENT' ? <CheckCircle2 size={14} /> :
                         <CheckCircle2 size={14} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                          <span className="text-sm font-bold text-slate-900 capitalize break-words">
                            {record.engagementType ? ENGAGEMENT_LABELS[record.engagementType] : record.outcome.toLowerCase().replace('_', ' ')}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {new Date(record.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                          </span>
                        </div>
                        {record.note && (
                          <p className="mt-2 rounded-2xl bg-slate-50 p-3 sm:p-4 text-sm text-slate-600 italic break-words">
                            "{record.note}"
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          <div className="mt-auto border-t border-slate-100 bg-slate-50 p-5 sm:p-6 flex justify-end">
            <button 
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 bg-white border border-slate-200 rounded-full font-bold text-slate-900 hover:bg-slate-100 transition-all shadow-sm active:scale-95"
            >
              Close Record
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
