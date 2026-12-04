const STAFF_ROLE_SCOPE_TITLES = {
  admin: 'Hospital-Wide Executive & System Governance',
  department_admin: 'Assigned Department Operations & Personnel',
  hr: 'Hospital Workforce, Payroll & Recruitment Management',
  nurse: 'Inpatient Nursing Station, Vitals & Medication Administration',
  receptionist: 'Front Desk Check-In, OPD Tokens & Patient Registration',
  pharmacist: 'Pharmacy Dispensing, Refills & Medicine Inventory',
  lab_staff: 'Pathology Specimen Processing & Lab Diagnostics',
  radiologist: 'Medical Imaging Queue & Radiology Reporting',
  accountant: 'Hospital Billing, Revenue Ledger & Insurance Claims',
  case_manager: 'Admissions, Bed Coordination & Discharge Planning',
  housekeeping: 'Ward Sanitization, Room Readiness & Cleaning Tasks',
  housekeeping_supervisor: 'Room Inspection Checklists & Housekeeping Supervision',
  bloodbank_staff: 'Blood Inventory, Donor Registry & Compatibility Issue',
  external_coordinator: 'External Providers, Ambulance Dispatch & Procurement',
  publisher: 'Hospital Notices & Campaign Publishing',
  approver: 'Notice, Urgent Alert & Campaign Approval Governance'
};

