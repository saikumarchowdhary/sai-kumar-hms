import assert from 'node:assert/strict';
import test from 'node:test';
import { startTestServer } from './helpers.js';

const EXPECTED_22_DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Neurosurgery',
  'Orthopedics',
  'Pediatrics',
  'Gynecology',
  'General Medicine',
  'Dermatology',
  'ENT',
  'Ophthalmology',
  'Urology',
  'Nephrology',
  'Gastroenterology',
  'Oncology',
  'Psychiatry',
  'Pulmonology',
  'Radiology',
  'Anesthesiology',
  'Emergency Medicine',
  'General Surgery',
  'Dentistry',
  'Physiotherapy',
];

test('Scoped /api/auth/demo-credentials/:portal strictly isolates credentials per role', async () => {
  const srv = await startTestServer();
  try {
    const client = srv.createClient();

    // Invalid / aggregate portal query must reject
    const invalidRes = await client.get('/api/auth/demo-credentials/all');
    assert.equal(invalidRes.status, 400);

    const portals = ['patient', 'doctor', 'admin', 'hr', 'staff', 'department-admin'];
    const collectedByPortal = {};

    for (const p of portals) {
      const r = await client.get(`/api/auth/demo-credentials/${p}`);
      assert.equal(r.status, 200, `Expected 200 for portal ${p}`);
      assert.equal(r.data.visible, true);
      assert.ok(Array.isArray(r.data.accounts) && r.data.accounts.length >= 1, `Expected demo accounts for ${p}`);
      for (const acc of r.data.accounts) {
        assert.equal(acc.badge, 'DEMO ONLY');
        assert.ok(acc.email && acc.password);
      }
      collectedByPortal[p] = r.data.accounts;
    }

    // Strict non-leak assertions
    const adminEmails = new Set(collectedByPortal.admin.map((a) => a.email));
    const patientEmails = new Set(collectedByPortal.patient.map((a) => a.email));
    const doctorEmails = new Set(collectedByPortal.doctor.map((a) => a.email));
    const hrEmails = new Set(collectedByPortal.hr.map((a) => a.email));
    const deptAdminEmails = new Set(collectedByPortal['department-admin'].map((a) => a.email));

    assert.ok(adminEmails.has('admin@demo.com'));
    assert.ok(patientEmails.has('patient@demo.com'));
    assert.ok(hrEmails.has('hr@demo.com'));
    assert.ok(deptAdminEmails.has('deptadmin@demo.com'));

    for (const p of ['patient', 'doctor', 'hr', 'staff', 'department-admin']) {
      for (const acc of collectedByPortal[p]) {
        assert.equal(adminEmails.has(acc.email), false, `Admin credential leaked on ${p}`);
      }
    }
    for (const p of ['doctor', 'admin', 'hr', 'staff', 'department-admin']) {
      for (const acc of collectedByPortal[p]) {
        assert.equal(patientEmails.has(acc.email), false, `Patient credential leaked on ${p}`);
      }
    }
    for (const p of ['patient', 'admin', 'hr', 'staff', 'department-admin']) {
      for (const acc of collectedByPortal[p]) {
        assert.equal(doctorEmails.has(acc.email), false, `Doctor credential leaked on ${p}`);
      }
    }

    // All 22 clinical department doctors present with unique passwords
    const docList = collectedByPortal.doctor;
    assert.equal(docList.length, 22);
    const docDepts = new Set(docList.map((d) => d.department));
    for (const reqDept of EXPECTED_22_DEPARTMENTS) {
      assert.equal(docDepts.has(reqDept), true, `Missing doctor department: ${reqDept}`);
    }
    const uniqueDocPasswords = new Set(docList.map((d) => d.password));
    assert.equal(uniqueDocPasswords.size, 22, 'Every demo doctor must have a unique non-universal password');

    // Verify all passwords in DB are bcrypt hashes (never plaintext)
    const nonBcrypt = srv.db.all("SELECT email, password_hash FROM users WHERE password_hash NOT LIKE '$2%'");
    assert.equal(nonBcrypt.length, 0);

    // Gating when DEMO_ACCOUNTS_VISIBLE=false or NODE_ENV=production
    const prevVisible = process.env.DEMO_ACCOUNTS_VISIBLE;
    process.env.DEMO_ACCOUNTS_VISIBLE = 'false';
    const hiddenRes = await client.get('/api/auth/demo-credentials/patient');
    assert.equal(hiddenRes.status, 200);
    assert.equal(hiddenRes.data.visible, false);
    assert.deepEqual(hiddenRes.data.accounts, []);
    if (prevVisible === undefined) delete process.env.DEMO_ACCOUNTS_VISIBLE;
    else process.env.DEMO_ACCOUNTS_VISIBLE = prevVisible;
  } finally {
    await srv.close();
  }
});

