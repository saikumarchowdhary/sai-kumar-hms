import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  Lock,
  Moon,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  User,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest, markSessionActive, setAccessToken } from '../lib/api';
import { useTheme } from '../lib/theme';
import { evaluatePasswordStrength } from '../lib/passwordValidation';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';

export type RolePortalSlug =
  | 'patient'
  | 'doctor'
  | 'admin'
  | 'hr'
  | 'staff'
  | 'department-admin';

export interface RolePortalMeta {
  slug: RolePortalSlug;
  apiPortal: 'patient' | 'doctor' | 'admin' | 'hr' | 'staff' | 'department_admin';
  expectedPortal: 'patient' | 'doctor' | 'admin' | 'hr' | 'hospital_staff' | 'department_admin';
  path: `/login/${RolePortalSlug}`;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  canRegister: boolean;
  registerLabel: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ROLE_PORTAL_LIST: RolePortalMeta[] = [
  {
    slug: 'patient',
    apiPortal: 'patient',
    expectedPortal: 'patient',
    path: '/login/patient',
    title: 'Patient Login',
    shortTitle: 'Patient',
    subtitle: 'Access appointments, prescriptions, lab reports, medical history, and billing.',
    badge: 'Patient & Care Portal',
    identifierLabel: 'Patient Email, Phone, or MRN / Patient ID',
    identifierPlaceholder: 'e.g. patient@demo.com or MRN-1001',
    canRegister: true,
    registerLabel: 'Register Patient',
    accentBg: 'bg-blue-600 hover:bg-blue-700',
    accentText: 'text-blue-700 dark:text-blue-400',
    accentBorder: 'border-blue-200 dark:border-blue-800',
    icon: User,
  },
  {
    slug: 'doctor',
    apiPortal: 'doctor',
    expectedPortal: 'doctor',
    path: '/login/doctor',
    title: 'Doctor Login',
    shortTitle: 'Doctor',
    subtitle: 'Department-isolated clinical workspace for consultations, e-prescriptions, and schedules.',
    badge: 'Attending Physician Portal',
    identifierLabel: 'Doctor Email, Phone, or Physician ID',
    identifierPlaceholder: 'e.g. cardiology@demo-hospital.com',
    canRegister: true,
    registerLabel: 'Register Doctor',
    accentBg: 'bg-emerald-600 hover:bg-emerald-700',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    icon: Stethoscope,
  },
  {
    slug: 'admin',
    apiPortal: 'admin',
    expectedPortal: 'admin',
    path: '/login/admin',
    title: 'Hospital Admin Login',
    shortTitle: 'Admin',
    subtitle: 'Executive hospital governance, user approvals, RBAC policies, and compliance audits.',
    badge: 'System Administration',
    identifierLabel: 'Administrator Email, Username, or ID',
    identifierPlaceholder: 'Enter hospital administrator email',
    canRegister: false,
    registerLabel: 'Admin Setup',
    accentBg: 'bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700',
    accentText: 'text-slate-900 dark:text-blue-400',
    accentBorder: 'border-slate-300 dark:border-slate-700',
    icon: Shield,
  },
  {
    slug: 'hr',
    apiPortal: 'hr',
    expectedPortal: 'hr',
    path: '/login/hr',
    title: 'HR Login',
    shortTitle: 'HR',
    subtitle: 'Manage staff directory, shift rosters, attendance, leave requests, payroll, and hiring.',
    badge: 'Human Resources Portal',
    identifierLabel: 'HR Work Email, Phone, or Employee ID',
    identifierPlaceholder: 'Enter HR work email or ID',
    canRegister: true,
    registerLabel: 'Create HR Account',
    accentBg: 'bg-sky-600 hover:bg-sky-700',
    accentText: 'text-sky-700 dark:text-sky-400',
    accentBorder: 'border-sky-200 dark:border-sky-800',
    icon: Users,
  },
  {
    slug: 'staff',
    apiPortal: 'staff',
    expectedPortal: 'hospital_staff',
    path: '/login/staff',
    title: 'Hospital Staff Login',
    shortTitle: 'Hospital Staff',
    subtitle: 'Operations portal for Nursing, Reception, Laboratory, Pharmacy, Radiology, Billing & Ward Ops.',
    badge: 'Hospital Operations Staff',
    identifierLabel: 'Staff Work Email, Phone, or Badge ID',
    identifierPlaceholder: 'Nurse, Reception, Lab, Pharmacist, or Staff email',
    canRegister: true,
    registerLabel: 'Create Staff Account',
    accentBg: 'bg-indigo-600 hover:bg-indigo-700',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    accentBorder: 'border-indigo-200 dark:border-indigo-800',
    icon: UserCheck,
  },
  {
    slug: 'department-admin',
    apiPortal: 'department_admin',
    expectedPortal: 'department_admin',
    path: '/login/department-admin',
    title: 'Department Admin Login',
    shortTitle: 'Dept Admin',
    subtitle: 'Department-scoped workforce oversight, clinical operations, and leave approvals.',
    badge: 'Department Administration',
    identifierLabel: 'Department Admin Email or Username',
    identifierPlaceholder: 'Enter Department Admin email',
    canRegister: true,
    registerLabel: 'Register Dept Admin',
    accentBg: 'bg-violet-600 hover:bg-violet-700',
    accentText: 'text-violet-700 dark:text-violet-400',
    accentBorder: 'border-violet-200 dark:border-violet-800',
    icon: Building2,
  },
];

export function parseRoleLoginSlug(pathname: string): RolePortalSlug | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/login' || clean === '/signin') return 'patient';
  const match = /^\/login\/([a-z-]+)$/i.exec(clean);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  if (slug === 'department_admin') return 'department-admin';
  const found = ROLE_PORTAL_LIST.find((p) => p.slug === slug);
  return found ? found.slug : null;
}

