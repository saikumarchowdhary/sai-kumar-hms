import assert from 'node:assert/strict';
import test from 'node:test';
import { startTestServer } from './helpers.js';

test('Appointments: doctor discovery, slot booking, double-booking conflict, reschedule, cancel', async () => {
  const ctx = await startTestServer();
  try {
    const pat = ctx.createClient();
    await pat.login('patient@demo.com', 'Patient@123');

    const docsRes = await pat.get('/api/doctors');
    assert.equal(docsRes.status, 200);
    assert.ok(docsRes.data.doctors.length >= 3);
    const docId = docsRes.data.doctors[0].id;

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const slotsRes = await pat.get(`/api/doctors/${docId}/slots?date=${tomorrow}`);
    assert.equal(slotsRes.status, 200);
    assert.ok(slotsRes.data.slots.length > 0);
    const freeSlot = slotsRes.data.slots.find((s) => s.status === 'Available');
    assert.ok(freeSlot);

    // Book slot
    const book1 = await pat.post('/api/appointments', {
      doctor_id: docId,
      appointment_date: tomorrow,
      appointment_time: freeSlot.slot_time,
      visit_type: 'In-Person',
      reason: 'Routine cardiac follow-up'
    });
    assert.equal(book1.status, 201);
    const aptId = book1.data.appointment.id;

    // Duplicate double booking blocked (409)
    const bookDup = await pat.post('/api/appointments', {
      doctor_id: docId,
      appointment_date: tomorrow,
      appointment_time: freeSlot.slot_time
    });
    assert.equal(bookDup.status, 409);

    // Reschedule to another slot
    const nextSlot = slotsRes.data.slots.find((s) => s.status === 'Available' && s.slot_time !== freeSlot.slot_time);
    const resched = await pat.patch(`/api/appointments/${aptId}/status`, {
      status: 'Rescheduled',
      new_date: tomorrow,
      new_time: nextSlot.slot_time
    });
    assert.equal(resched.status, 200);
    assert.equal(resched.data.appointment.status, 'Confirmed');
    assert.equal(resched.data.appointment.appointment_time, nextSlot.slot_time);

    // Cancel appointment frees the slot
    const cancel = await pat.patch(`/api/appointments/${aptId}/status`, { status: 'Cancelled' });
    assert.equal(cancel.status, 200);
    assert.equal(cancel.data.appointment.status, 'Cancelled');

    // Appointment history lists it
    const list = await pat.get('/api/appointments');
    assert.equal(list.status, 200);
    assert.ok(list.data.appointments.some((a) => a.id === aptId && a.status === 'Cancelled'));
  } finally {
    await ctx.close();
  }
});

test('Appointments: patient booking is visible to doctor, doctor accepts and attends while other doctors are blocked', async () => {
  const ctx = await startTestServer();
  try {
    const pat = ctx.createClient();
    await pat.login('patient@demo.com', 'Patient@123');

    const docsRes = await pat.get('/api/doctors');
    assert.equal(docsRes.status, 200);
    const demoDocsRes = await pat.get('/api/auth/demo-credentials/doctor');
    assert.equal(demoDocsRes.status, 200);
    const demoCreds = demoDocsRes.data.accounts || [];
    const targetCred = demoCreds[0];
    const otherCred = demoCreds[1];
    assert.ok(targetCred && otherCred);

    const targetDoc = docsRes.data.doctors.find((d) => d.email === targetCred.email);
    const otherDoc = docsRes.data.doctors.find((d) => d.email === otherCred.email);
    assert.ok(targetDoc && otherDoc);

    // Patient books an In-Person appointment through teleconsult booking route (UI default)
    const dayAfterTomorrow = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const slotsRes = await pat.get(`/api/teleconsult/slots?doctor_id=${targetDoc.id}&date=${dayAfterTomorrow}`);
    assert.equal(slotsRes.status, 200);
    const freeSlot = (slotsRes.data.slots || []).find((s) => !s.is_booked && !s.is_past);
    assert.ok(freeSlot);

    const bookRes = await pat.post('/api/teleconsult/appointments', {
      doctor_id: targetDoc.id,
      consultation_type: 'in_person',
      slot_start: freeSlot.slot_start,
      slot_end: freeSlot.slot_end,
      health_issue: 'Palpitations and mild shortness of breath',
      consent_given: true
    });
    assert.equal(bookRes.status, 201);
    const aptId = bookRes.data.appointment.id;
    assert.equal(bookRes.data.appointment.status, 'pending');

    // Other doctor cannot see, accept, or attend this appointment
    const otherClient = ctx.createClient();
    await otherClient.login(otherCred.email, otherCred.password);
    const otherQueue = await otherClient.get('/api/teleconsult/appointments');
    assert.equal(otherQueue.status, 200);
    assert.equal(otherQueue.data.appointments.some((a) => a.id === aptId), false);

    const forbiddenAccept = await otherClient.patch(`/api/teleconsult/appointments/${aptId}`, { status: 'confirmed' });
    assert.equal(forbiddenAccept.status, 403);
    const forbiddenAttend = await otherClient.patch(`/api/appointments/${aptId}/status`, { status: 'In Consultation' });
    assert.equal(forbiddenAttend.status, 403);

    // Assigned doctor sees booking in queue and dashboard
    const docClient = ctx.createClient();
    await docClient.login(targetCred.email, targetCred.password);

    const docQueue = await docClient.get('/api/teleconsult/appointments');
    assert.equal(docQueue.status, 200);
    assert.ok(docQueue.data.appointments.some((a) => a.id === aptId && a.consultation_type === 'in_person'));

    const docDash = await docClient.get('/api/doctors/me/dashboard');
    assert.equal(docDash.status, 200);
    assert.ok(docDash.data.appointments.some((a) => a.id === aptId));
    assert.ok(docDash.data.kpis.pendingConsultations >= 1);
    assert.ok(docDash.data.kpis.upcomingAppointments >= 1);

    // Doctor accepts booking
    const acceptRes = await docClient.patch(`/api/teleconsult/appointments/${aptId}`, { status: 'confirmed' });
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.data.appointment.status, 'confirmed');

    // Doctor attends appointment -> transitions to In Consultation and records started_at
    const attendRes = await docClient.patch(`/api/appointments/${aptId}/status`, { status: 'In Consultation' });
    assert.equal(attendRes.status, 200);
    assert.equal(attendRes.data.appointment.status, 'In Consultation');
    assert.ok(attendRes.data.appointment.started_at);

    // Doctor completes clinical consultation linked to appointment_id
    const consultRes = await docClient.post('/api/clinical/consultations', {
      appointment_id: aptId,
      patient_id: bookRes.data.appointment.patient_id,
      chief_complaint: 'Palpitations and mild shortness of breath',
      examination_notes: 'BP 124/80 mmHg, HR 78 bpm regular',
      diagnosis_text: 'Benign sinus tachycardia',
      icd_code: 'R00.0',
      severity: 'Mild',
      treatment_plan: 'Hydration and follow-up ECG',
      prescription_items: []
    });
    assert.equal(consultRes.status, 201);

    const patListAfter = await pat.get('/api/teleconsult/appointments');
    assert.equal(patListAfter.status, 200);
    const updatedPatApt = patListAfter.data.appointments.find((a) => a.id === aptId);
    assert.equal(updatedPatApt.status, 'Completed');
  } finally {
    await ctx.close();
  }
});

