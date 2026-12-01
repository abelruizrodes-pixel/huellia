DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE pet_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT 'perro',
  breed TEXT,
  birth_date TEXT,
  sex TEXT,
  weight_kg REAL,
  photo_blob_key TEXT,
  owner_name TEXT,
  contact_phone TEXT,
  lost_message TEXT,
  about TEXT,
  vet_name TEXT,
  vet_phone TEXT,
  allergies TEXT,
  conditions TEXT,
  food_name TEXT,
  food_amount TEXT,
  feedings_per_day INTEGER,
  feeding_notes TEXT,
  tracker_network TEXT NOT NULL DEFAULT 'none',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE walks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  distance_m REAL NOT NULL DEFAULT 0,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'gps',
  note TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE health_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'otro',
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  next_date TEXT,
  note TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE feeding_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fed_at INTEGER NOT NULL,
  food TEXT,
  amount TEXT,
  note TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE vitality_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  logged_at INTEGER NOT NULL,
  energy INTEGER NOT NULL,
  appetite INTEGER NOT NULL,
  mood TEXT,
  weight_kg REAL,
  note TEXT,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  blob_key TEXT NOT NULL,
  caption TEXT,
  created_at INTEGER NOT NULL
);