function getAuthorizedModulesForRole(role, permissions = []) {
  const perms = new Set(permissions);
  if (role === 'admin') {
    return [
      { id: 'users_signups', label: 'Users & Staff Approvals', description: 'Review signups, manage accounts and statuses', tabId: 'users_signups' },
      { id: 'add_admin', label: 'Create Admin / Dept Admin', description: 'Provision system and department administrators', tabId: 'add_admin' },
      { id: 'departments', label: 'Departments & Branches', description: 'Manage hospital units, specialties and heads', tabId: 'departments' },
      { id: 'hr_workspace', label: 'HR & Workforce Oversight', description: 'Employees, payroll, shifts and recruitment', tabId: 'hr_workspace' },
      { id: 'finance_payroll', label: 'Finance & Payroll', description: 'Hospital revenue, billing and staff payroll', tabId: 'finance_payroll' },
      { id: 'admin_prescriptions', label: 'All Prescriptions', description: 'Audit all clinical prescriptions across wards', tabId: 'admin_prescriptions' },
      { id: 'admin_payments', label: 'All Payments & UPI', description: 'Verify patient payments and reconciliations', tabId: 'admin_payments' },
      { id: 'beds', label: 'Admissions & Beds', description: 'Hospital wards, rooms and real-time bed capacity', tabId: 'beds' },
      { id: 'settings', label: 'RBAC & Audit Logs', description: 'Manage roles, permissions and security logs', tabId: 'settings' }
    ];
  }
  if (role === 'department_admin') {
    return [
      { id: 'overview', label: 'Department Overview', description: 'Department KPIs, doctors and live queues', tabId: 'dept_admin_workspace', subTab: 'overview' },
      { id: 'employees', label: 'Department Staff', description: 'Add or update staff assigned to your department', tabId: 'dept_admin_workspace', subTab: 'employees' },
      { id: 'patients_ops', label: 'Patients & OPD/IPD Ops', description: 'Manage department appointments and admissions', tabId: 'dept_admin_workspace', subTab: 'patients_ops' },
      { id: 'leaves', label: 'Department Leave Approvals', description: 'Approve or reject staff leave requests', tabId: 'dept_admin_workspace', subTab: 'leaves' },
      { id: 'activity', label: 'Department Activity Log', description: 'Audit trail scoped to your department', tabId: 'dept_admin_workspace', subTab: 'activity' },
      { id: 'equipment_inventory', label: 'Medical Equipment', description: 'Department diagnostic and life-support assets', tabId: 'equipment_inventory' }
    ];
  }
  if (role === 'hr') {
    return [
      { id: 'employees', label: 'Staff Directory', description: 'Full employee profiles, contracts and documents', tabId: 'hr_workspace', subTab: 'employees' },
      { id: 'departments', label: 'Departments Setup', description: 'Manage hospital departments and heads', tabId: 'hr_workspace', subTab: 'departments' },
      { id: 'attendance', label: 'Attendance Register', description: 'Log and correct daily staff attendance', tabId: 'hr_workspace', subTab: 'attendance' },
      { id: 'leaves', label: 'Leave Management', description: 'Review leave requests and annual balances', tabId: 'hr_workspace', subTab: 'leaves' },
      { id: 'shifts', label: 'Shifts & Roster', description: 'Schedule and swap hospital staff shifts', tabId: 'hr_workspace', subTab: 'shifts' },
      { id: 'doctor_availability', label: 'Doctor Schedules', description: 'Monitor specialist availability across branches', tabId: 'hr_workspace', subTab: 'doctor_availability' },
      { id: 'payroll', label: 'Payroll & Payslips', description: 'Configure salary structures and issue payslips', tabId: 'hr_workspace', subTab: 'payroll' },
      { id: 'vacancies', label: 'Recruitment & Offers', description: 'Vacancies, candidate pipeline, interviews and offers', tabId: 'hr_workspace', subTab: 'vacancies' }
    ];
  }

  const modules = [];
  if (role === 'receptionist') {
    modules.push({ id: 'reception_desk', label: 'Front Desk & OPD Tokens', description: 'Check in patients, issue tokens and walk-in registrations', tabId: 'reception_desk' });
  }
  if (role === 'nurse') {
    modules.push({ id: 'nursing_station', label: 'Nursing Station & Vitals', description: 'Record vitals, MAR administrations and ward tasks', tabId: 'nursing_station' });
  }
  if (perms.has('patients.read_all')) {
    modules.push({ id: 'patients', label: 'Patient Directory', description: 'View patient demographics and clinical encounters', tabId: 'patients' });
  }
  if (['receptionist', 'nurse', 'case_manager'].includes(role)) {
    modules.push({ id: 'doctors', label: 'Doctors Directory', description: 'Check specialist schedules and availability', tabId: 'doctors' });
    modules.push({ id: 'appointments', label: 'Appointments Queue', description: 'Schedule, confirm and manage visits', tabId: 'appointments' });
  }
  if (perms.has('admissions.manage') || perms.has('housekeeping.manage')) {
    modules.push({ id: 'beds', label: 'Beds & Room Status', description: 'Track occupancy, bed transfers and room cleaning', tabId: 'beds' });
  }
  if (['pharmacist', 'nurse'].includes(role)) {
    modules.push({ id: 'prescriptions', label: 'Prescriptions', description: 'Inspect and process active medication orders', tabId: 'prescriptions' });
  }
  if (perms.has('pharmacy.dispense') || perms.has('lab.process') || perms.has('radiology.process') || perms.has('bloodbank.manage') || role === 'nurse') {
    modules.push({
      id: 'pharmacy',
      label:
        role === 'lab_staff'
          ? 'Laboratory Queue'
          : role === 'radiologist'
            ? 'Radiology Imaging'
            : role === 'bloodbank_staff'
              ? 'Blood Bank Operations'
              : 'Pharmacy & Diagnostics',
      description: 'Process clinical orders, stock batches and diagnostic reports',
      tabId: 'pharmacy'
    });
  }
  if (perms.has('finance.manage') || perms.has('insurance.manage')) {
    modules.push({ id: 'billing', label: 'Billing & Insurance', description: 'Manage invoices, payments, refunds and claims', tabId: 'billing' });
  }
  if (['nurse', 'housekeeping_supervisor'].includes(role)) {
    modules.push({ id: 'equipment_inventory', label: 'Medical Equipment', description: 'Monitor ward devices and calibration status', tabId: 'equipment_inventory' });
  }
  if (['accountant', 'receptionist', 'external_coordinator'].includes(role)) {
    modules.push({ id: 'operations', label: 'External & Operations', description: 'External providers, ambulance dispatch and suppliers', tabId: 'operations' });
  }
  if (role === 'publisher') {
    modules.push({ id: 'publisher_workspace', label: 'Publisher Workspace', description: 'Draft hospital notices and campaigns', tabId: 'publisher_workspace', subTab: 'overview' });
  }
  if (role === 'approver') {
    modules.push({ id: 'approver_workspace', label: 'Approver Workspace', description: 'Approve or reject pending notices and campaigns', tabId: 'approver_workspace', subTab: 'pending_notices' });
  }
  return modules;
}