interface DemoCredentialItem {
  portal: string;
  role: string;
  user_code?: string;
  employee_code?: string | null;
  designation?: string | null;
  shift?: string | null;
  access_summary?: string;
  label?: string;
  name: string;
  email: string;
  password: string;
  department?: string;
  full_department?: string;
  specialty?: string;
  branch?: string;
  reg_num?: string;
  degrees?: string;
  fee?: number;
  badge?: string;
}

interface RoleLoginPageProps {
  portalSlug: RolePortalSlug;
  needsSetup?: boolean;
  initialMode?: 'login' | 'register' | 'forgot';
  onNavigatePortal: (slug: RolePortalSlug, nextMode?: 'login' | 'register' | 'forgot') => void;
  onNavigateHome: () => void;
  onAuthenticated: (user: any, message: string) => void;
  onSetupComplete: () => void;
}

const CONSENT_VERSION = 'v2.0';
const CONSENT_TEXT =
  'I consent to CareLine HMS storing and processing my personal identity, care records, and appointments under hospital privacy safeguards.';

function extractAccessToken(res: any): string | null {
  if (!res || typeof res !== 'object') return null;
  return (
    res.accessToken ||
    res.token ||
    res.access_token ||
    res.data?.accessToken ||
    res.data?.token ||
    res.data?.access_token ||
    null
  );
}

function formatAuthError(err: any, fallback: string): string {
  if (!err) return fallback;
  const code = err?.details?.code;
  const rawMsg = String(err?.message || '').trim();
  if (err?.status === 0 || /server connection error|failed to fetch|network/i.test(rawMsg)) {
    return 'Unable to reach the CareLine HMS server. Please check your connection and try again.';
  }
  if (code === 'ACCOUNT_NOT_FOUND') {
    return 'Account not found. Please verify your email address, phone number, or user ID.';
  }
  if (code === 'INVALID_CREDENTIALS' || rawMsg === 'Invalid credentials.') {
    return 'Invalid email/ID or password. Please check your credentials and try again.';
  }
  return rawMsg || fallback;
}

