import assert from 'node:assert/strict';
import test from 'node:test';
import { startTestServer } from './helpers.js';

test('HR, Hospital Staff, Admin, and Department Admin receive complete self-scoped details and role access', async () => {
  const prevLimit = process.env.LOGIN_RATE_LIMIT_MAX;
  process.env.LOGIN_RATE_LIMIT_MAX = '500';
  const srv = await startTestServer();

  try {
    const anon = srv.createClient();

    // 1. Unauthenticated request must fail with 401
    const unauthRes = await anon.get('/api/auth/my-account-details');
    assert.equal(unauthRes.status, 401);

    // 2. Scoped demo credential previews include non-sensitive account metadata & access summaries
    for (const portal of ['hr', 'staff', 'admin', 'department-admin']) {
      const credsRes = await anon.get(`/api/auth/demo-credentials/${portal}`);
      assert.equal(credsRes.status, 200);
      assert.equal(credsRes.data.visible, true);
      assert.ok(credsRes.data.accounts.length >= 1);
      for (const acc of credsRes.data.accounts) {
        assert.ok(acc.access_summary && acc.access_summary.length > 5, `Expected access_summary on ${portal} (${acc.role})`);
        assert.ok(acc.branch, `Expected branch on ${portal} (${acc.role})`);
      }
    }

    // 3. Verify Admin, Department Admin, HR, and Hospital Staff logins & /api/auth/my-account-details
    const rolesToCheck = [
      {
        portal: 'admin',
        expectedPortal: 'admin',
        email: 'admin@demo.com',
        expectedModule: 'add_admin',
        expectedMetricKey: 'totalUsers',
      },
      {
        portal: 'department-admin',
        expectedPortal: 'department_admin',
        email: 'deptadmin@demo.com',
        expectedModule: 'employees',
        expectedMetricKey: 'department',
      },
      {
        portal: 'hr',
        expectedPortal: 'hr',
        email: 'hr@demo.com',
        expectedModule: 'payroll',
        expectedMetricKey: 'totalEmployees',
      },
      {
        portal: 'staff',
        expectedPortal: 'hospital_staff',
        email: 'nurse@demo.com',
        expectedModule: 'nursing_station',
        expectedMetricKey: 'pendingTasks',
      },
      {
        portal: 'staff',
        expectedPortal: 'hospital_staff',
        email: 'pharmacy@demo.com',
        expectedModule: 'prescriptions',
        expectedMetricKey: 'pendingRx',
      },
      {
        portal: 'staff',
        expectedPortal: 'hospital_staff',
        email: 'reception@demo.com',
        expectedModule: 'reception_desk',
        expectedMetricKey: 'todaysAppts',
      },
      {
        portal: 'staff',
        expectedPortal: 'hospital_staff',
        email: 'accounts@demo.com',
        expectedModule: 'billing',
        expectedMetricKey: 'pendingInvoices',
      },
    ];

    for (const entry of rolesToCheck) {
      const credsRes = await anon.get(`/api/auth/demo-credentials/${entry.portal}`);
      const acc = credsRes.data.accounts.find((a) => a.email === entry.email);
      assert.ok(acc, `Missing demo credential for ${entry.email} on ${entry.portal}`);

      const client = srv.createClient();
      const loginRes = await client.post('/api/auth/login', {
        identifier: acc.email,
        password: acc.password,
        expected_portal: entry.expectedPortal,
      });
      assert.equal(loginRes.status, 200, `Login failed for ${entry.email}`);
      assert.equal(loginRes.data.user.password_hash, undefined);
      assert.ok(loginRes.data.user.employee_code, `Missing employee_code for ${entry.email}`);
      assert.ok(loginRes.data.user.designation, `Missing designation for ${entry.email}`);
      assert.ok(Array.isArray(loginRes.data.user.permission_details) && loginRes.data.user.permission_details.length > 0);

      // Even if someone passes ?user_id=1, endpoint must strictly return authenticated user's own details
      const detailsRes = await client.get('/api/auth/my-account-details?user_id=1');
      assert.equal(detailsRes.status, 200);
      assert.equal(detailsRes.data.user.email, entry.email);
      assert.equal(detailsRes.data.user.password_hash, undefined);
      assert.ok(detailsRes.data.employeeProfile, `Missing employeeProfile for ${entry.email}`);
      assert.equal(detailsRes.data.employeeProfile.employee_code, loginRes.data.user.employee_code);
      assert.ok(Array.isArray(detailsRes.data.leaveBalances) && detailsRes.data.leaveBalances.length >= 3, `Expected leaveBalances for ${entry.email}`);
      assert.ok(Array.isArray(detailsRes.data.permissions) && detailsRes.data.permissions.length > 0);

      const moduleIds = new Set((detailsRes.data.authorizedModules || []).map((m) => m.id));
      assert.equal(moduleIds.has(entry.expectedModule), true, `Expected authorized module ${entry.expectedModule} for ${entry.email}`);

      const metricKeys = new Set((detailsRes.data.scopedSummary?.metrics || []).map((m) => m.key));
      assert.equal(metricKeys.has(entry.expectedMetricKey), true, `Expected scoped metric ${entry.expectedMetricKey} for ${entry.email}`);
    }
  } finally {
    await srv.close();
    if (prevLimit === undefined) delete process.env.LOGIN_RATE_LIMIT_MAX;
    else process.env.LOGIN_RATE_LIMIT_MAX = prevLimit;
  }
});