function buildScopedSummary(db, user) {
  const role = user.role;
  const scopeTitle = STAFF_ROLE_SCOPE_TITLES[role] || `${user.role_name || 'Staff'} Workspace`;

  if (role === 'admin') {
    const totalUsers = db.get('SELECT COUNT(*) as c FROM users')?.c || 0;
    const activeUsers = db.get('SELECT COUNT(*) as c FROM users WHERE is_active = 1')?.c || 0;
    const pendingSignups = db.get("SELECT COUNT(*) as c FROM staff_signup_requests WHERE status IN ('Pending', 'Info Requested')")?.c || 0;
    const totalDepartments = db.get('SELECT COUNT(*) as c FROM departments WHERE is_active = 1')?.c || 0;
    const totalBranches = db.get('SELECT COUNT(*) as c FROM branches WHERE is_active = 1')?.c || 0;
    const totalEmployees = db.get('SELECT COUNT(*) as c FROM employee_profiles')?.c || 0;
    const totalDoctors = db.get('SELECT COUNT(*) as c FROM doctor_profiles WHERE is_active = 1')?.c || 0;
    const totalPatients = db.get('SELECT COUNT(*) as c FROM patient_profiles')?.c || 0;
    const availableBeds = db.get("SELECT COUNT(*) as c FROM beds WHERE status = 'Available'")?.c || 0;
    const totalBeds = db.get('SELECT COUNT(*) as c FROM beds')?.c || 0;
    const pendingInvoices = db.get("SELECT COUNT(*) as c FROM invoices WHERE status != 'Paid'")?.c || 0;
    return {
      scopeTitle,
      metrics: [
        { key: 'totalUsers', label: 'Total Accounts', value: `${activeUsers}/${totalUsers} Active` },
        { key: 'pendingSignups', label: 'Pending Approvals', value: pendingSignups },
        { key: 'totalDepartments', label: 'Departments & Branches', value: `${totalDepartments} Depts · ${totalBranches} Branches` },
        { key: 'totalEmployees', label: 'Staff & Doctors', value: `${totalEmployees} Staff · ${totalDoctors} Doctors` },
        { key: 'totalPatients', label: 'Registered Patients', value: totalPatients },
        { key: 'bedCapacity', label: 'Beds Available', value: `${availableBeds}/${totalBeds}` },
        { key: 'pendingInvoices', label: 'Pending Invoices', value: pendingInvoices }
      ]
    };
  }

  if (role === 'department_admin') {
    const deptId = user.department_id;
    const department = deptId
      ? db.get(
        `SELECT d.id, d.code, d.name, d.category, d.description, b.name as branch_name
         FROM departments d
         LEFT JOIN branches b ON b.id = d.branch_id
         WHERE d.id = ?`,
        [deptId]
      )
      : null;

    if (!department) {
      return {
        scopeTitle,
        department: null,
        metrics: [{ key: 'department', label: 'Assigned Department', value: 'Unassigned' }]
      };
    }

    const deptEmployees = db.get(
      'SELECT COUNT(*) as c FROM employee_profiles ep JOIN users u ON u.id = ep.user_id WHERE COALESCE(ep.department_id, u.department_id) = ?',
      [deptId]
    )?.c || 0;
    const deptDoctors = db.get('SELECT COUNT(*) as c FROM doctor_profiles WHERE department_id = ? AND is_active = 1', [deptId])?.c || 0;
    const deptAppointments = db.get('SELECT COUNT(*) as c FROM appointments WHERE department_id = ?', [deptId])?.c || 0;
    const todaysDeptAppointments = db.get("SELECT COUNT(*) as c FROM appointments WHERE department_id = ? AND appointment_date = date('now')", [deptId])?.c || 0;
    const deptActiveAdmissions = db.get("SELECT COUNT(*) as c FROM admissions WHERE department_id = ? AND status IN ('Admitted', 'Active Care', 'Discharge Pending')", [deptId])?.c || 0;
    const deptPendingLeaves = db.get(
      `SELECT COUNT(*) as c
       FROM leave_requests lr
       JOIN employee_profiles ep ON ep.id = lr.employee_id
       JOIN users u ON u.id = ep.user_id
       WHERE COALESCE(ep.department_id, u.department_id) = ? AND lr.status = 'Pending'`,
      [deptId]
    )?.c || 0;
    const deptVacancies = db.get('SELECT COUNT(*) as c FROM job_vacancies WHERE department_id = ?', [deptId])?.c || 0;

    return {
      scopeTitle,
      department,
      metrics: [
        { key: 'department', label: 'Assigned Department', value: `${department.name} (${department.code})` },
        { key: 'deptEmployees', label: 'Department Staff', value: deptEmployees },
        { key: 'deptDoctors', label: 'Active Doctors', value: deptDoctors },
        { key: 'todaysAppointments', label: "Today's Dept Visits", value: `${todaysDeptAppointments} (${deptAppointments} total)` },
        { key: 'deptActiveAdmissions', label: 'Active Admissions', value: deptActiveAdmissions },
        { key: 'deptPendingLeaves', label: 'Pending Leave Approvals', value: deptPendingLeaves },
        { key: 'deptVacancies', label: 'Department Vacancies', value: deptVacancies }
      ]
    };
  }

  if (role === 'hr') {
    const totalEmployees = db.get('SELECT COUNT(*) as c FROM employee_profiles')?.c || 0;
    const activeEmployees = db.get("SELECT COUNT(*) as c FROM employee_profiles WHERE employment_status = 'Active'")?.c || 0;
    const activeDepartments = db.get('SELECT COUNT(*) as c FROM departments WHERE is_active = 1')?.c || 0;
    const pendingLeaves = db.get("SELECT COUNT(*) as c FROM leave_requests WHERE status = 'Pending'")?.c || 0;
    const scheduledShifts = db.get("SELECT COUNT(*) as c FROM shifts WHERE status != 'Cancelled' AND shift_date >= date('now')")?.c || 0;
    const openVacancies = db.get("SELECT COUNT(*) as c FROM job_vacancies WHERE status = 'Published'")?.c || 0;
    const totalApplications = db.get('SELECT COUNT(*) as c FROM job_applications')?.c || 0;
    const pendingOffers = db.get("SELECT COUNT(*) as c FROM offers WHERE status = 'Issued'")?.c || 0;
    const payrollCount = db.get('SELECT COUNT(*) as c FROM payroll')?.c || 0;
    return {
      scopeTitle,
      metrics: [
        { key: 'totalEmployees', label: 'Workforce Headcount', value: `${activeEmployees}/${totalEmployees} Active` },
        { key: 'activeDepartments', label: 'Active Departments', value: activeDepartments },
        { key: 'pendingLeaves', label: 'Pending Leaves', value: pendingLeaves },
        { key: 'scheduledShifts', label: 'Upcoming Roster Shifts', value: scheduledShifts },
        { key: 'openVacancies', label: 'Open Vacancies', value: openVacancies },
        { key: 'applications', label: 'Candidate Applications', value: `${totalApplications} (${pendingOffers} offers)` },
        { key: 'payrollCount', label: 'Payroll Runs Processed', value: payrollCount }
      ]
    };
  }

  // Hospital Staff & Communications Roles
  const deptStaffCount = user.department_id
    ? db.get(
      'SELECT COUNT(*) as c FROM employee_profiles ep JOIN users u ON u.id = ep.user_id WHERE COALESCE(ep.department_id, u.department_id) = ? AND ep.employment_status = ?',
      [user.department_id, 'Active']
    )?.c || 0
    : 0;

  const metrics = [];
  if (user.department_name) {
    metrics.push({ key: 'departmentTeam', label: 'Department Team', value: `${user.department_name} (${deptStaffCount} active)` });
  }

  if (role === 'nurse') {
    const pendingTasks = db.get("SELECT COUNT(*) as c FROM nursing_tasks WHERE status != 'Completed'")?.c || 0;
    const activeAdmissions = db.get("SELECT COUNT(*) as c FROM admissions WHERE status IN ('Admitted', 'Active Care', 'Discharge Pending')")?.c || 0;
    const occupiedBeds = db.get("SELECT COUNT(*) as c FROM beds WHERE status = 'Occupied'")?.c || 0;
    const totalBeds = db.get('SELECT COUNT(*) as c FROM beds')?.c || 0;
    metrics.push(
      { key: 'pendingTasks', label: 'Pending Nursing Tasks', value: pendingTasks },
      { key: 'activeAdmissions', label: 'Active Inpatients', value: activeAdmissions },
      { key: 'occupiedBeds', label: 'Ward Bed Occupancy', value: `${occupiedBeds}/${totalBeds}` }
    );
  } else if (role === 'receptionist') {
    const todaysAppts = db.get("SELECT COUNT(*) as c FROM appointments WHERE appointment_date = date('now')")?.c || 0;
    const bookedQueue = db.get("SELECT COUNT(*) as c FROM appointments WHERE lower(status) IN ('booked', 'pending', 'confirmed')")?.c || 0;
    const checkedInTokens = db.get("SELECT COUNT(*) as c FROM appointments WHERE checked_in_at IS NOT NULL AND date(checked_in_at) = date('now')")?.c || 0;
    const unpaidInvoices = db.get("SELECT COUNT(*) as c FROM invoices WHERE status != 'Paid'")?.c || 0;
    metrics.push(
      { key: 'todaysAppts', label: "Today's Appointments", value: todaysAppts },
      { key: 'bookedQueue', label: 'Upcoming / Waiting Queue', value: bookedQueue },
      { key: 'checkedInTokens', label: 'OPD Tokens Issued Today', value: checkedInTokens },
      { key: 'unpaidInvoices', label: 'Pending Invoices', value: unpaidInvoices }
    );
  } else if (role === 'pharmacist') {
    const pendingRx = db.get("SELECT COUNT(*) as c FROM prescriptions WHERE status IN ('Requested', 'Pending')")?.c || 0;
    const pendingRefills = db.get("SELECT COUNT(*) as c FROM refill_requests WHERE status = 'Requested'")?.c || 0;
    const totalMeds = db.get('SELECT COUNT(*) as c FROM medicines')?.c || 0;
    const lowStock = db.get(
      'SELECT COUNT(*) as c FROM medicines m JOIN pharmacy_inventory pi ON pi.medicine_id = m.id WHERE pi.total_quantity <= m.reorder_level'
    )?.c || 0;
    metrics.push(
      { key: 'pendingRx', label: 'Prescriptions to Dispense', value: pendingRx },
      { key: 'pendingRefills', label: 'Refill Requests', value: pendingRefills },
      { key: 'totalMeds', label: 'Medicines in Formulary', value: totalMeds },
      { key: 'lowStock', label: 'Low-Stock Alerts', value: lowStock }
    );
  } else if (role === 'lab_staff') {
    const pendingLab = db.get("SELECT COUNT(*) as c FROM lab_orders WHERE status != 'Released'")?.c || 0;
    const releasedLab = db.get("SELECT COUNT(*) as c FROM lab_orders WHERE status = 'Released'")?.c || 0;
    const totalTests = db.get('SELECT COUNT(*) as c FROM lab_tests')?.c || 0;
    metrics.push(
      { key: 'pendingLab', label: 'Pending Lab Orders', value: pendingLab },
      { key: 'releasedLab', label: 'Released Reports', value: releasedLab },
      { key: 'totalTests', label: 'Lab Test Catalog', value: totalTests }
    );
  } else if (role === 'radiologist') {
    const pendingRad = db.get("SELECT COUNT(*) as c FROM radiology_orders WHERE status != 'Released'")?.c || 0;
    const releasedRad = db.get("SELECT COUNT(*) as c FROM radiology_orders WHERE status = 'Released'")?.c || 0;
    metrics.push(
      { key: 'pendingRad', label: 'Pending Imaging Orders', value: pendingRad },
      { key: 'releasedRad', label: 'Released Scan Reports', value: releasedRad }
    );
  } else if (role === 'accountant') {
    const pendingInvoices = db.get("SELECT COUNT(*) as c FROM invoices WHERE status != 'Paid'")?.c || 0;
    const paidInvoices = db.get("SELECT COUNT(*) as c FROM invoices WHERE status = 'Paid'")?.c || 0;
    const openClaims = db.get("SELECT COUNT(*) as c FROM insurance_claims WHERE status IN ('Submitted', 'Query Raised')")?.c || 0;
    const pendingVerifyPayments = db.get("SELECT COUNT(*) as c FROM payments WHERE status = 'Pending Verification'")?.c || 0;
    metrics.push(
      { key: 'pendingInvoices', label: 'Unpaid Invoices', value: pendingInvoices },
      { key: 'paidInvoices', label: 'Settled Invoices', value: paidInvoices },
      { key: 'pendingVerifyPayments', label: 'UPI / Payment Verifications', value: pendingVerifyPayments },
      { key: 'openClaims', label: 'Open Insurance Claims', value: openClaims }
    );
  } else if (role === 'case_manager') {
    const activeAdmissions = db.get("SELECT COUNT(*) as c FROM admissions WHERE status IN ('Requested', 'Admitted', 'Active Care', 'Discharge Pending')")?.c || 0;
    const availableBeds = db.get("SELECT COUNT(*) as c FROM beds WHERE status = 'Available'")?.c || 0;
    const activeCases = db.get('SELECT COUNT(*) as c FROM insurance_cases')?.c || 0;
    metrics.push(
      { key: 'activeAdmissions', label: 'Managed Admissions', value: activeAdmissions },
      { key: 'availableBeds', label: 'Available Beds', value: availableBeds },
      { key: 'activeCases', label: 'Insurance Cases', value: activeCases }
    );
  } else if (role === 'housekeeping' || role === 'housekeeping_supervisor') {
    const pendingTasks = db.get("SELECT COUNT(*) as c FROM housekeeping_tasks WHERE status IN ('Assigned', 'In Progress')")?.c || 0;
    const cleaningBeds = db.get("SELECT COUNT(*) as c FROM beds WHERE status IN ('Cleaning', 'Maintenance')")?.c || 0;
    const availableBeds = db.get("SELECT COUNT(*) as c FROM beds WHERE status = 'Available'")?.c || 0;
    const openMaint = db.get("SELECT COUNT(*) as c FROM maintenance_requests WHERE status != 'Resolved'")?.c || 0;
    metrics.push(
      { key: 'pendingTasks', label: 'Active Cleaning Tasks', value: pendingTasks },
      { key: 'cleaningBeds', label: 'Beds Cleaning / Maintenance', value: cleaningBeds },
      { key: 'availableBeds', label: 'Ready Beds', value: availableBeds },
      { key: 'openMaint', label: 'Maintenance Requests', value: openMaint }
    );
  } else if (role === 'bloodbank_staff') {
    const availableUnits = db.get("SELECT COUNT(*) as c FROM blood_inventory WHERE status = 'Available'")?.c || 0;
    const pendingReq = db.get("SELECT COUNT(*) as c FROM blood_requests WHERE status = 'Requested'")?.c || 0;
    const donors = db.get('SELECT COUNT(*) as c FROM blood_donors')?.c || 0;
    metrics.push(
      { key: 'availableUnits', label: 'Available Blood Bags', value: availableUnits },
      { key: 'pendingReq', label: 'Pending Blood Requests', value: pendingReq },
      { key: 'donors', label: 'Registered Donors', value: donors }
    );
  } else if (role === 'external_coordinator') {
    const providers = db.get('SELECT COUNT(*) as c FROM external_providers')?.c || 0;
    const extRequests = db.get("SELECT COUNT(*) as c FROM external_requests WHERE status != 'Completed'")?.c || 0;
    const ambRequests = db.get("SELECT COUNT(*) as c FROM ambulance_requests WHERE status != 'Completed'")?.c || 0;
    metrics.push(
      { key: 'providers', label: 'External Providers', value: providers },
      { key: 'extRequests', label: 'Open External Requests', value: extRequests },
      { key: 'ambRequests', label: 'Active Ambulance Dispatches', value: ambRequests }
    );
  } else if (role === 'publisher' || role === 'approver') {
    const activeNotices = db.get("SELECT COUNT(*) as c FROM announcements WHERE status = 'Published'")?.c || 0;
    const pendingNotices = db.get("SELECT COUNT(*) as c FROM announcements WHERE status = 'Pending Approval'")?.c || 0;
    const activeCampaigns = db.get("SELECT COUNT(*) as c FROM campaigns WHERE status = 'Published'")?.c || 0;
    metrics.push(
      { key: 'activeNotices', label: 'Published Notices', value: activeNotices },
      { key: 'pendingNotices', label: 'Pending Approvals', value: pendingNotices },
      { key: 'activeCampaigns', label: 'Active Campaigns', value: activeCampaigns }
    );
  }

  return { scopeTitle, metrics };
}

