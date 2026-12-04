import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { runMigrations } from '../db/migrations.js';
import { startTestServer } from './helpers.js';

test('All members (Patient, Candidate, Doctor, HR, Staff, Publisher, Approver, Dept Admin, Admin) can create accounts and sign in immediately & subsequently', async () => {
  const prevLimit = process.env.LOGIN_RATE_LIMIT_MAX;
  const prevHrMax = process.env.HR_SIGNUP_RATE_LIMIT_MAX;
  process.env.LOGIN_RATE_LIMIT_MAX = '500';
  process.env.HR_SIGNUP_RATE_LIMIT_MAX = '50';

  const srv = await startTestServer();
  try {
    const anon = srv.createClient();
    const metaRes = await anon.get('/api/auth/registration-meta');
    assert.equal(metaRes.status, 200);
    const deptId = metaRes.data.departments[0].id;
    const branchId = metaRes.data.branches[0].id;
    const specId = metaRes.data.specialties[0].id;

    // 1. Patient create + immediate token + sign in
    const patClient = srv.createClient();
    const patReg = await patClient.post('/api/auth/register', {
      account_type: 'patient',
      full_name: 'Member Patient One',
      email: 'member.patient@example.com',
      mobile: '+1-555-7101',
      password: 'Password123',
      consent: true,
    });
    assert.equal(patReg.status, 201);
    assert.ok(patReg.data.accessToken);
    assert.equal(patReg.data.user.role, 'patient');
    assert.equal((await patClient.get('/api/auth/me')).status, 200);
    const patLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.patient@example.com',
      password: 'Password123',
      expected_portal: 'patient',
    });
    assert.equal(patLogin.status, 200);

    // 2. Candidate create + sign in on patient portal (with and without expected_role)
    const candClient = srv.createClient();
    const candReg = await candClient.post('/api/auth/register', {
      account_type: 'candidate',
      full_name: 'Member Candidate One',
      email: 'member.cand@example.com',
      mobile: '+1-555-7102',
      password: 'Password123',
    });
    assert.equal(candReg.status, 201);
    assert.ok(candReg.data.accessToken);
    assert.equal(candReg.data.user.role, 'candidate');
    const candLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.cand@example.com',
      password: 'Password123',
      expected_portal: 'patient',
    });
    assert.equal(candLogin.status, 200);
    assert.equal(candLogin.data.user.role, 'candidate');

    // 3. Doctor create + immediate token + sign in on doctor portal
    const docClient = srv.createClient();
    const docReg = await docClient.post('/api/auth/register', {
      account_type: 'doctor',
      requested_role: 'doctor',
      full_name: 'Dr. Member Doctor',
      email: 'member.doctor@hospital.org',
      mobile: '+1-555-7103',
      password: 'Password123',
      medical_registration_number: 'REG-MEM-7103',
      medical_council: 'National Medical Board',
      branch_id: branchId,
      department_id: deptId,
      specialty_id: specId,
      qualification: 'MBBS, MD',
    });
    assert.equal(docReg.status, 201);
    assert.ok(docReg.data.accessToken);
    assert.equal(docReg.data.user.role, 'doctor');
    const docLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.doctor@hospital.org',
      password: 'Password123',
      expected_portal: 'doctor',
    });
    assert.equal(docLogin.status, 200);

    // 4a. HR create via /api/auth/hr-signup + sign in on hr portal
    const hrClient1 = srv.createClient();
    const hrReg1 = await hrClient1.post('/api/auth/hr-signup', {
      full_name: 'Member HR Portal',
      email: 'member.hr1@hospital.org',
      phone: '+1-555-7104',
      password: 'Password123',
      confirm_password: 'Password123',
      form_started_at: Date.now() - 1000,
    });
    assert.equal(hrReg1.status, 201);
    assert.ok(hrReg1.data.accessToken);
    assert.equal(hrReg1.data.user.role, 'hr');
    assert.equal((await hrClient1.get('/api/hr/dashboard')).status, 200);
    const hrLogin1 = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.hr1@hospital.org',
      password: 'Password123',
      expected_portal: 'hr',
    });
    assert.equal(hrLogin1.status, 200);

    // 4b. HR create via unified /api/auth/register + sign in on hr portal
    const hrClient2 = srv.createClient();
    const hrReg2 = await hrClient2.post('/api/auth/register', {
      account_type: 'hr',
      full_name: 'Member HR Unified',
      email: 'member.hr2@hospital.org',
      mobile: '+1-555-7105',
      password: 'Password123',
    });
    assert.equal(hrReg2.status, 201);
    assert.ok(hrReg2.data.accessToken);
    assert.equal(hrReg2.data.user.role, 'hr');
    assert.equal((await hrClient2.get('/api/hr/dashboard')).status, 200);
    const hrLogin2 = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.hr2@hospital.org',
      password: 'Password123',
      expected_portal: 'hr',
    });
    assert.equal(hrLogin2.status, 200);

    // 5. All hospital staff roles create + immediate sign in on hospital_staff portal (and publisher/approver portals)
    const staffRoles = [
      'nurse',
      'receptionist',
      'lab_staff',
      'pharmacist',
      'radiologist',
      'accountant',
      'case_manager',
      'housekeeping',
      'housekeeping_supervisor',
      'bloodbank_staff',
      'external_coordinator',
      'publisher',
      'approver',
    ];
    for (let i = 0; i < staffRoles.length; i += 1) {
      const roleCode = staffRoles[i];
      const staffClient = srv.createClient();
      const email = `member.${roleCode}@hospital.org`;
      const regRes = await staffClient.post('/api/auth/register', {
        account_type: 'staff',
        requested_role: roleCode,
        full_name: `Member ${roleCode}`,
        email,
        mobile: `+1-555-72${String(i).padStart(2, '0')}`,
        password: 'Password123',
        branch_id: branchId,
        department_id: deptId,
      });
      assert.equal(regRes.status, 201, `Expected 201 for ${roleCode}`);
      assert.ok(regRes.data.accessToken, `Expected immediate token for ${roleCode}`);
      assert.equal(regRes.data.user.role, roleCode);
      assert.equal(regRes.data.user.account_status, 'Active');

      const portalName = roleCode === 'publisher' ? 'publisher' : roleCode === 'approver' ? 'approver' : 'hospital_staff';
      const relogRes = await srv.createClient().post('/api/auth/login', {
        identifier: email,
        password: 'Password123',
        expected_portal: portalName,
      });
      assert.equal(relogRes.status, 200, `Expected 200 relogin for ${roleCode} on ${portalName}`);
      assert.equal(relogRes.data.user.role, roleCode);
    }

    // 6. Department Admin & Super Admin create + sign in
    const dAdminRes = await srv.createClient().post('/api/auth/register-admin-hr', {
      account_type: 'department_admin',
      admin_scope: 'department_admin',
      full_name: 'Member Dept Admin',
      email: 'member.deptadmin@hospital.org',
      mobile: '+1-555-7301',
      department_id: deptId,
      verification_code: '1234department admin',
      password: 'Password123',
      confirm_password: 'Password123',
    });
    assert.equal(dAdminRes.status, 201);
    assert.ok(dAdminRes.data.accessToken);
    const dAdminLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.deptadmin@hospital.org',
      password: 'Password123',
      expected_portal: 'department_admin',
    });
    assert.equal(dAdminLogin.status, 200);

    const sAdminRes = await srv.createClient().post('/api/auth/register-admin-hr', {
      account_type: 'admin',
      admin_scope: 'super_admin',
      full_name: 'Member Super Admin',
      email: 'member.superadmin@hospital.org',
      mobile: '+1-555-7302',
      verification_code: '1234admin',
      password: 'Password123',
      confirm_password: 'Password123',
    });
    assert.equal(sAdminRes.status, 201);
    assert.ok(sAdminRes.data.accessToken);
    const sAdminLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'member.superadmin@hospital.org',
      password: 'Password123',
      expected_portal: 'admin',
    });
    assert.equal(sAdminLogin.status, 200);

    // 7. Existing stuck Pending Approval staff account gets activated by runMigrations
    const pendingRoleId = srv.db.get("SELECT id FROM roles WHERE code = 'pending_staff'").id;
    const stuckHash = bcrypt.hashSync('Password123', 10);
    const stuckStaff = srv.db.run(
      `INSERT INTO users (user_code, email, password_hash, full_name, phone, phone_normalized, role_id, branch_id, department_id, is_active, account_status)
       VALUES ('STF-OLD1', 'stuck.nurse@hospital.org', ?, 'Stuck Nurse', '+1-555-7399', '+15557399', ?, ?, ?, 1, 'Pending Approval')`,
      [stuckHash, pendingRoleId, branchId, deptId]
    );
    srv.db.run(
      `INSERT INTO staff_signup_requests (user_id, full_name, email, phone, requested_role, branch_id, department_id, status)
       VALUES (?, 'Stuck Nurse', 'stuck.nurse@hospital.org', '+1-555-7399', 'nurse', ?, ?, 'Pending')`,
      [stuckStaff.lastInsertRowid, branchId, deptId]
    );
    runMigrations(srv.db);
    const stuckLogin = await srv.createClient().post('/api/auth/login', {
      identifier: 'stuck.nurse@hospital.org',
      password: 'Password123',
      expected_portal: 'hospital_staff',
    });
    assert.equal(stuckLogin.status, 200);
    assert.equal(stuckLogin.data.user.role, 'nurse');
  } finally {
    if (prevLimit === undefined) delete process.env.LOGIN_RATE_LIMIT_MAX;
    else process.env.LOGIN_RATE_LIMIT_MAX = prevLimit;
    if (prevHrMax === undefined) delete process.env.HR_SIGNUP_RATE_LIMIT_MAX;
    else process.env.HR_SIGNUP_RATE_LIMIT_MAX = prevHrMax;
    await srv.close();
  }
});