test('All 22 department demo doctors authenticate on doctor portal and have strict clinical isolation', async () => {
  const prevLimit = process.env.LOGIN_RATE_LIMIT_MAX;
  process.env.LOGIN_RATE_LIMIT_MAX = '500';
  const srv = await startTestServer();
  try {
    const anon = srv.createClient();
    const docCredsRes = await anon.get('/api/auth/demo-credentials/doctor');
    assert.equal(docCredsRes.status, 200);
    const doctors = docCredsRes.data.accounts;
    assert.equal(doctors.length, 22);

    // Patient MRN-1001 belongs exclusively to doctor@demo.com, NOT to any of the 22 department cohort doctors
    const pat1 = srv.db.get("SELECT id FROM patient_profiles WHERE patient_code = 'MRN-1001'");
    assert.ok(pat1?.id);

    for (const doc of doctors) {
      const docClient = srv.createClient();
      const loginRes = await docClient.post('/api/auth/login', {
        identifier: doc.email,
        password: doc.password,
        expected_portal: 'doctor',
      });
      assert.equal(loginRes.status, 200, `Login failed for ${doc.email}`);
      assert.equal(loginRes.data.user.role, 'doctor');

      const dashRes = await docClient.get('/api/doctors/me/dashboard');
      assert.equal(dashRes.status, 200);
      assert.ok(dashRes.data.doctor?.id);

      const patListRes = await docClient.get('/api/patients');
      assert.equal(patListRes.status, 200);
      const visiblePatIds = new Set((patListRes.data.patients || []).map((p) => p.id));
      assert.equal(visiblePatIds.has(pat1.id), false, `${doc.email} must not see unassigned patient MRN-1001`);

      const forbiddenPatRes = await docClient.get(`/api/patients/${pat1.id}`);
      assert.equal(forbiddenPatRes.status, 403, `${doc.email} must receive 403 on unassigned patient`);

      const forbiddenRecRes = await docClient.get(`/api/clinical/records/${pat1.id}`);
      assert.equal(forbiddenRecRes.status, 403, `${doc.email} must receive 403 on unassigned clinical records`);

      // Must also be blocked from logging into admin / patient / hr / hospital_staff / department_admin portals
      for (const badPortal of ['patient', 'admin', 'hr', 'hospital_staff', 'department_admin']) {
        const crossRes = await srv.createClient().post('/api/auth/login', {
          identifier: doc.email,
          password: doc.password,
          expected_portal: badPortal,
        });
        assert.equal(crossRes.status, 403, `${doc.email} should be blocked from ${badPortal} portal`);
      }
    }
  } finally {
    await srv.close();
    if (prevLimit === undefined) delete process.env.LOGIN_RATE_LIMIT_MAX;
    else process.env.LOGIN_RATE_LIMIT_MAX = prevLimit;
  }
});

test('Role-based portal authentication blocks cross-role dashboard access across all 6 portals', async () => {
  const prevLimit = process.env.LOGIN_RATE_LIMIT_MAX;
  process.env.LOGIN_RATE_LIMIT_MAX = '500';
  const srv = await startTestServer();
  try {
    const anon = srv.createClient();
    const matrix = [
      { portal: 'patient', expectedPortal: 'patient', disallowed: ['doctor', 'admin', 'hr', 'hospital_staff', 'department_admin'] },
      { portal: 'admin', expectedPortal: 'admin', disallowed: ['patient', 'doctor', 'hr', 'hospital_staff', 'department_admin'] },
      { portal: 'hr', expectedPortal: 'hr', disallowed: ['patient', 'doctor', 'admin', 'hospital_staff', 'department_admin'] },
      { portal: 'staff', expectedPortal: 'hospital_staff', disallowed: ['patient', 'doctor', 'admin', 'hr', 'department_admin'] },
      { portal: 'department-admin', expectedPortal: 'department_admin', disallowed: ['patient', 'doctor', 'admin', 'hr', 'hospital_staff'] },
    ];

    for (const row of matrix) {
      const credsRes = await anon.get(`/api/auth/demo-credentials/${row.portal}`);
      assert.equal(credsRes.status, 200);
      for (const acc of credsRes.data.accounts) {
        const okRes = await srv.createClient().post('/api/auth/login', {
          identifier: acc.email,
          password: acc.password,
          expected_portal: row.expectedPortal,
        });
        assert.equal(okRes.status, 200, `Expected ${acc.email} to log in on ${row.expectedPortal}`);

        for (const badPortal of row.disallowed) {
          const badRes = await srv.createClient().post('/api/auth/login', {
            identifier: acc.email,
            password: acc.password,
            expected_portal: badPortal,
          });
          assert.equal(badRes.status, 403, `Expected ${acc.email} to be rejected on ${badPortal}`);
        }
      }
    }
  } finally {
    await srv.close();
    if (prevLimit === undefined) delete process.env.LOGIN_RATE_LIMIT_MAX;
    else process.env.LOGIN_RATE_LIMIT_MAX = prevLimit;
  }
});