/**
 * Builds complete, strictly self-scoped account, employment, entitlement,
 * and role-access details for the currently authenticated user (`req.user`).
 */
export function buildRoleAccountDetails(db, user) {
  let employeeProfile = null;
  let hrProfile = null;
  let upcomingShifts = [];
  let leaveBalances = [];
  let recentLeaves = [];
  let recentAttendance = [];
  let payrollStructure = null;
  let recentPayslips = [];

  if (user.is_staff) {
    employeeProfile = db.get(
      `SELECT ep.id, ep.user_id, ep.employee_code, ep.hospital_id, ep.designation, ep.employment_type,
              ep.qualification, ep.shift, ep.joining_date, ep.employment_status, ep.base_salary,
              ep.license_number, ep.emergency_contact,
              COALESCE(ep.department_id, u.department_id) as department_id,
              COALESCE(ep.branch_id, u.branch_id) as branch_id,
              d.name as department_name, d.code as department_code, d.category as department_category,
              b.name as branch_name, b.code as branch_code, b.address as branch_address, b.phone as branch_phone
       FROM employee_profiles ep
       JOIN users u ON u.id = ep.user_id
       LEFT JOIN departments d ON d.id = COALESCE(ep.department_id, u.department_id)
       LEFT JOIN branches b ON b.id = COALESCE(ep.branch_id, u.branch_id)
       WHERE ep.user_id = ?`,
      [user.id]
    );

    if (employeeProfile) {
      const empId = employeeProfile.id;
      const currentYear = new Date().getFullYear();

      upcomingShifts = db.all(
        `SELECT s.id, s.shift_date, s.start_time, s.end_time, s.shift_name, s.status, s.notes,
                d.name as department_name
         FROM shifts s
         LEFT JOIN departments d ON d.id = s.department_id
         WHERE s.employee_id = ? AND s.status != 'Cancelled'
         ORDER BY s.shift_date DESC, s.start_time ASC
         LIMIT 10`,
        [empId]
      );

      const savedBalances = db.all(
        `SELECT leave_type, year, allocated_days, used_days
         FROM leave_balances
         WHERE employee_id = ? AND year = ?
         ORDER BY leave_type ASC`,
        [empId, currentYear]
      );
      if (savedBalances.length > 0) {
        leaveBalances = savedBalances.map((lb) => ({
          leave_type: lb.leave_type,
          year: lb.year,
          allocated_days: Number(lb.allocated_days || 0),
          used_days: Number(lb.used_days || 0),
          remaining_days: Math.max(0, Number(lb.allocated_days || 0) - Number(lb.used_days || 0))
        }));
      } else {
        const defaultTypes = db.all('SELECT name, annual_allowance FROM leave_types ORDER BY id ASC');
        leaveBalances = defaultTypes.map((lt) => ({
          leave_type: lt.name,
          year: currentYear,
          allocated_days: Number(lt.annual_allowance || 12),
          used_days: 0,
          remaining_days: Number(lt.annual_allowance || 12)
        }));
      }

      recentLeaves = db.all(
        `SELECT lr.id, lr.leave_type, lr.start_date, lr.end_date, lr.reason, lr.status, lr.created_at,
                ru.full_name as reviewed_by_name
         FROM leave_requests lr
         LEFT JOIN users ru ON ru.id = lr.reviewed_by
         WHERE lr.employee_id = ?
         ORDER BY lr.id DESC
         LIMIT 10`,
        [empId]
      );

      recentAttendance = db.all(
        `SELECT id, attendance_date, status, check_in, check_out
         FROM employee_attendance
         WHERE employee_id = ?
         ORDER BY attendance_date DESC, id DESC
         LIMIT 10`,
        [empId]
      );

      payrollStructure = db.get(
        `SELECT employee_id, basic_salary, hra_allowance, medical_allowance, transport_allowance, tax_rate, other_deductions
         FROM payroll_structures
         WHERE employee_id = ?`,
        [empId]
      ) || null;

      recentPayslips = db.all(
        `SELECT pr.id, pr.pay_period, pr.gross_salary, pr.deductions, pr.net_salary, pr.status,
                ps.payslip_ref, ps.issued_at
         FROM payroll pr
         LEFT JOIN payslips ps ON ps.payroll_id = pr.id
         WHERE pr.employee_id = ?
         ORDER BY pr.id DESC
         LIMIT 6`,
        [empId]
      );
    }
  }

  if (user.role === 'hr') {
    hrProfile = db.get(
      `SELECT hp.id, hp.employee_id_ref, hp.department_id, hp.status, hp.created_at,
              d.name as department_name
       FROM hr_profiles hp
       LEFT JOIN departments d ON d.id = hp.department_id
       WHERE hp.user_id = ?`,
      [user.id]
    ) || null;
  }

  const permissions = Array.isArray(user.permission_details)
    ? user.permission_details
    : db.all(
      `SELECT p.code, p.module, p.description
       FROM role_permissions rp
       JOIN permissions p ON p.id = rp.permission_id
       WHERE rp.role_id = ?
       ORDER BY p.module ASC, p.code ASC`,
      [user.role_id]
    );

  const authorizedModules = getAuthorizedModulesForRole(user.role, user.permissions || []);
  const scopedSummary = buildScopedSummary(db, user);

  return {
    user,
    employeeProfile,
    hrProfile,
    upcomingShifts,
    leaveBalances,
    recentLeaves,
    recentAttendance,
    payrollStructure,
    recentPayslips,
    permissions,
    authorizedModules,
    scopedSummary
  };
}
