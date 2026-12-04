import bcrypt from 'bcryptjs';
import { normalizePhone } from '../services/phone.js';

export const CLINICAL_DEPARTMENT_DOCTORS = [
  {
    code: 'DOC-CARD22',
    email: 'cardiology@demo-hospital.com',
    pass: 'Cardio!841',
    name: 'Dr. Adrian Cole',
    phone: '+1-555-3201',
    dept: 'Cardiology',
    displayDept: 'Cardiology',
    specialty: 'Cardiologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0101',
    degrees: 'MBBS, MD, DM (Cardiology), FACC',
    expertise: 'Interventional cardiology, heart failure management, cardiac rhythm care',
    experience: 16,
    fee: 545,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Exertional chest tightness and mild palpitations',
    sampleDiagnosis: 'Stable angina pectoris — Cardiology evaluation',
    sampleIcd: 'I20.8',
    sampleRx: { name: 'Amlodipine 5mg', dosage: '5mg', freq: 'Once daily', duration: '30 days' }
  },
  {
    code: 'DOC-NEUR22',
    email: 'neurology@demo-hospital.com',
    pass: 'Neuro!752',
    name: 'Dr. Mei Chen-Lin',
    phone: '+1-555-3202',
    dept: 'Neurology',
    displayDept: 'Neurology',
    specialty: 'Neurologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0102',
    degrees: 'MBBS, MD, PhD (Neurology)',
    expertise: 'Migraine disorders, epilepsy, peripheral neuropathy',
    experience: 14,
    fee: 550,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Recurrent unilateral throbbing headaches with photophobia',
    sampleDiagnosis: 'Chronic migraine without aura',
    sampleIcd: 'G43.9',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'Twice daily PRN', duration: '14 days' }
  },
  {
    code: 'DOC-NSUR22',
    email: 'neurosurgery@demo-hospital.com',
    pass: 'NSurg!639',
    name: 'Dr. Marcus Thorne',
    phone: '+1-555-3203',
    dept: 'Neurosurgery',
    displayDept: 'Neurosurgery',
    specialty: 'Neurosurgeon',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0103',
    degrees: 'MBBS, MS, MCh (Neurosurgery)',
    expertise: 'Minimally invasive spine surgery, cranial microsurgery',
    experience: 17,
    fee: 595,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Lumbar radiculopathy radiating to left lower extremity',
    sampleDiagnosis: 'Lumbar intervertebral disc herniation L4-L5',
    sampleIcd: 'M51.16',
    sampleRx: { name: 'Ibuprofen 400mg', dosage: '400mg', freq: 'Twice daily after meals', duration: '10 days' }
  },
  {
    code: 'DOC-ORTH22',
    email: 'orthopedics@demo-hospital.com',
    pass: 'Ortho!418',
    name: 'Dr. Michael Chang',
    phone: '+1-555-3204',
    dept: 'Orthopedics',
    displayDept: 'Orthopedics',
    specialty: 'Orthopedic Doctor',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0104',
    degrees: 'MBBS, MS (Orthopedics), FICS',
    expertise: 'Joint reconstruction, arthroscopy, sports injury rehabilitation',
    experience: 15,
    fee: 535,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Right knee stiffness and medial joint line tenderness',
    sampleDiagnosis: 'Primary osteoarthritis of right knee',
    sampleIcd: 'M17.11',
    sampleRx: { name: 'Ibuprofen 400mg', dosage: '400mg', freq: 'Twice daily', duration: '14 days' }
  },
  {
    code: 'DOC-PED22',
    email: 'pediatrics@demo-hospital.com',
    pass: 'Pedia!927',
    name: 'Dr. Emily Watson',
    phone: '+1-555-3205',
    dept: 'Pediatrics',
    displayDept: 'Pediatrics',
    specialty: 'Pediatrician',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0105',
    degrees: 'MBBS, MD (Pediatrics), FAAP',
    expertise: 'Pediatric wellness, childhood respiratory care, immunization',
    experience: 11,
    fee: 500,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1005',
    sampleComplaint: 'Seasonal cough and low-grade fever in pediatric follow-up',
    sampleDiagnosis: 'Acute upper respiratory tract infection',
    sampleIcd: 'J06.9',
    sampleRx: { name: 'Amoxicillin 500mg', dosage: '250mg', freq: 'Three times daily', duration: '7 days' }
  },
  {
    code: 'DOC-GYN22',
    email: 'gynecology@demo-hospital.com',
    pass: 'Gynec!364',
    name: 'Dr. Sophia Morales',
    phone: '+1-555-3206',
    dept: 'Gynecology',
    displayDept: 'Gynecology',
    specialty: 'Gynecologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0106',
    degrees: 'MBBS, MD (OB/GYN), FACOG',
    expertise: 'Minimally invasive gynecology, preventive women health, endocrinology',
    experience: 13,
    fee: 520,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Annual gynecological screening and wellness consultation',
    sampleDiagnosis: 'Routine gynecological health supervision',
    sampleIcd: 'Z01.419',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'As needed', duration: '7 days' }
  },
  {
    code: 'DOC-GM22',
    email: 'medicine@demo-hospital.com',
    pass: 'GenMed!503',
    name: 'Dr. Robert Chen',
    phone: '+1-555-3207',
    dept: 'General Medicine',
    displayDept: 'General Medicine',
    specialty: 'General Physician',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0107',
    degrees: 'MBBS, MD (Internal Medicine), FACP',
    expertise: 'Internal medicine, metabolic care, preventive adult health',
    experience: 14,
    fee: 500,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Elevated fasting glucose and fatigue during annual physical',
    sampleDiagnosis: 'Type 2 diabetes mellitus without complications',
    sampleIcd: 'E11.9',
    sampleRx: { name: 'Metformin 500mg', dosage: '500mg', freq: 'Once daily with dinner', duration: '30 days' }
  },
  {
    code: 'DOC-DERM22',
    email: 'dermatology@demo-hospital.com',
    pass: 'Derma!219',
    name: 'Dr. Priya Sharma',
    phone: '+1-555-3208',
    dept: 'Dermatology',
    displayDept: 'Dermatology',
    specialty: 'Dermatologist',
    branch: 'NORTH',
    regNum: 'REG-DEPT-0108',
    degrees: 'MBBS, MD (Dermatology)',
    expertise: 'Clinical dermatology, eczema, allergic skin disorders',
    experience: 9,
    fee: 500,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1005',
    sampleComplaint: 'Pruritic erythematous plaques over forearms',
    sampleDiagnosis: 'Allergic contact dermatitis',
    sampleIcd: 'L23.9',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN', duration: '5 days' }
  },
  {
    code: 'DOC-ENT22',
    email: 'ent@demo-hospital.com',
    pass: 'EntCare!684',
    name: 'Dr. Tariq Al-Mansoor',
    phone: '+1-555-3209',
    dept: 'ENT',
    displayDept: 'ENT',
    specialty: 'ENT Specialist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0109',
    degrees: 'MBBS, MS (ENT, Head & Neck Surgery)',
    expertise: 'Sinus endoscopy, otology, voice and airway disorders',
    experience: 10,
    fee: 505,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Nasal congestion and maxillary sinus pressure for 10 days',
    sampleDiagnosis: 'Acute maxillary sinusitis',
    sampleIcd: 'J01.00',
    sampleRx: { name: 'Amoxicillin 500mg', dosage: '500mg', freq: 'Three times daily', duration: '7 days' }
  },
  {
    code: 'DOC-OPHT22',
    email: 'ophthalmology@demo-hospital.com',
    pass: 'Ophth!745',
    name: 'Dr. Hannah Cho',
    phone: '+1-555-3210',
    dept: 'Ophthalmology',
    displayDept: 'Ophthalmology',
    specialty: 'Ophthalmologist',
    branch: 'NORTH',
    regNum: 'REG-DEPT-0110',
    degrees: 'MBBS, MD (Ophthalmology)',
    expertise: 'Retinal screening, glaucoma management, cataract care',
    experience: 11,
    fee: 510,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Blurred distance vision and digital eye strain',
    sampleDiagnosis: 'Myopia and dry eye syndrome',
    sampleIcd: 'H52.13',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN headache', duration: '7 days' }
  },
  {
    code: 'DOC-URO22',
    email: 'urology@demo-hospital.com',
    pass: 'Urolo!892',
    name: 'Dr. Henrik Lindqvist',
    phone: '+1-555-3211',
    dept: 'Urology',
    displayDept: 'Urology',
    specialty: 'Urologist',
    branch: 'SOUTH',
    regNum: 'REG-DEPT-0111',
    degrees: 'MBBS, MS, MCh (Urology)',
    expertise: 'Endourology, kidney stone management, urological surgery',
    experience: 12,
    fee: 530,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Mild flank discomfort and urinary frequency',
    sampleDiagnosis: 'Nephrolithiasis follow-up (non-obstructive)',
    sampleIcd: 'N20.0',
    sampleRx: { name: 'Ibuprofen 400mg', dosage: '400mg', freq: 'Twice daily PRN', duration: '7 days' }
  },
  {
    code: 'DOC-NEPH22',
    email: 'nephrology@demo-hospital.com',
    pass: 'Nephro!351',
    name: 'Dr. Amara Okafor',
    phone: '+1-555-3212',
    dept: 'Nephrology',
    displayDept: 'Nephrology',
    specialty: 'Nephrologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0112',
    degrees: 'MBBS, MD, DM (Nephrology)',
    expertise: 'Chronic kidney disease management, hypertension, electrolyte care',
    experience: 11,
    fee: 535,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Routine renal function and blood pressure follow-up',
    sampleDiagnosis: 'Chronic kidney disease, stage 2',
    sampleIcd: 'N18.2',
    sampleRx: { name: 'Amlodipine 5mg', dosage: '5mg', freq: 'Once daily', duration: '30 days' }
  },
  {
    code: 'DOC-GAST22',
    email: 'gastroenterology@demo-hospital.com',
    pass: 'Gastro!617',
    name: 'Dr. Daniel Novak',
    phone: '+1-555-3213',
    dept: 'Gastroenterology',
    displayDept: 'Gastroenterology',
    specialty: 'Gastroenterologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0113',
    degrees: 'MBBS, MD, DM (Gastroenterology)',
    expertise: 'Therapeutic endoscopy, hepatology, inflammatory bowel care',
    experience: 13,
    fee: 540,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Post-prandial epigastric burning and mild reflux',
    sampleDiagnosis: 'Gastroesophageal reflux disease without esophagitis',
    sampleIcd: 'K21.9',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN', duration: '10 days' }
  },
  {
    code: 'DOC-ONC22',
    email: 'oncology@demo-hospital.com',
    pass: 'Onco!476',
    name: 'Dr. Arjun Kulkarni',
    phone: '+1-555-3214',
    dept: 'Oncology',
    displayDept: 'Oncology',
    specialty: 'Oncologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0114',
    degrees: 'MBBS, MD, DM (Medical Oncology)',
    expertise: 'Precision oncology, hematologic care, survivorship surveillance',
    experience: 17,
    fee: 585,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Quarterly surveillance blood work and oncology review',
    sampleDiagnosis: 'Long-term remission surveillance checkup',
    sampleIcd: 'Z08',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN', duration: '14 days' }
  },
  {
    code: 'DOC-PSY22',
    email: 'psychiatry@demo-hospital.com',
    pass: 'Psych!825',
    name: 'Dr. Julian Reid',
    phone: '+1-555-3215',
    dept: 'Psychiatry & Behavioral Health',
    displayDept: 'Psychiatry',
    specialty: 'Psychiatrist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0115',
    degrees: 'MBBS, MD (Psychiatry), FAPA',
    expertise: 'Mood and anxiety disorders, sleep medicine, behavioral therapy',
    experience: 14,
    fee: 535,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1005',
    sampleComplaint: 'Sleep initiation difficulty and work-related stress',
    sampleDiagnosis: 'Generalized anxiety and adjustment insomnia',
    sampleIcd: 'F41.1',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN tension headache', duration: '10 days' }
  },
  {
    code: 'DOC-PULM22',
    email: 'pulmonology@demo-hospital.com',
    pass: 'Pulmo!938',
    name: 'Dr. Farah Haddad',
    phone: '+1-555-3216',
    dept: 'Pulmonology',
    displayDept: 'Pulmonology',
    specialty: 'Pulmonologist',
    branch: 'NORTH',
    regNum: 'REG-DEPT-0116',
    degrees: 'MBBS, MD (Pulmonary Medicine), FCCP',
    expertise: 'Asthma, COPD, sleep apnea, pulmonary critical care',
    experience: 10,
    fee: 525,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1006',
    sampleComplaint: 'Mild nocturnal wheezing during seasonal transition',
    sampleDiagnosis: 'Mild persistent bronchial asthma',
    sampleIcd: 'J45.30',
    sampleRx: { name: 'Amoxicillin 500mg', dosage: '500mg', freq: 'Twice daily if febrile', duration: '5 days' }
  },
  {
    code: 'DOC-RAD22',
    email: 'radiology@demo-hospital.com',
    pass: 'Radio!164',
    name: 'Dr. Nina Volkov-Ray',
    phone: '+1-555-3217',
    dept: 'Radiology',
    displayDept: 'Radiology',
    specialty: 'Radiologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0117',
    degrees: 'MBBS, MD (Radiodiagnosis), FRCR',
    expertise: 'Cross-sectional MRI, cardiac CT, interventional diagnostics',
    experience: 12,
    fee: 515,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Diagnostic imaging review for chest radiograph',
    sampleDiagnosis: 'Normal cardiopulmonary imaging baseline',
    sampleIcd: 'Z01.89',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'PRN', duration: '5 days' }
  },
  {
    code: 'DOC-ANES22',
    email: 'anesthesiology@demo-hospital.com',
    pass: 'Anesth!529',
    name: 'Dr. Mateo Silva',
    phone: '+1-555-3218',
    dept: 'Anesthesiology',
    displayDept: 'Anesthesiology',
    specialty: 'Anesthesiologist',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0118',
    degrees: 'MBBS, MD (Anesthesiology), FASA',
    expertise: 'Perioperative anesthesia, regional nerve blocks, pain clinic',
    experience: 14,
    fee: 540,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Pre-anesthetic airway and cardiopulmonary fitness clearance',
    sampleDiagnosis: 'ASA Class II pre-operative clearance',
    sampleIcd: 'Z01.818',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'Pre-op PRN', duration: '3 days' }
  },
  {
    code: 'DOC-EM22',
    email: 'emergency@demo-hospital.com',
    pass: 'Emerg!703',
    name: 'Dr. Rachel Sterling',
    phone: '+1-555-3219',
    dept: 'Emergency Medicine',
    displayDept: 'Emergency Medicine',
    specialty: 'Emergency Medicine Doctor',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0119',
    degrees: 'MBBS, MD (Emergency Medicine), FACEP',
    expertise: 'Acute trauma resuscitation, rapid triage, emergency stabilization',
    experience: 12,
    fee: 515,
    workingDays: 'Mon,Tue,Wed,Thu,Fri,Sat',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Acute minor laceration & post-triage wound review',
    sampleDiagnosis: 'Superficial forearm laceration — healing well',
    sampleIcd: 'S51.819A',
    sampleRx: { name: 'Amoxicillin 500mg', dosage: '500mg', freq: 'Twice daily', duration: '5 days' }
  },
  {
    code: 'DOC-GSUR22',
    email: 'surgery@demo-hospital.com',
    pass: 'GSurg!286',
    name: 'Dr. Nathan Hayes',
    phone: '+1-555-3220',
    dept: 'General Surgery',
    displayDept: 'General Surgery',
    specialty: 'General Physician',
    branch: 'MAIN',
    regNum: 'REG-DEPT-0120',
    degrees: 'MBBS, MS (General Surgery), FACS',
    expertise: 'Laparoscopic surgery, hernia repair, acute surgical care',
    experience: 15,
    fee: 555,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1003',
    sampleComplaint: 'Post-operative incision inspection and laparoscopic follow-up',
    sampleDiagnosis: 'Post-cholecystectomy recovery — uncomplicated',
    sampleIcd: 'Z48.01',
    sampleRx: { name: 'Paracetamol 500mg', dosage: '500mg', freq: 'Every 8 hours PRN', duration: '5 days' }
  },
  {
    code: 'DOC-DENT22',
    email: 'dentistry@demo-hospital.com',
    pass: 'Dental!642',
    name: 'Dr. Chloe Bennett',
    phone: '+1-555-3221',
    dept: 'Dental Care',
    displayDept: 'Dentistry',
    specialty: 'Dentist',
    branch: 'SOUTH',
    regNum: 'REG-DEPT-0121',
    degrees: 'BDS, DDS (Oral & Maxillofacial Surgery)',
    expertise: 'Restorative dentistry, periodontal care, wisdom tooth surgery',
    experience: 8,
    fee: 500,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1005',
    sampleComplaint: 'Sensitivity in lower right molar during cold drinks',
    sampleDiagnosis: 'Early dental caries without pulpitis',
    sampleIcd: 'K02.9',
    sampleRx: { name: 'Ibuprofen 400mg', dosage: '400mg', freq: 'PRN dental discomfort', duration: '5 days' }
  },
  {
    code: 'DOC-PHYS22',
    email: 'physiotherapy@demo-hospital.com',
    pass: 'Physio!495',
    name: 'Dr. Liam Walsh',
    phone: '+1-555-3222',
    dept: 'Physiotherapy & Rehabilitation',
    displayDept: 'Physiotherapy',
    specialty: 'Physiotherapist',
    branch: 'NORTH',
    regNum: 'REG-DEPT-0122',
    degrees: 'BPT, DPT (Orthopedic & Sports Rehabilitation)',
    expertise: 'Post-operative joint mobility, spine rehabilitation, gait training',
    experience: 7,
    fee: 500,
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    slotMinutes: 30,
    cohortMrn: 'MRN-1004',
    sampleComplaint: 'Shoulder range-of-motion stiffness following rotator cuff strain',
    sampleDiagnosis: 'Adhesive capsulitis / rehabilitation stage',
    sampleIcd: 'M75.00',
    sampleRx: { name: 'Ibuprofen 400mg', dosage: '400mg', freq: 'Once daily pre-therapy PRN', duration: '10 days' }
  }
];

