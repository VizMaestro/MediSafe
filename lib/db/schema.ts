export const DB_NAME = 'medisafe.db';

export const CREATE_TABLES_SQL: string[] = [
  `CREATE TABLE IF NOT EXISTS families (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    dob TEXT,
    avatar_color TEXT,
    created_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    family_member_id TEXT REFERENCES families(id),
    doctor_name TEXT,
    date TEXT,
    notes TEXT,
    photo_uri TEXT,
    created_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS medicines (
    id TEXT PRIMARY KEY,
    prescription_id TEXT REFERENCES prescriptions(id),
    family_member_id TEXT REFERENCES families(id),
    name TEXT NOT NULL,
    barcode TEXT,
    photo_uri TEXT,
    form TEXT CHECK(form IN ('tablet','syrup','capsule','ointment','drops','injection','other')),
    dosage_unit TEXT CHECK(dosage_unit IN ('tablet','ml','mg','drop','application')),
    total_quantity REAL,
    remaining_quantity REAL,
    default_dose_quantity REAL,
    expiry_date TEXT,
    purpose TEXT,
    notes TEXT,
    created_at INTEGER,
    updated_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS dose_logs (
    id TEXT PRIMARY KEY,
    medicine_id TEXT REFERENCES medicines(id),
    family_member_id TEXT REFERENCES families(id),
    quantity_taken REAL,
    taken_at INTEGER,
    notes TEXT
  )`,
];

export const createIndexes: string[] = [
  'CREATE INDEX IF NOT EXISTS idx_medicines_family ON medicines(family_member_id)',
  'CREATE INDEX IF NOT EXISTS idx_medicines_prescription ON medicines(prescription_id)',
  'CREATE INDEX IF NOT EXISTS idx_prescriptions_family ON prescriptions(family_member_id)',
  'CREATE INDEX IF NOT EXISTS idx_dose_logs_medicine ON dose_logs(medicine_id)',
  'CREATE INDEX IF NOT EXISTS idx_dose_logs_family ON dose_logs(family_member_id)',
];
