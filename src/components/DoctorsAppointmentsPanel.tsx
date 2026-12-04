import React, { useEffect, useMemo, useState } from 'react';
import { UserCheck, Plus, Video, Phone, Copy, Check, Search, Filter, ArrowUpDown } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { BookingForm } from '../features/teleconsult/BookingForm';
import { MyAppointments } from '../features/teleconsult/MyAppointments';

interface Props {
  mode: 'doctors' | 'appointments';
  searchQuery: string;
  userRole: string;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
  refreshSignal: number;
  onNavigate?: (path: string) => void;
}

export const DoctorsAppointmentsPanel: React.FC<Props> = ({
  mode,
  searchQuery,
  userRole,
  onNotify,
  refreshSignal,
  onNavigate,
}) => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [hasConsent, setHasConsent] = useState(false);
  const [showBookForm, setShowBookForm] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [localRefresh, setLocalRefresh] = useState(0);

  // Local filter & sort state for Find Doctors
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'fee_asc' | 'fee_desc' | 'experience' | 'name'>('name');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    onNotify(`Copied ${label} to clipboard!`, 'success');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const loadDirectory = async () => {
    try {
      const [docsRes, tcRes] = await Promise.all([
        apiRequest('/api/teleconsult/doctors').catch(() => apiRequest('/api/doctors')),
        apiRequest('/api/teleconsult/appointments').catch(() => ({ hasConsent: false })),
      ]);
      setDoctors(docsRes.doctors || []);
      setHasConsent(Boolean(tcRes?.hasConsent));
      if (userRole !== 'patient') {
        const patRes = await apiRequest('/api/patients').catch(() => ({ patients: [] }));
        setPatients(patRes.patients || []);
      }
    } catch (e: any) {
      onNotify(e.message || 'Failed loading schedule data', 'error');
    }
  };

  useEffect(() => {
    loadDirectory();
  }, [userRole, refreshSignal, localRefresh]);

  const departmentsList = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d) => {
      if (d.department_name) set.add(d.department_name);
    });
    return Array.from(set).sort();
  }, [doctors]);

  const specialtiesList = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d) => {
      if (d.specialty_name) set.add(d.specialty_name);
    });
    return Array.from(set).sort();
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = doctors.filter((d) => {
      if (selectedDept !== 'all' && d.department_name !== selectedDept) return false;
      if (selectedSpecialty !== 'all' && d.specialty_name !== selectedSpecialty) return false;
      if (selectedAvailability !== 'all' && (d.availability_status || 'Available') !== selectedAvailability) return false;

      if (!q) return true;
      return [
        d.full_name,
        d.specialty_name,
        d.department_name,
        d.branch_name,
        d.availability_status,
        d.qualification,
        d.demo_email,
        d.doctor_id_code,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });

    list.sort((a, b) => {
      if (sortBy === 'fee_asc') {
        const feeA = Number(a.fee_in_person ?? a.consultation_fee ?? 50);
        const feeB = Number(b.fee_in_person ?? b.consultation_fee ?? 50);
        return feeA - feeB;
      }
      if (sortBy === 'fee_desc') {
        const feeA = Number(a.fee_in_person ?? a.consultation_fee ?? 50);
        const feeB = Number(b.fee_in_person ?? b.consultation_fee ?? 50);
        return feeB - feeA;
      }
      if (sortBy === 'experience') {
        return Number(b.experience_years || 0) - Number(a.experience_years || 0);
      }
      return String(a.full_name || '').localeCompare(String(b.full_name || ''));
    });

    return list;
  }, [doctors, searchQuery, selectedDept, selectedSpecialty, selectedAvailability, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {mode === 'doctors' ? 'Find Doctors & Specialists Directory' : 'Appointments & Teleconsultation'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'doctors'
              ? 'Browse all verified doctors across 22 hospital departments, view qualifications, fees, and demo login credentials.'
              : 'Book In-Person, Audio, or Video consultations, manage upcoming slots, and join live calls.'}
          </p>
        </div>

        {mode === 'appointments' && ['admin', 'receptionist', 'patient'].includes(userRole) && (
          <button
            type="button"
            onClick={() => {
              setSelectedDoctorId('');
              setShowBookForm((v) => !v);
            }}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{showBookForm ? 'Hide Booking Form' : 'Book Consultation'}</span>
          </button>
        )}
      </div>

      {mode === 'doctors' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Department</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments ({doctors.length})</option>
              {departmentsList.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Specialization</label>
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Specializations</option>
              {specialtiesList.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Availability</label>
            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Doctor Name (A-Z)</option>
              <option value="fee_asc">Fee: Low to High</option>
              <option value="fee_desc">Fee: High to Low</option>
              <option value="experience">Years of Experience</option>
            </select>
          </div>
        </div>
      )}

      {mode === 'doctors' ? (
        filteredDoctors.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {doctors.length === 0
              ? 'No verified doctors are registered yet. Doctors will appear here once verified and scheduled by Hospital Administration.'
              : 'No doctors match your current filter and search criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDoctors.map((doc) => {
              const doctorIdCode = doc.doctor_id_code || doc.doctor_code || `DOC${String(doc.id).padStart(3, '0')}`;
              const hasDemoCreds = Boolean(doc.demo_email && doc.demo_password);

              return (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-base shadow-xs">
                          {doc.full_name ? doc.full_name.replace(/Dr\.\s*/, '').slice(0, 2).toUpperCase() : 'DR'}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{doc.full_name}</h3>
                          <span className="inline-block bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold px-2 py-0.5 rounded-md mt-0.5">
                            ID: {doctorIdCode}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                          (doc.availability_status || 'Available') === 'Available'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {doc.availability_status || 'Available'}
                      </span>
                    </div>

                    <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                      <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {doc.department_name} · {doc.specialty_name}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {doc.branch_name} · {doc.qualification || 'MBBS, MD'} · {doc.experience_years || 5} yrs experience
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] text-slate-700 dark:text-slate-300 tabular-nums border-t border-slate-100 dark:border-slate-800">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg font-medium">
                        In-Person: ₹{Number(doc.fee_in_person ?? doc.consultation_fee ?? 50).toLocaleString('en-IN')}
                      </span>
                      {Boolean(doc.offers_audio) && (
                        <span className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-lg font-medium">
                          <Phone className="w-3 h-3" /> Audio: ₹{Number(doc.fee_audio ?? 40).toLocaleString('en-IN')}
                        </span>
                      )}
                      {Boolean(doc.offers_video) && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-lg font-medium">
                          <Video className="w-3 h-3" /> Video: ₹{Number(doc.fee_video ?? 60).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    {/* Demo Login Credentials Box */}
                    {hasDemoCreds && (
                      <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl p-3 border border-slate-200 dark:border-slate-700 space-y-2 mt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                            Demo Login Account (DEMO ONLY)
                          </span>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                            <span className="text-slate-500 dark:text-slate-400 truncate mr-2">
                              {doc.demo_email}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(doc.demo_email, `${doc.full_name} Email`)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 p-1 flex items-center space-x-1 text-[11px] font-semibold shrink-0"
                              title="Copy email"
                            >
                              {copiedKey === `${doc.full_name} Email` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>Copy Email</span>
                            </button>
                          </div>
                          <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                            <span className="text-slate-500 dark:text-slate-400 font-mono tracking-wide">
                              {doc.demo_password}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(doc.demo_password, `${doc.full_name} Password`)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 p-1 flex items-center space-x-1 text-[11px] font-semibold shrink-0"
                              title="Copy password"
                            >
                              {copiedKey === `${doc.full_name} Password` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>Copy Password</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Consultation Fee (INR)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        ₹{Math.min(
                          ...[
                            Number(doc.fee_in_person ?? doc.consultation_fee ?? 50),
                            ...(doc.offers_audio && doc.fee_audio != null ? [Number(doc.fee_audio)] : []),
                            ...(doc.offers_video && doc.fee_video != null ? [Number(doc.fee_video)] : []),
                          ]
                        ).toLocaleString('en-IN')} INR
                      </span>
                    </div>
                    {userRole !== 'doctor' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDoctorId(String(doc.id));
                          setShowBookForm(true);
                          if (onNavigate) onNavigate('/appointments');
                        }}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                      >
                        Book Appointment
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-6">
          {showBookForm && (
            <BookingForm
              userRole={userRole}
              patients={patients}
              hasConsent={hasConsent}
              initialDoctorId={selectedDoctorId}
              onBooked={() => {
                setShowBookForm(false);
                setHasConsent(true);
                setLocalRefresh((r) => r + 1);
              }}
              onNotify={onNotify}
              onCancel={() => setShowBookForm(false)}
            />
          )}

          <MyAppointments
            userRole={userRole}
            searchQuery={searchQuery}
            refreshSignal={refreshSignal + localRefresh}
            onNavigate={onNavigate}
            onNotify={onNotify}
          />
        </div>
      )}
    </div>
  );
};

