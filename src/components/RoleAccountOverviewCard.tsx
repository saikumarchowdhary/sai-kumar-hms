import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  KeyRound,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';

export interface RoleAccountDetailsPayload {
  user: {
    id: number;
    user_code: string;
    hospital_id?: string | null;
    email: string;
    full_name: string;
    phone?: string | null;
    role: string;
    role_name: string;
    role_description?: string | null;
    department_name?: string | null;
    department_code?: string | null;
    department_category?: string | null;
    branch_name?: string | null;
    branch_code?: string | null;
    employee_code?: string | null;
    designation?: string | null;
    employment_type?: string | null;
    qualification?: string | null;
    shift?: string | null;
    joining_date?: string | null;
    employment_status?: string | null;
    base_salary?: number | null;
    license_number?: string | null;
    emergency_contact?: string | null;
    account_status?: string | null;
    last_login_at?: string | null;
    permissions: string[];
  };
  employeeProfile: any | null;
  hrProfile: any | null;
  upcomingShifts: any[];
  leaveBalances: Array<{
    leave_type: string;
    year: number;
    allocated_days: number;
    used_days: number;
    remaining_days: number;
  }>;
  recentLeaves: any[];
  recentAttendance: any[];
  payrollStructure: any | null;
  recentPayslips: any[];
  permissions: Array<{ code: string; module: string; description: string }>;
  authorizedModules: Array<{
    id: string;
    label: string;
    description: string;
    tabId: string;
    subTab?: string;
  }>;
  scopedSummary: {
    scopeTitle: string;
    department?: {
      id: number;
      code: string;
      name: string;
      category?: string;
      description?: string;
      branch_name?: string;
    } | null;
    metrics: Array<{ key: string; label: string; value: string | number }>;
  };
}

interface RoleAccountOverviewCardProps {
  refreshSignal?: number;
  onNavigateModule?: (tabId: string, subTab?: string) => void;
  compact?: boolean;
  defaultSection?: 'access' | 'schedule' | 'permissions';
}

