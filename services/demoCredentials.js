import { DEMO_USERS } from '../db/seed.js';
import { CLINICAL_DEPARTMENT_DOCTORS } from '../db/seed_doctors.js';
import { AppError } from '../middleware/errors.js';

const PORTAL_ALIASES = {
  patient: 'patient',
  doctor: 'doctor',
  admin: 'admin',
  hr: 'hr',
  staff: 'staff',
  department_admin: 'department_admin',
  'department-admin': 'department_admin'
};

const STAFF_PORTAL_ROLES = new Set([
  'nurse',
  'receptionist',
  'case_manager',
  'lab_staff',
  'pharmacist',
  'radiologist',
  'accountant',
  'housekeeping',
  'housekeeping_supervisor',
  'bloodbank_staff',
  'external_coordinator'
]);

const BRANCH_NAMES = {
  MAIN: 'Central Hospital',
  NORTH: 'North Clinic',
  SOUTH: 'South Specialty Wing'
};

export function getDemoDoctorPassword(email) {
  if (!email) return null;
  const lower = String(email).trim().toLowerCase();
  if (lower === 'doctor@demo.com') return 'Doctor@123';
  if (lower === 'dr.patel@demo.com') return 'PatelDoc#2002';
  if (lower === 'dr.chen@demo.com') return 'ChenDoc#2003';
  if (lower === 'dr.miller@demo.com') return 'MillerDoc#2004';
  if (lower === 'dr.ahmed@demo.com') return 'AhmedDoc#2005';
  const found = CLINICAL_DEPARTMENT_DOCTORS.find((d) => d.email.toLowerCase() === lower);
  if (found) return found.pass;
  const demoUser = DEMO_USERS.find((u) => u.email.toLowerCase() === lower && u.role === 'doctor');
  if (demoUser) return demoUser.pass;
  return null;
}

export function normalizeDemoPortal(rawPortal) {
  const key = String(rawPortal || '').trim().toLowerCase();
  return PORTAL_ALIASES[key] || null;
}

/**
 * Strictly returns ONLY demo credentials belonging to the requested single portal,
 * verified against active `is_demo = 1` users in the database.
 * Blocked in production or when DEMO_ACCOUNTS_VISIBLE is explicitly 'false'.
 */
export function getScopedDemoCredentials(db, rawPortal) {
  const portal = normalizeDemoPortal(rawPortal);
  if (!portal) {
    throw new AppError(400, 'Invalid portal requested. Allowed: patient, doctor, admin, hr, staff, department_admin.');
  }

  const explicitlyDisabled =
    process.env.DEMO_ACCOUNTS_VISIBLE === 'false' || process.env.DEMO_ACCOUNTS_VISIBLE === '0';
  if (process.env.NODE_ENV === 'production' || explicitlyDisabled) {
    return { visible: false, portal, accounts: [] };
  }

  if (portal === 'doctor') {
    const dbDoctors = db.all(
      `SELECT lower(u.email) as email_key, u.is_active, u.is_demo
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE r.code = 'doctor' AND u.is_active = 1 AND COALESCE(u.is_demo, 0) = 1`
    );
    const activeEmails = new Set(dbDoctors.map((r) => r.email_key));
    if (activeEmails.size === 0) {
      return { visible: false, portal, accounts: [] };
    }

    const accounts = CLINICAL_DEPARTMENT_DOCTORS
      .filter((d) => activeEmails.has(d.email.toLowerCase()))
      .map((d) => ({
        portal: 'doctor',
        role: 'doctor',
        user_code: d.code,
        department: d.displayDept || d.dept,
        full_department: d.dept,
        specialty: d.specialty,
        name: d.name,
        email: d.email,
        password: d.pass,
        branch: BRANCH_NAMES[d.branch] || 'Central Hospital',
        reg_num: d.regNum,
        degrees: d.degrees,
        fee: d.fee,
        label: `${d.displayDept || d.dept} – ${d.email}`,
        badge: 'DEMO ONLY'
      }));

    return {
      visible: accounts.length > 0,
      portal,
      accounts
    };
  }

  let targetRoles = [];
  if (portal === 'patient') targetRoles = ['patient'];
  else if (portal === 'admin') targetRoles = ['admin'];
  else if (portal === 'hr') targetRoles = ['hr'];
  else if (portal === 'department_admin') targetRoles = ['department_admin'];
  else if (portal === 'staff') targetRoles = Array.from(STAFF_PORTAL_ROLES);

  const placeholders = targetRoles.map(() => '?').join(', ');
  const dbRows = db.all(
    `SELECT lower(u.email) as email_key, r.code as role_code
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE r.code IN (${placeholders}) AND u.is_active = 1 AND COALESCE(u.is_demo, 0) = 1`,
    targetRoles
  );
  const activeEmails = new Set(dbRows.map((r) => r.email_key));
  if (activeEmails.size === 0) {
    return { visible: false, portal, accounts: [] };
  }

  const accounts = DEMO_USERS
    .filter((u) => targetRoles.includes(u.role) && activeEmails.has(u.email.toLowerCase()))
    .map((u) => ({
      portal,
      role: u.role,
      user_code: u.code,
      label: u.role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      name: u.name,
      email: u.email,
      password: u.pass,
      department: u.dept || '',
      badge: 'DEMO ONLY'
    }));

  return {
    visible: accounts.length > 0,
    portal,
    accounts
  };
}