export function seedClinicalDepartmentDoctors(db) {
  const doctorRole = db.get("SELECT id FROM roles WHERE code = 'doctor'");
  if (!doctorRole) return;

  const branchMap = Object.fromEntries(db.all('SELECT id, code FROM branches').map((b) => [b.code, b.id]));
  const deptMap = Object.fromEntries(db.all('SELECT id, name FROM departments').map((d) => [d.name, d.id]));
  const specRows = db.all('SELECT id, name, department_id FROM specialties');

  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const tomorrowStr = new Date(today.getTime() + 86400000).toISOString().slice(0, 10);
  const pastStr = new Date(today.getTime() - 4 * 86400000).toISOString().slice(0, 10);

  const medMap = Object.fromEntries(db.all('SELECT id, name FROM medicines').map((m) => [m.name, m.id]));
  const cbcTest = db.get("SELECT id, unit, reference_range FROM lab_tests WHERE code = 'CBC'") || db.get('SELECT id, unit, reference_range FROM lab_tests ORDER BY id LIMIT 1');
  const labActor = db.get("SELECT id FROM users WHERE email = 'lab@demo.com'") || db.get('SELECT id FROM users ORDER BY id LIMIT 1');
  const patRole = db.get("SELECT id FROM roles WHERE code = 'patient'");
  const nurseActor = db.get("SELECT id FROM users WHERE email = 'nurse@demo.com'") || labActor;
  const adminActor = db.get("SELECT id FROM users WHERE email = 'admin@demo.com'") || labActor;

  // Idempotently guarantee cohort demo patients (MRN-1003..MRN-1006) & discharged admission (ADM-2026-002)
  if (patRole) {
    const cohortPatients = [
      { uCode: 'PAT-1003', mrn: 'MRN-1003', email: 'olivia.turner@demo.com', pass: 'OliviaPat#1003', name: 'Olivia Turner', phone: '+1-555-1003', dob: '1986-03-19', gender: 'Female', blood: 'B+', addr: '112 Maple Crest Ave, Metro City', ecName: 'Ethan Turner', ecPhone: '+1-555-2003' },
      { uCode: 'PAT-1004', mrn: 'MRN-1004', email: 'marcus.bell@demo.com', pass: 'MarcusPat#1004', name: 'Marcus Bell', phone: '+1-555-1004', dob: '1978-08-05', gender: 'Male', blood: 'O-', addr: '48 Cedar Ridge Blvd, Metro City', ecName: 'Claire Bell', ecPhone: '+1-555-2004' },
      { uCode: 'PAT-1005', mrn: 'MRN-1005', email: 'sophia.patel@demo.com', pass: 'SophiaPat#1005', name: 'Sophia Patel', phone: '+1-555-1005', dob: '2014-06-27', gender: 'Female', blood: 'A-', addr: '309 Brookside Rd, Metro City', ecName: 'Rohan Patel', ecPhone: '+1-555-2005' },
      { uCode: 'PAT-1006', mrn: 'MRN-1006', email: 'daniel.brooks@demo.com', pass: 'DanielPat#1006', name: 'Daniel Brooks', phone: '+1-555-1006', dob: '1984-12-09', gender: 'Male', blood: 'AB+', addr: '640 Harbor View Dr, Metro City', ecName: 'Grace Brooks', ecPhone: '+1-555-2006' }
    ];
    for (const cp of cohortPatients) {
      let cpUser = db.get('SELECT id FROM users WHERE lower(email) = lower(?)', [cp.email]);
      if (!cpUser) {
        const cpHash = bcrypt.hashSync(cp.pass, 10);
        const info = db.run(
          `INSERT INTO users (user_code, email, password_hash, full_name, phone, phone_normalized, role_id, branch_id, is_active, is_demo, account_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'Active')`,
          [cp.uCode, cp.email, cpHash, cp.name, cp.phone, normalizePhone(cp.phone), patRole.id, branchMap['MAIN'] || 1]
        );
        cpUser = { id: info.lastInsertRowid };
      } else {
        db.run('UPDATE users SET is_demo = 1, is_active = 1 WHERE id = ?', [cpUser.id]);
      }
      let cpProf = db.get('SELECT id FROM patient_profiles WHERE patient_code = ?', [cp.mrn]);
      if (!cpProf) {
        const pInfo = db.run(
          `INSERT INTO patient_profiles (user_id, patient_code, dob, gender, blood_group, address, emergency_contact_name, emergency_contact_phone, profile_completion)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 90)`,
          [cpUser.id, cp.mrn, cp.dob, cp.gender, cp.blood, cp.addr, cp.ecName, cp.ecPhone]
        );
        cpProf = { id: pInfo.lastInsertRowid };
        if (nurseActor) {
          db.run(
            `INSERT INTO patient_vitals (patient_id, encounter_type, blood_pressure, pulse, temperature, respiratory_rate, oxygen_saturation, height_cm, weight_kg, recorded_by, created_at)
             VALUES (?, 'OPD', '120/78', 74, 36.8, 16, 98, 170, 68.0, ?, datetime('now', '-2 days'))`,
            [cpProf.id, nurseActor.id]
          );
        }
      }
    }

    const pat6 = db.get('SELECT id FROM patient_profiles WHERE patient_code = ?', ['MRN-1006']);
    const docMed2 = db.get("SELECT id FROM doctor_profiles WHERE doctor_code = 'DOC-2002'") || db.get('SELECT id FROM doctor_profiles ORDER BY id LIMIT 1');
    const ward2Bed = db.get("SELECT id FROM beds WHERE bed_code = 'B-201-1'") || db.get('SELECT id FROM beds ORDER BY id LIMIT 1');
    if (pat6 && docMed2 && ward2Bed && adminActor) {
      db.run(
        `INSERT OR IGNORE INTO admissions (admission_ref, patient_id, department_id, doctor_id, bed_id, admission_type, reason, status, admitted_at, discharged_at, created_by)
         VALUES ('ADM-2026-002', ?, ?, ?, ?, 'Elective', 'Observation for respiratory infection & hydration (Sample)', 'Discharged', datetime('now', '-7 days'), datetime('now', '-4 days'), ?)`,
        [pat6.id, deptMap['General Medicine'] || 1, docMed2.id, ward2Bed.id, adminActor.id]
      );
      const adm2 = db.get('SELECT id FROM admissions WHERE admission_ref = ?', ['ADM-2026-002']);
      if (adm2 && !db.get('SELECT id FROM discharge_records WHERE admission_id = ?', [adm2.id])) {
        db.run(
          `INSERT INTO discharge_records (admission_id, patient_id, summary, follow_up_instructions, checklist_json, discharged_by, discharged_at)
           VALUES (?, ?, 'Patient clinically stabilized with normal oxygen saturation and afebrile course (Sample Demo).', 'Follow up in Pulmonology OPD in 10 days; complete oral course and maintain hydration.', '{"medsReviewed":true,"billingCleared":true}', ?, datetime('now', '-4 days'))`,
          [adm2.id, pat6.id, adminActor.id]
        );
      }
    }
  }

  for (let idx = 0; idx < CLINICAL_DEPARTMENT_DOCTORS.length; idx += 1) {
    const d = CLINICAL_DEPARTMENT_DOCTORS[idx];
    const branchId = branchMap[d.branch] || 1;
    const deptId = deptMap[d.dept] || deptMap['General Medicine'] || 1;
    const specRow = specRows.find((s) => s.name === d.specialty) || specRows.find((s) => s.department_id === deptId) || specRows[0];
    const specialtyId = specRow ? specRow.id : 1;

    // Each doctor has their OWN unique hashed password (never shared across doctors)
    const docPass = bcrypt.hashSync(d.pass, 10);
    const normPhone = normalizePhone(d.phone) || null;

    let userRow = db.get('SELECT id, role_id, is_active, account_status FROM users WHERE lower(email) = lower(?)', [d.email]);
    if (!userRow) {
      const uInfo = db.run(
        `INSERT INTO users (user_code, email, password_hash, full_name, phone, phone_normalized, role_id, branch_id, department_id, is_active, is_demo, account_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'Active')`,
        [d.code, d.email, docPass, d.name, d.phone, normPhone, doctorRole.id, branchId, deptId]
      );
      userRow = { id: uInfo.lastInsertRowid, role_id: doctorRole.id };
    } else {
      db.run(
        `UPDATE users SET password_hash = ?, role_id = ?, branch_id = ?, department_id = ?, phone = COALESCE(NULLIF(phone, ''), ?), phone_normalized = COALESCE(phone_normalized, ?), is_active = 1, is_demo = 1, account_status = 'Active' WHERE id = ?`,
        [docPass, doctorRole.id, branchId, deptId, d.phone, normPhone, userRow.id]
      );
    }

    db.run(
      `INSERT OR IGNORE INTO employee_profiles (user_id, employee_code, department_id, branch_id, designation, qualification, shift, joining_date, employment_status, base_salary)
       VALUES (?, ?, ?, ?, 'CONSULTANT DOCTOR', ?, 'Day', '2024-01-15', 'Active', 14500)`,
      [userRow.id, `EMP-${d.code}`, deptId, branchId, d.degrees]
    );

    let docProf = db.get('SELECT id FROM doctor_profiles WHERE user_id = ?', [userRow.id]);
    if (!docProf) {
      const dpInfo = db.run(
        `INSERT INTO doctor_profiles (user_id, doctor_code, specialty_id, department_id, branch_id, qualification, experience_years, consultation_fee, bio, rating, availability_status, is_active, registration_number, working_days, slot_minutes, schedule_configured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 4.9, 'Available', 1, ?, ?, ?, 1)`,
        [userRow.id, `DR-${d.code.split('-')[1]}`, specialtyId, deptId, branchId, d.degrees, d.experience, d.fee, `${d.expertise}. Board-certified ${d.displayDept} specialist.`, d.regNum, d.workingDays, d.slotMinutes]
      );
      docProf = { id: dpInfo.lastInsertRowid };
    } else {
      db.run(
        `UPDATE doctor_profiles SET specialty_id = ?, department_id = ?, branch_id = ?, qualification = ?, experience_years = ?, consultation_fee = ?, registration_number = ?, working_days = ?, slot_minutes = ?, is_active = 1, schedule_configured = 1 WHERE id = ?`,
        [specialtyId, deptId, branchId, d.degrees, d.experience, d.fee, d.regNum, d.workingDays, d.slotMinutes, docProf.id]
      );
    }

    // Ensure schedules exist for Mon-Fri (days 1-5) + Sat if configured
    for (let dow = 1; dow <= 5; dow++) {
      db.run(
        'INSERT OR IGNORE INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_minutes, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [docProf.id, dow, '09:00', '17:00', d.slotMinutes]
      );
    }
    if (d.workingDays.includes('Sat')) {
      db.run(
        'INSERT OR IGNORE INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_minutes, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [docProf.id, 6, '09:00', '14:00', d.slotMinutes]
      );
    }

    // Generate bookable slots for the next 7 days
    for (let offset = 0; offset < 7; offset++) {
      const slotDate = new Date(today.getTime() + offset * 86400000).toISOString().slice(0, 10);
      for (const t of times) {
        db.run(
          'INSERT OR IGNORE INTO appointment_slots (doctor_id, branch_id, slot_date, slot_time, status) VALUES (?, ?, ?, ?, ?)',
          [docProf.id, branchId, slotDate, t, 'Available']
        );
      }
    }

    // Seed isolated, realistic clinical workflow for this doctor's own cohort patient (MRN-1003 .. MRN-1006)
    const cohortPat = db.get('SELECT id, user_id FROM patient_profiles WHERE patient_code = ?', [d.cohortMrn]);
    if (cohortPat) {
      const upcomingRef = `APT-DEPT-${String(idx + 1).padStart(2, '0')}A`;
      const existingUpcoming = db.get('SELECT id FROM appointments WHERE appointment_ref = ?', [upcomingRef]);
      if (!existingUpcoming) {
        const slotTime = times[(idx % 4) + 2]; // 10:00..11:30 range
        const bookSlot = db.get(
          'SELECT id FROM appointment_slots WHERE doctor_id = ? AND slot_date = ? AND slot_time = ?',
          [docProf.id, tomorrowStr, slotTime]
        );
        if (bookSlot) {
          db.run('UPDATE appointment_slots SET status = ? WHERE id = ?', ['Booked', bookSlot.id]);
        }
        db.run(
          `INSERT OR IGNORE INTO appointments (appointment_ref, patient_id, doctor_id, branch_id, department_id, slot_id, appointment_date, appointment_time, visit_type, reason, fee, status, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'In-Person', ?, ?, 'Confirmed', ?)`,
          [upcomingRef, cohortPat.id, docProf.id, branchId, deptId, bookSlot?.id || null, tomorrowStr, slotTime, `${d.displayDept} follow-up visit (Demo)`, d.fee, cohortPat.user_id]
        );
      }

      const pastRef = `APT-DEPT-${String(idx + 1).padStart(2, '0')}P`;
      let pastApt = db.get('SELECT id FROM appointments WHERE appointment_ref = ?', [pastRef]);
      if (!pastApt) {
        db.run(
          `INSERT OR IGNORE INTO appointments (appointment_ref, patient_id, doctor_id, branch_id, department_id, appointment_date, appointment_time, visit_type, reason, fee, status, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'In-Person', ?, ?, 'Completed', ?)`,
          [pastRef, cohortPat.id, docProf.id, branchId, deptId, pastStr, times[idx % 2], `${d.displayDept} initial consultation (Demo)`, d.fee, cohortPat.user_id]
        );
        pastApt = db.get('SELECT id FROM appointments WHERE appointment_ref = ?', [pastRef]);
      }

      if (pastApt) {
        let cons = db.get('SELECT id FROM consultations WHERE appointment_id = ?', [pastApt.id]);
        if (!cons) {
          const cInfo = db.run(
            `INSERT INTO consultations (appointment_id, patient_id, doctor_id, chief_complaint, examination_notes, treatment_plan, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              pastApt.id,
              cohortPat.id,
              docProf.id,
              d.sampleComplaint,
              `${d.displayDept} focused clinical examination completed; vitals stable.`,
              `Continue prescribed ${d.displayDept} care plan and review labs in 2 weeks (Demo).`,
              userRow.id
            ]
          );
          cons = { id: cInfo.lastInsertRowid };
          db.run(
            `INSERT INTO diagnoses (consultation_id, patient_id, icd_code, diagnosis_text, severity, created_by)
             VALUES (?, ?, ?, ?, 'Mild', ?)`,
            [cons.id, cohortPat.id, d.sampleIcd, d.sampleDiagnosis, userRow.id]
          );
        }

        const rxRef = `RX-DEPT-${String(idx + 1).padStart(2, '0')}`;
        if (!db.get('SELECT id FROM prescriptions WHERE prescription_ref = ?', [rxRef])) {
          const rxInfo = db.run(
            `INSERT INTO prescriptions (prescription_ref, consultation_id, patient_id, doctor_id, status, notes, created_by)
             VALUES (?, ?, ?, ?, 'Requested', ?, ?)`,
            [rxRef, cons.id, cohortPat.id, docProf.id, `${d.displayDept} outpatient prescription (Demo)`, userRow.id]
          );
          const medId = medMap[d.sampleRx.name] || null;
          db.run(
            `INSERT INTO prescription_items (prescription_id, medicine_id, medicine_name, dosage, frequency, duration, quantity, instructions)
             VALUES (?, ?, ?, ?, ?, ?, 14, ?)`,
            [rxInfo.lastInsertRowid, medId, d.sampleRx.name, d.sampleRx.dosage, d.sampleRx.freq, d.sampleRx.duration, `Prescribed by ${d.name} (${d.displayDept})`]
          );
        }

        const labRef = `LAB-DEPT-${String(idx + 1).padStart(2, '0')}`;
        if (cbcTest && !db.get('SELECT id FROM lab_orders WHERE order_ref = ?', [labRef])) {
          const loInfo = db.run(
            `INSERT INTO lab_orders (order_ref, patient_id, doctor_id, branch_id, test_id, scheduled_date, scheduled_slot, status, ordered_by)
             VALUES (?, ?, ?, ?, ?, ?, '09:30', 'Released', ?)`,
            [labRef, cohortPat.id, docProf.id, branchId, cbcTest.id, todayStr, userRow.id]
          );
          db.run(
            `INSERT INTO lab_results (order_id, result_value, unit, reference_range, abnormal_flag, notes, is_sample_demo, performed_by, reviewed_by, reviewed_at, released_at)
             VALUES (?, '7.4', ?, ?, 'Normal', ?, 1, ?, ?, datetime('now', '-1 day'), datetime('now', '-1 day'))`,
            [loInfo.lastInsertRowid, cbcTest.unit || '10^9/L', cbcTest.reference_range || '4.5 - 11.0', `Sample ${d.displayDept} panel within reference range.`, labActor?.id || userRow.id, userRow.id]
          );
        }
      }
    }
  }
}