function formatInr(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export const RoleAccountOverviewCard: React.FC<RoleAccountOverviewCardProps> = ({
  refreshSignal = 0,
  onNavigateModule,
  compact = false,
  defaultSection = 'access',
}) => {
  const [details, setDetails] = useState<RoleAccountDetailsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [activeSection, setActiveSection] = useState<'access' | 'schedule' | 'permissions'>(defaultSection);
  const [expanded, setExpanded] = useState<boolean>(!compact);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg('');
    apiRequest<RoleAccountDetailsPayload>('/api/auth/my-account-details')
      .then((res) => {
        if (!cancelled) {
          setDetails(res);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Unable to load account details.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [refreshSignal]);

  const groupedPermissions = useMemo(() => {
    const map: Record<string, Array<{ code: string; description: string }>> = {};
    for (const p of details?.permissions || []) {
      const mod = (p.module || 'general').replace(/_/g, ' ');
      if (!map[mod]) map[mod] = [];
      map[mod].push({ code: p.code, description: p.description || p.code });
    }
    return Object.entries(map);
  }, [details?.permissions]);

  if (loading) {
    return (
      <section
        data-testid="role-account-overview-loading"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 animate-pulse"
      >
        <div className="h-5 w-56 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (errorMsg || !details) {
    return (
      <section className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-5 text-xs text-rose-700 dark:text-rose-300">
        {errorMsg || 'Role account overview unavailable.'}
      </section>
    );
  }

  const u = details.user;
  const emp = details.employeeProfile;
  const deptName = emp?.department_name || u.department_name || 'Hospital-Wide';
  const branchName = emp?.branch_name || u.branch_name || 'MediCore Central Hospital';
  const designation = emp?.designation || u.designation || u.role_name;
  const employeeCode = emp?.employee_code || u.employee_code || u.user_code;
  const shiftLabel = emp?.shift || u.shift || 'Day';
  const employmentType = emp?.employment_type || u.employment_type || 'Full-Time';
  const empStatus = emp?.employment_status || u.employment_status || u.account_status || 'Active';
  const joiningDate = emp?.joining_date || u.joining_date || null;
  const qualification = emp?.qualification || u.qualification || null;
  const baseSalary = emp?.base_salary ?? u.base_salary;

  return (
    <section
      data-testid="role-account-overview-card"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* Top Identity & Role Scope Header */}
      <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">{u.role_name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">{u.user_code}</span>
            {employeeCode && employeeCode !== u.user_code && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">Emp {employeeCode}</span>
              </>
            )}
            {u.hospital_id && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">ID {u.hospital_id}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={empStatus === 'Active' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
              {empStatus}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {u.full_name} — Account Details &amp; Authorized Access
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {details.scopedSummary?.scopeTitle || u.role_description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {[
              { id: 'access', label: `What You Have (${details.authorizedModules.length})` },
              { id: 'schedule', label: 'Schedule & Leaves' },
              { id: 'permissions', label: `Permissions (${details.permissions.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveSection(tab.id as any);
                  setExpanded(true);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeSection === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {compact && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{expanded ? 'Collapse' : 'Expand Details'}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Core Employment & Account Metadata Strip */}
      <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-800/35 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-3 text-xs">
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Designation</div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">{designation}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Department</div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
            {deptName}
            {u.department_code ? ` (${u.department_code})` : ''}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Hospital Branch</div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">{branchName}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Employment &amp; Shift</div>
          <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
            {employmentType} · {shiftLabel}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Joining Date</div>
          <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {joiningDate || 'Active Roster'}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Base Compensation</div>
          <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {baseSalary && Number(baseSalary) > 0 ? `${formatInr(baseSalary)} / mo` : 'Standard Scale'}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Login Email &amp; Phone</div>
          <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 truncate">
            {u.email}{u.phone ? ` · ${u.phone}` : ''}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Qualification &amp; License</div>
          <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 truncate">
            {qualification || 'Verified Credentials'}
            {emp?.license_number ? ` · Lic ${emp.license_number}` : ''}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Last Authenticated Login</div>
          <div className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 mt-0.5">
            {u.last_login_at ? String(u.last_login_at).replace('T', ' ').slice(0, 19) : 'Active Session'}
          </div>
        </div>
      </div>

      {/* Expandable Detail Views */}
      {expanded && (
        <div className="p-6 space-y-6">
          {activeSection === 'access' && (
            <div className="space-y-6">
              {/* Scoped Operational Snapshot */}
              {(details.scopedSummary?.metrics || []).length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Your Operational Scope Snapshot</span>
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Live scope for {u.role_name}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 border-t border-b border-slate-200 dark:border-slate-800 py-3">
                    {details.scopedSummary.metrics.map((m) => (
                      <div key={m.key} className="px-2 py-1">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</div>
                        <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Authorized Hospital Modules & Quick Launch */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Authorized Workspaces &amp; Capabilities You Have Access To
                </h4>
                {details.authorizedModules.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 divide-y md:divide-y-0">
                    {details.authorizedModules.map((mod) => (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => onNavigateModule?.(mod.tabId, mod.subTab)}
                        className="group text-left py-3 px-3 -mx-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                            {mod.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {mod.description}
                          </div>
                        </div>
                        {onNavigateModule && (
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No specialized workspace modules are configured for this role yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeSection === 'schedule' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs">
              {/* Leave Balances & Requests */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>My Annual Leave Balances &amp; Requests</span>
                </h4>

                {(details.leaveBalances || []).length > 0 ? (
                  <div className="overflow-x-auto border-t border-b border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                          <th className="py-2 font-semibold">Leave Type</th>
                          <th className="py-2 font-semibold text-right">Allocated</th>
                          <th className="py-2 font-semibold text-right">Used</th>
                          <th className="py-2 font-semibold text-right">Remaining</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {details.leaveBalances.map((lb) => (
                          <tr key={`${lb.leave_type}-${lb.year}`}>
                            <td className="py-2 font-semibold text-slate-900 dark:text-slate-100">{lb.leave_type}</td>
                            <td className="py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">{lb.allocated_days}</td>
                            <td className="py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">{lb.used_days}</td>
                            <td className="py-2 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">{lb.remaining_days} days</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400">No leave balance records initialized for your profile.</p>
                )}

                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Recent Leave Requests</div>
                  {(details.recentLeaves || []).length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {details.recentLeaves.slice(0, 5).map((lv: any) => (
                        <div key={lv.id} className="py-2 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {lv.leave_type} · <span className="font-mono tabular-nums">{lv.start_date}</span> to <span className="font-mono tabular-nums">{lv.end_date}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{lv.reason}</div>
                          </div>
                          <span
                            className={`font-semibold ${
                              lv.status === 'Approved'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : lv.status === 'Rejected'
                                  ? 'text-rose-700 dark:text-rose-400'
                                  : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {lv.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">No leave applications filed yet.</p>
                  )}
                </div>
              </div>

              {/* Shifts, Attendance & Compensation Summary */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>My Roster Shifts, Attendance &amp; Payslips</span>
                </h4>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Scheduled Roster Shifts</div>
                  {(details.upcomingShifts || []).length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-b border-slate-200 dark:border-slate-800">
                      {details.upcomingShifts.slice(0, 5).map((sh: any) => (
                        <div key={sh.id} className="py-2 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {sh.shift_name} {sh.department_name ? `· ${sh.department_name}` : ''}
                            </div>
                            <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                              {sh.shift_date} · {sh.start_time}–{sh.end_time}
                            </div>
                          </div>
                          <span className="font-semibold text-blue-700 dark:text-blue-400">{sh.status}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      Default assigned shift: <strong className="text-slate-800 dark:text-slate-200">{shiftLabel}</strong> (no special roster overrides scheduled).
                    </p>
                  )}
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Recent Attendance</div>
                  {(details.recentAttendance || []).length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {details.recentAttendance.slice(0, 5).map((att: any) => (
                        <div key={att.id} className="py-1.5 flex items-center justify-between">
                          <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">{att.attendance_date}</span>
                          <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            {att.check_in || '—'} – {att.check_out || '—'}
                          </span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">{att.status}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">No recent attendance check-ins logged yet.</p>
                  )}
                </div>

                {(details.recentPayslips || []).length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Recent Payslips (INR)</div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {details.recentPayslips.slice(0, 3).map((ps: any) => (
                        <div key={ps.id} className="py-1.5 flex items-center justify-between">
                          <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                            {ps.pay_period} {ps.payslip_ref ? `· ${ps.payslip_ref}` : ''}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                            {formatInr(ps.net_salary)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'permissions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Granted Role-Based Permissions ({details.permissions.length})</span>
                </h4>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Enforced server-side for {u.role_name}
                </span>
              </div>
              {groupedPermissions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-xs">
                  {groupedPermissions.map(([modName, items]) => (
                    <div key={modName} className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5">
                      <div className="font-bold text-slate-900 dark:text-slate-100 capitalize flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>{modName}</span>
                      </div>
                      <ul className="space-y-1">
                        {items.map((perm) => (
                          <li key={perm.code} className="text-slate-600 dark:text-slate-300">
                            <span className="font-mono text-[11px] text-slate-800 dark:text-slate-200">{perm.code}</span>
                            <span aria-hidden="true"> — </span>
                            <span>{perm.description}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">No explicit permissions assigned.</p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
