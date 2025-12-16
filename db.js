const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "data/shop.db");
const db = new sqlite3.Database(dbPath);

// Tworzenie tabeli zamówień jeśli nie istnieje
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user TEXT,
    name TEXT,
    email TEXT,
    street TEXT,
    city TEXT,
    postcode TEXT,
    phone TEXT,
    total TEXT,
    cart TEXT,
    createdAt TEXT
  )`);
});

module.exports = db;
