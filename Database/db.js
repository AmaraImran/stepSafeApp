import * as SQLite from 'expo-sqlite';

let db;

export const initDB = async () => {
  try {
    db = await SQLite.openDatabaseAsync('userdb.db');
    console.log('✅ Database opened successfully');

    await db.execAsync(`
      PRAGMA journal_mode = WAL;
    
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      );
    
      CREATE TABLE IF NOT EXISTS sos_contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL
      );
    `);
    

    console.log('✅ Users table created (if not exists)');
  } catch (error) {
    console.error('❌ Error initializing DB:', error);
  }
};

export const getDB = () => db;