export const RoleLoginPage: React.FC<RoleLoginPageProps> = ({
  portalSlug,
  needsSetup = false,
  initialMode = 'login',
  onNavigatePortal,
  onNavigateHome,
  onAuthenticated,
  onSetupComplete,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const portalMeta = useMemo(
    () => ROLE_PORTAL_LIST.find((p) => p.slug === portalSlug) || ROLE_PORTAL_LIST[0],
    [portalSlug]
  );
  const PortalIcon = portalMeta.icon;

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [patientSubRole, setPatientSubRole] = useState<'patient' | 'candidate'>('patient');

  // First-run setup fields (only when needsSetup is true on admin portal)
  const [setupForm, setSetupForm] = useState({ full_name: '', email: '', mobile: '', password: '', confirm: '' });
  const [showSetupPass, setShowSetupPass] = useState(false);

  // Forgot password fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStage2, setForgotStage2] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);

  // Register fields + metadata
  const [regMeta, setRegMeta] = useState<{
    staffRoles: any[];
    departments: any[];
    branches: any[];
    specialties: any[];
  }>({ staffRoles: [], departments: [], branches: [], specialties: [] });
  const [showRegPass, setShowRegPass] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const formStartedAtRef = useRef<number>(Date.now());
  const [reg, setReg] = useState({
    full_name: '',
    email: '',
    mobile: '',
    password: '',
    confirm: '',
    dob: '1992-04-15',
    gender: 'Female',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    consent: true,
    requested_role: 'nurse',
    branch_id: '',
    department_id: '',
    specialty_id: '',
    employee_id: '',
    designation: '',
    verification_code: '',
    qualification: '',
    medical_registration_number: '',
    medical_council: '',
    experience_years: '5',
    consultation_fee: '500',
  });

  // Strictly scoped demo credentials for THIS single portal ONLY
  const [demoLoading, setDemoLoading] = useState(true);
  const [demoVisible, setDemoVisible] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<DemoCredentialItem[]>([]);
  const [selectedDemoEmail, setSelectedDemoEmail] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [showDemoPassword, setShowDemoPassword] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Reset form state cleanly on portal change so credentials never leak across pages
  useEffect(() => {
    setMode(initialMode === 'register' && portalMeta.canRegister ? 'register' : initialMode === 'forgot' ? 'forgot' : 'login');
    setErrorMsg(null);
    setSuccessMsg(null);
    setIdentifier('');
    setPassword('');
    setShowPassword(false);
    setForgotEmail('');
    setForgotStage2(false);
    setResetCode('');
    setResetNewPass('');
    setDeptSearch('');
    setDemoAccounts([]);
    setSelectedDemoEmail('');
    setDemoVisible(false);
    setDemoLoading(true);
    formStartedAtRef.current = Date.now();
    setReg((prev) => ({
      ...prev,
      password: '',
      confirm: '',
      verification_code: '',
      department_id: portalSlug === 'hr' ? '' : (prev.department_id || String(regMeta.departments?.[0]?.id || '')),
    }));

    const apiPortalSlug = portalSlug === 'department-admin' ? 'department_admin' : portalSlug;
    let cancelled = false;
    apiRequest<{ visible: boolean; portal: string; accounts: DemoCredentialItem[] }>(
      `/api/auth/demo-credentials/${apiPortalSlug}`
    )
      .then((res) => {
        if (cancelled) return;
        const list = res?.visible && Array.isArray(res.accounts) ? res.accounts : [];
        setDemoVisible(Boolean(res?.visible) && list.length > 0);
        setDemoAccounts(list);
        if (list.length > 0) {
          setSelectedDemoEmail(list[0].email);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setDemoVisible(false);
        setDemoAccounts([]);
      })
      .finally(() => {
        if (!cancelled) setDemoLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [portalSlug, initialMode, portalMeta.canRegister]);

  // Load branches/departments/specialties when registering
  useEffect(() => {
    if (mode !== 'register' || needsSetup) return;
    apiRequest('/api/auth/registration-meta')
      .then((meta) => {
        const filteredStaff = (meta.staffRoles || []).filter(
          (r: any) => !['doctor', 'admin', 'department_admin', 'hr', 'publisher', 'approver'].includes(r.code)
        );
        setRegMeta({
          staffRoles: filteredStaff,
          departments: meta.departments || [],
          branches: meta.branches || [],
          specialties: meta.specialties || [],
        });
        setReg((prev) => ({
          ...prev,
          branch_id: prev.branch_id || String(meta.branches?.[0]?.id || 1),
          department_id: prev.department_id || (portalSlug === 'hr' ? '' : String(meta.departments?.[0]?.id || '')),
          specialty_id: prev.specialty_id || String(meta.specialties?.[0]?.id || ''),
          requested_role: prev.requested_role || String(filteredStaff?.[0]?.code || 'nurse'),
        }));
      })
      .catch(() => {});
  }, [mode, needsSetup, portalSlug]);

  const filteredDemoAccounts = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return demoAccounts;
    return demoAccounts.filter((acc) =>
      [acc.department, acc.full_department, acc.specialty, acc.name, acc.email, acc.label]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [demoAccounts, deptSearch]);

  const activeDemoAccount = useMemo(() => {
    if (filteredDemoAccounts.length === 0) return demoAccounts[0] || null;
    return (
      filteredDemoAccounts.find((a) => a.email === selectedDemoEmail) ||
      filteredDemoAccounts[0]
    );
  }, [demoAccounts, filteredDemoAccounts, selectedDemoEmail]);

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedId = loginEmail.trim();
    if (!trimmedId) {
      setErrorMsg('Please enter your email address, phone number, or ID.');
      return;
    }
    if (!loginPass) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setBusy(true);
    try {
      const body: Record<string, any> = {
        identifier: trimmedId,
        password: loginPass,
        remember: rememberMe,
        expected_portal: portalMeta.expectedPortal,
      };
      if (portalSlug === 'patient' && patientSubRole === 'candidate') {
        body.expected_role = 'candidate';
      }
      const res = await apiRequest<{ token?: string; accessToken?: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body,
      });
      const token = extractAccessToken(res);
      setAccessToken(token);
      if (token) markSessionActive(true);
      onAuthenticated(res.user, `Signed in as ${res.user.full_name} (${res.user.role_name}).`);
    } catch (err: any) {
      setErrorMsg(formatAuthError(err, 'Sign in failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(identifier, password);
  };

  const handleDemoQuickLogin = async (acc: DemoCredentialItem) => {
    setIdentifier(acc.email);
    setPassword(acc.password);
    await performLogin(acc.email, acc.password);
  };

  const handleCopy = async (text: string, fieldKey: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField((prev) => (prev === fieldKey ? null : prev)), 1500);
    } catch {}
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const pwdEval = evaluatePasswordStrength(setupForm.password);
    if (!pwdEval.meetsRequirements) {
      setErrorMsg(pwdEval.error || 'Password must be at least 8 characters and include a number.');
      return;
    }
    if (setupForm.password !== setupForm.confirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest('/api/auth/setup-admin', {
        method: 'POST',
        body: {
          full_name: setupForm.full_name.trim(),
          email: setupForm.email.trim(),
          mobile: setupForm.mobile.trim(),
          password: setupForm.password,
        },
      });
      const setupToken = extractAccessToken(res);
      setAccessToken(setupToken);
      if (setupToken) markSessionActive(true);
      onSetupComplete();
      onAuthenticated(res.user, 'Hospital Administrator account created and signed in.');
    } catch (err: any) {
      setErrorMsg(formatAuthError(err, 'Setup failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!forgotEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email: forgotEmail.trim() },
      });
      setForgotStage2(true);
      setSuccessMsg(res.demoResetCode ? `${res.message} Code: ${res.demoResetCode}` : res.message);
    } catch (err: any) {
      setErrorMsg(formatAuthError(err, 'Unable to initiate password reset.'));
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const pwdEval = evaluatePasswordStrength(resetNewPass);
    if (!pwdEval.meetsRequirements) {
      setErrorMsg(pwdEval.error || 'Password must be at least 8 characters and include a number.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { email: forgotEmail.trim(), code: resetCode.trim(), new_password: resetNewPass },
      });
      setSuccessMsg(res.message || 'Password updated. Please sign in.');
      setForgotStage2(false);
      setMode('login');
    } catch (err: any) {
      setErrorMsg(formatAuthError(err, 'Password reset failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!reg.full_name.trim() || reg.full_name.trim().length < 2) {
      setErrorMsg('Full name is required (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (reg.password !== reg.confirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    const pwdEval = evaluatePasswordStrength(reg.password);
    if (!pwdEval.meetsRequirements) {
      setErrorMsg(pwdEval.error || 'Password must be at least 8 characters and include a number.');
      return;
    }
    if (portalSlug === 'patient' && patientSubRole === 'patient' && !reg.consent) {
      setErrorMsg('Please accept the hospital privacy consent terms.');
      return;
    }
    if (portalSlug === 'department-admin' && (!reg.department_id || !reg.verification_code.trim())) {
      setErrorMsg('Department selection and Department Admin authorization passcode are required.');
      return;
    }

    setBusy(true);
    try {
      let res: any;
      if (portalSlug === 'hr') {
        res = await apiRequest('/api/auth/hr-signup', {
          method: 'POST',
          body: {
            full_name: reg.full_name.trim(),
            email: reg.email.trim(),
            phone: reg.mobile.trim(),
            mobile: reg.mobile.trim(),
            password: reg.password,
            confirm_password: reg.confirm,
            employee_id: reg.employee_id.trim() || undefined,
            department_id: reg.department_id ? Number(reg.department_id) : undefined,
            website: honeypot,
            form_started_at: formStartedAtRef.current,
          },
        });
      } else if (portalSlug === 'department-admin') {
        res = await apiRequest('/api/auth/register-admin-hr', {
          method: 'POST',
          body: {
            account_type: 'department_admin',
            admin_scope: 'department_admin',
            full_name: reg.full_name.trim(),
            email: reg.email.trim(),
            mobile: reg.mobile.trim(),
            department_id: Number(reg.department_id),
            employee_id: reg.employee_id.trim() || undefined,
            designation: reg.designation.trim() || undefined,
            verification_code: reg.verification_code.trim(),
            password: reg.password,
            confirm_password: reg.confirm,
          },
        });
      } else {
        const accountType =
          portalSlug === 'patient'
            ? patientSubRole
            : portalSlug === 'doctor'
            ? 'doctor'
            : 'staff';
        const body: Record<string, any> = {
          account_type: accountType,
          full_name: reg.full_name.trim(),
          email: reg.email.trim(),
          mobile: reg.mobile.trim(),
          password: reg.password,
          ...(accountType === 'patient'
            ? {
                dob: reg.dob,
                gender: reg.gender,
                address: reg.address || 'Not provided',
                emergency_contact_name: reg.emergency_contact_name,
                emergency_contact_phone: reg.emergency_contact_phone,
                consent: reg.consent,
                consent_text: CONSENT_TEXT,
                consent_version: CONSENT_VERSION,
              }
            : {}),
          ...(accountType === 'doctor'
            ? {
                requested_role: 'doctor',
                medical_registration_number: reg.medical_registration_number.trim(),
                medical_council: reg.medical_council.trim(),
                branch_id: reg.branch_id ? Number(reg.branch_id) : 1,
                department_id: reg.department_id ? Number(reg.department_id) : undefined,
                specialty_id: reg.specialty_id ? Number(reg.specialty_id) : undefined,
                qualification: reg.qualification.trim(),
                experience_years: Number(reg.experience_years || 5),
                consultation_fee: Number(reg.consultation_fee || 500),
              }
            : {}),
          ...(accountType === 'staff'
            ? {
                requested_role: reg.requested_role,
                branch_id: reg.branch_id ? Number(reg.branch_id) : 1,
                department_id: reg.department_id ? Number(reg.department_id) : undefined,
                employee_id: reg.employee_id.trim(),
                qualification: reg.qualification.trim(),
              }
            : {}),
        };
        res = await apiRequest('/api/auth/register', { method: 'POST', body });
      }

      const token = extractAccessToken(res);
      if (res.pendingApproval && !token) {
        setSuccessMsg(res.message);
        return;
      }
      if (token) {
        setAccessToken(token);
        markSessionActive(true);
        onAuthenticated(res.user, res.message || 'Account created successfully.');
        return;
      }
      // Fallback auto-login if register succeeded without returning an inline token
      try {
        const loginRes = await apiRequest<{ token?: string; accessToken?: string; user: any }>('/api/auth/login', {
          method: 'POST',
          body: {
            identifier: reg.email.trim(),
            password: reg.password,
            remember: true,
            expected_portal: portalMeta.expectedPortal,
          },
        });
        const loginToken = extractAccessToken(loginRes);
        if (loginToken) {
          setAccessToken(loginToken);
          markSessionActive(true);
          onAuthenticated(loginRes.user || res.user, res.message || 'Account created successfully.');
          return;
        }
      } catch {}
      setSuccessMsg(res.message || 'Account created successfully! Please sign in.');
      setMode('login');
      setIdentifier(reg.email.trim());
    } catch (err: any) {
      setErrorMsg(formatAuthError(err, 'Registration failed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      data-testid={`role-login-page-${portalSlug}`}
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200"
    >
      {/* Top Navigation & Theme Toggle */}
      <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 text-left group"
              title="Back to CareLine HMS Portal Directory"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                +
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  CareLine HMS
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Hospital Management Suite</div>
              </div>
            </button>
          </div>

          <nav aria-label="Role login portals" className="hidden lg:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {ROLE_PORTAL_LIST.map((p) => {
              const active = p.slug === portalSlug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  data-testid={`nav-login-${p.slug}`}
                  onClick={() => onNavigatePortal(p.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {p.shortTitle}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">All Portals</span>
            </button>
            <button
              type="button"
              data-testid="theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={isDark}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Portal Strip */}
        <div className="lg:hidden border-t border-slate-100 dark:border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {ROLE_PORTAL_LIST.map((p) => {
            const active = p.slug === portalSlug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => onNavigatePortal(p.slug)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.shortTitle}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Dedicated Role Auth Card */}
          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border bg-slate-50 dark:bg-slate-800/80 ${portalMeta.accentBorder} ${portalMeta.accentText}`}>
                  <PortalIcon className="w-3.5 h-3.5" />
                  {portalMeta.badge}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {needsSetup && portalSlug === 'admin' ? 'Initial Hospital Administrator Setup' : portalMeta.title}
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {needsSetup && portalSlug === 'admin'
                    ? 'Create the primary Administrator account to initialize your hospital instance.'
                    : portalMeta.subtitle}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>

            {!needsSetup && (
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  data-testid="role-tab-login"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors ${
                    mode === 'login' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign In
                </button>
                {portalMeta.canRegister && (
                  <button
                    type="button"
                    data-testid="role-tab-register"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className={`flex-1 py-2 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors ${
                      mode === 'register' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{portalMeta.registerLabel}</span>
                  </button>
                )}
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {needsSetup && portalSlug === 'admin' ? (
              <form onSubmit={handleSetupSubmit} className="space-y-3">
                <input
                  required
                  value={setupForm.full_name}
                  onChange={(e) => setSetupForm({ ...setupForm, full_name: e.target.value })}
                  placeholder="Administrator Full Name"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  required
                  type="email"
                  value={setupForm.email}
                  onChange={(e) => setSetupForm({ ...setupForm, email: e.target.value })}
                  placeholder="Administrator Email"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  value={setupForm.mobile}
                  onChange={(e) => setSetupForm({ ...setupForm, mobile: e.target.value })}
                  placeholder="Mobile Number (optional)"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      required
                      type={showSetupPass ? 'text' : 'password'}
                      minLength={8}
                      value={setupForm.password}
                      onChange={(e) => setSetupForm({ ...setupForm, password: e.target.value })}
                      placeholder="Password (8+ chars, 1 number)"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupPass(!showSetupPass)}
                      aria-label={showSetupPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                    >
                      {showSetupPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <input
                    required
                    type={showSetupPass ? 'text' : 'password'}
                    minLength={8}
                    value={setupForm.confirm}
                    onChange={(e) => setSetupForm({ ...setupForm, confirm: e.target.value })}
                    placeholder="Confirm Password"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
                <PasswordStrengthMeter password={setupForm.password} confirmPassword={setupForm.confirm} compact />
                <button disabled={busy} type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl">
                  {busy ? 'Creating...' : 'Create Administrator Account'}
                </button>
              </form>
            ) : mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {portalSlug === 'patient' && (
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                    <button
                      type="button"
                      onClick={() => setPatientSubRole('patient')}
                      className={`flex-1 py-1.5 rounded-lg font-semibold ${
                        patientSubRole === 'patient'
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Patient Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatientSubRole('candidate')}
                      className={`flex-1 py-1.5 rounded-lg font-semibold ${
                        patientSubRole === 'candidate'
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Job Applicant / Candidate
                    </button>
                  </div>
                )}

                <div>
                  <label htmlFor={`login-id-${portalSlug}`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {portalMeta.identifierLabel}
                  </label>
                  <input
                    id={`login-id-${portalSlug}`}
                    data-testid="login-identifier"
                    required
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={portalMeta.identifierPlaceholder}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor={`login-pass-${portalSlug}`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id={`login-pass-${portalSlug}`}
                      data-testid="login-password"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-3.5 pr-11 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      data-testid="toggle-password-visibility"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-600"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    data-testid="forgot-password-link"
                    onClick={() => {
                      setMode('forgot');
                      setForgotEmail(identifier.includes('@') ? identifier : '');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  data-testid="login-submit"
                  disabled={busy}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${portalMeta.accentBg}`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{busy ? 'Authenticating...' : `Sign In to ${portalMeta.title}`}</span>
                </button>
              </form>
            ) : mode === 'forgot' ? (
              <div className="space-y-4">
                <form onSubmit={handleForgotSubmit} className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Enter your registered email to receive a password reset code.</span>
                  </div>
                  <input
                    required
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Registered email address"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                  <button disabled={busy} type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold">
                    {busy ? 'Sending...' : 'Send Reset Code'}
                  </button>
                </form>

                {forgotStage2 && (
                  <form onSubmit={handleResetSubmit} className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <input
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="6-digit Reset Code"
                      className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                    />
                    <div className="relative">
                      <input
                        required
                        type={showResetPass ? 'text' : 'password'}
                        minLength={8}
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        placeholder="New Password (8+ chars, 1 number)"
                        className="w-full pl-3.5 pr-10 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPass((v) => !v)}
                        aria-label={showResetPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                      >
                        {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <PasswordStrengthMeter password={resetNewPass} compact />
                    <button disabled={busy} type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold">
                      Update Password
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Back to {portalMeta.title}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Create Account As:
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {ROLE_PORTAL_LIST.filter((p) => p.canRegister).map((p) => {
                      const active = p.slug === portalSlug;
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          data-testid={`register-switch-${p.slug}`}
                          onClick={() => onNavigatePortal(p.slug, 'register')}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {p.shortTitle}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {portalSlug === 'patient' && (
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                    <button
                      type="button"
                      onClick={() => setPatientSubRole('patient')}
                      className={`flex-1 py-1.5 rounded-lg font-semibold ${
                        patientSubRole === 'patient' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Patient Registration
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatientSubRole('candidate')}
                      className={`flex-1 py-1.5 rounded-lg font-semibold ${
                        patientSubRole === 'candidate' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Career Candidate
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={reg.full_name}
                    onChange={(e) => setReg({ ...reg, full_name: e.target.value })}
                    placeholder="Full Legal Name *"
                    className="sm:col-span-2 w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                  <input
                    required
                    type="email"
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    placeholder={portalSlug === 'patient' ? 'Email Address *' : 'Work Email Address *'}
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                  <input
                    required
                    value={reg.mobile}
                    onChange={(e) => setReg({ ...reg, mobile: e.target.value })}
                    placeholder="Phone Number (+1-555-0199) *"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                {portalSlug === 'patient' && patientSubRole === 'patient' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="date" value={reg.dob} onChange={(e) => setReg({ ...reg, dob: e.target.value })} className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100" />
                    <select value={reg.gender} onChange={(e) => setReg({ ...reg, gender: e.target.value })} className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100">
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                    <input
                      value={reg.address}
                      onChange={(e) => setReg({ ...reg, address: e.target.value })}
                      placeholder="Residential Address"
                      className="sm:col-span-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      value={reg.emergency_contact_name}
                      onChange={(e) => setReg({ ...reg, emergency_contact_name: e.target.value })}
                      placeholder="Emergency Contact Name"
                      className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      value={reg.emergency_contact_phone}
                      onChange={(e) => setReg({ ...reg, emergency_contact_phone: e.target.value })}
                      placeholder="Emergency Contact Phone"
                      className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}

                {portalSlug === 'doctor' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700">
                    <input
                      required
                      value={reg.medical_registration_number}
                      onChange={(e) => setReg({ ...reg, medical_registration_number: e.target.value })}
                      placeholder="Medical Registration Number *"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      required
                      value={reg.medical_council}
                      onChange={(e) => setReg({ ...reg, medical_council: e.target.value })}
                      placeholder="Medical Council *"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <select value={reg.branch_id} onChange={(e) => setReg({ ...reg, branch_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      {regMeta.branches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <select value={reg.department_id} onChange={(e) => setReg({ ...reg, department_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      {regMeta.departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <select value={reg.specialty_id} onChange={(e) => setReg({ ...reg, specialty_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      {regMeta.specialties.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <input
                      required
                      value={reg.qualification}
                      onChange={(e) => setReg({ ...reg, qualification: e.target.value })}
                      placeholder="Qualifications (e.g. MBBS, MD) *"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="number"
                      min={0}
                      value={reg.experience_years}
                      onChange={(e) => setReg({ ...reg, experience_years: e.target.value })}
                      placeholder="Experience (yrs)"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="number"
                      min={10}
                      value={reg.consultation_fee}
                      onChange={(e) => setReg({ ...reg, consultation_fee: e.target.value })}
                      placeholder="Consultation Fee (₹ INR)"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}

                {portalSlug === 'staff' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700">
                    <select value={reg.requested_role} onChange={(e) => setReg({ ...reg, requested_role: e.target.value })} className="sm:col-span-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {regMeta.staffRoles.map((r) => (
                        <option key={r.code} value={r.code}>{r.name}</option>
                      ))}
                    </select>
                    <select value={reg.branch_id} onChange={(e) => setReg({ ...reg, branch_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      {regMeta.branches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <select value={reg.department_id} onChange={(e) => setReg({ ...reg, department_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      {regMeta.departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <input
                      value={reg.employee_id}
                      onChange={(e) => setReg({ ...reg, employee_id: e.target.value })}
                      placeholder="Employee / Badge ID"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      value={reg.qualification}
                      onChange={(e) => setReg({ ...reg, qualification: e.target.value })}
                      placeholder="Qualification"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}

                {portalSlug === 'hr' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700">
                    <input
                      value={reg.employee_id}
                      onChange={(e) => setReg({ ...reg, employee_id: e.target.value })}
                      placeholder="Employee ID (Optional)"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <select value={reg.department_id} onChange={(e) => setReg({ ...reg, department_id: e.target.value })} className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100">
                      <option value="">Human Resources (Default)</option>
                      {regMeta.departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {portalSlug === 'department-admin' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700">
                    <select
                      required
                      value={reg.department_id}
                      onChange={(e) => setReg({ ...reg, department_id: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    >
                      {regMeta.departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <input
                      value={reg.employee_id}
                      onChange={(e) => setReg({ ...reg, employee_id: e.target.value })}
                      placeholder="Employee ID (optional)"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <input
                      value={reg.designation}
                      onChange={(e) => setReg({ ...reg, designation: e.target.value })}
                      placeholder="Designation"
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                    />
                    <div className="sm:col-span-2 relative">
                      <input
                        required
                        type={showPasscode ? 'text' : 'password'}
                        value={reg.verification_code}
                        onChange={(e) => setReg({ ...reg, verification_code: e.target.value })}
                        placeholder="Department Admin Authorization Passcode *"
                        className="w-full pl-3 pr-9 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasscode((v) => !v)}
                        aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                      >
                        {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      required
                      type={showRegPass ? 'text' : 'password'}
                      minLength={8}
                      value={reg.password}
                      onChange={(e) => setReg({ ...reg, password: e.target.value })}
                      placeholder="Password (8+ chars, 1 number)"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass((v) => !v)}
                      aria-label={showRegPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                    >
                      {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <input
                    required
                    type={showRegPass ? 'text' : 'password'}
                    minLength={8}
                    value={reg.confirm}
                    onChange={(e) => setReg({ ...reg, confirm: e.target.value })}
                    placeholder="Confirm Password"
                    className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <PasswordStrengthMeter password={reg.password} confirmPassword={reg.confirm} compact />

                {portalSlug === 'patient' && patientSubRole === 'patient' && (
                  <label className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reg.consent}
                      onChange={(e) => setReg({ ...reg, consent: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span>
                      {CONSENT_TEXT} <span className="font-mono text-slate-400">({CONSENT_VERSION})</span>
                    </span>
                  </label>
                )}

                <button disabled={busy} type="submit" className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white ${portalMeta.accentBg}`}>
                  {busy ? 'Submitting...' : portalMeta.registerLabel}
                </button>
              </form>
            )}
          </section>

          {/* Right Column: Strictly Scoped Role-Only Demo Credentials Panel */}
          <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-dashed border-amber-300 dark:border-amber-700/80 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  {portalMeta.shortTitle} Demo Access
                </h2>
              </div>
              <span
                data-testid="demo-only-badge"
                className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300"
              >
                DEMO ONLY
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Synthetic demonstration credentials scoped strictly to the <strong>{portalMeta.title}</strong>. Never used for real patient records.
            </p>

            {demoLoading ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
                Loading {portalMeta.shortTitle} demo credentials...
              </div>
            ) : !demoVisible || demoAccounts.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                Demo credentials are disabled or unavailable in the current environment.
              </div>
            ) : portalSlug === 'doctor' ? (
              <div className="space-y-3" data-testid="doctor-demo-section">
                <div>
                  <label htmlFor="doctor-dept-search" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Filter 22 Clinical Departments
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="doctor-dept-search"
                      type="text"
                      value={deptSearch}
                      onChange={(e) => setDeptSearch(e.target.value)}
                      placeholder="Search Cardiology, Neurology, Pediatrics..."
                      className="w-full pl-8 pr-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="doctor-dept-demo-selector" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Select Department Demo Doctor ({filteredDemoAccounts.length} available)
                  </label>
                  <select
                    id="doctor-dept-demo-selector"
                    data-testid="doctor-dept-demo-selector"
                    value={activeDemoAccount?.email || ''}
                    onChange={(e) => setSelectedDemoEmail(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {filteredDemoAccounts.map((doc) => (
                      <option key={doc.email} value={doc.email}>
                        {doc.department} – {doc.email}
                      </option>
                    ))}
                  </select>
                </div>

                {activeDemoAccount && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-slate-100">{activeDemoAccount.name}</div>
                        <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {activeDemoAccount.department} · {activeDemoAccount.specialty}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {activeDemoAccount.branch} · {activeDemoAccount.reg_num}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        DEMO ONLY
                      </span>
                    </div>

                    <div className="space-y-1.5 bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-200/80 dark:border-slate-700">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Email:</span>
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          <span data-testid="demo-email-value">{activeDemoAccount.email}</span>
                          <button type="button" onClick={() => handleCopy(activeDemoAccount.email, 'doc-email')} className="text-slate-400 hover:text-blue-600" title="Copy email">
                            {copiedField === 'doc-email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Password:</span>
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          <span data-testid="demo-password-value">
                            {showDemoPassword ? activeDemoAccount.password : '••••••••••'}
                          </span>
                          <button type="button" onClick={() => setShowDemoPassword((v) => !v)} className="text-slate-400 hover:text-blue-600" title="Toggle visibility">
                            {showDemoPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button type="button" onClick={() => handleCopy(activeDemoAccount.password, 'doc-pass')} className="text-slate-400 hover:text-blue-600" title="Copy password">
                            {copiedField === 'doc-pass' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(activeDemoAccount.email);
                          setPassword(activeDemoAccount.password);
                        }}
                        className="flex-1 py-2 px-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Fill Form
                      </button>
                      <button
                        type="button"
                        data-testid="doctor-demo-login-btn"
                        disabled={busy}
                        onClick={() => handleDemoQuickLogin(activeDemoAccount)}
                        className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold disabled:opacity-60"
                      >
                        Demo Login
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3" data-testid={`${portalSlug}-demo-section`}>
                {demoAccounts.length > 1 && (
                  <div>
                    <label htmlFor={`demo-select-${portalSlug}`} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {portalSlug === 'staff' ? 'Select Hospital Staff Role' : 'Select Demo Account'}
                    </label>
                    <select
                      id={`demo-select-${portalSlug}`}
                      data-testid={`${portalSlug}-demo-selector`}
                      value={activeDemoAccount?.email || ''}
                      onChange={(e) => setSelectedDemoEmail(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {demoAccounts.map((acc) => (
                        <option key={acc.email} value={acc.email}>
                          {acc.label || acc.role} — {acc.name} ({acc.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {activeDemoAccount && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-slate-100">{activeDemoAccount.name}</div>
                        <div className={`text-[11px] font-semibold ${portalMeta.accentText}`}>
                          {activeDemoAccount.label || portalMeta.shortTitle}
                          {activeDemoAccount.department ? ` · ${activeDemoAccount.department}` : ''}
                        </div>
                        {(activeDemoAccount.employee_code || activeDemoAccount.user_code || activeDemoAccount.branch || activeDemoAccount.shift) && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                            {activeDemoAccount.employee_code || activeDemoAccount.user_code}
                            {activeDemoAccount.branch ? ` · ${activeDemoAccount.branch}` : ''}
                            {activeDemoAccount.shift ? ` · ${activeDemoAccount.shift} Shift` : ''}
                          </div>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-[10px] font-bold text-amber-800 dark:text-amber-300 shrink-0">
                        DEMO ONLY
                      </span>
                    </div>

                    {activeDemoAccount.access_summary && (
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/80 dark:border-slate-700 pt-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">Includes access to: </span>
                        {activeDemoAccount.access_summary}
                      </div>
                    )}

                    <div className="space-y-1.5 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Email:</span>
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          <span data-testid="demo-email-value">{activeDemoAccount.email}</span>
                          <button type="button" onClick={() => handleCopy(activeDemoAccount.email, 'role-email')} className="text-slate-400 hover:text-blue-600" title="Copy email">
                            {copiedField === 'role-email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Password:</span>
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                          <span data-testid="demo-password-value">
                            {showDemoPassword ? activeDemoAccount.password : '••••••••••'}
                          </span>
                          <button type="button" onClick={() => setShowDemoPassword((v) => !v)} className="text-slate-400 hover:text-blue-600" title="Toggle visibility">
                            {showDemoPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button type="button" onClick={() => handleCopy(activeDemoAccount.password, 'role-pass')} className="text-slate-400 hover:text-blue-600" title="Copy password">
                            {copiedField === 'role-pass' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(activeDemoAccount.email);
                          setPassword(activeDemoAccount.password);
                        }}
                        className="flex-1 py-2 px-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Fill Form
                      </button>
                      <button
                        type="button"
                        data-testid={`${portalSlug}-demo-login-btn`}
                        disabled={busy}
                        onClick={() => handleDemoQuickLogin(activeDemoAccount)}
                        className={`flex-1 py-2 px-3 rounded-xl font-semibold text-white disabled:opacity-60 ${portalMeta.accentBg}`}
                      >
                        Demo Login
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <FlaskConical className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <span>
                Other role credentials are strictly isolated and hidden from this portal. Switch to another login URL above to view that portal&apos;s scoped demo access.
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
