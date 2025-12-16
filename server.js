require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(bodyParser.json());
app.use(express.static("public"));
app.use(session({
    secret: process.env.SESSION_SECRET || "supersecretkey",
    resave: false,
    saveUninitialized: true
}));
app.use(rateLimit({ windowMs: 15*60*1000, max: 100 }));

// Połączenie z bazą danych
const db = new sqlite3.Database(path.join(__dirname, "data/shop.db"), (err) => {
    if(err) throw err;
    console.log("Połączono z bazą danych SQLite.");
});

// Tworzenie tabel
db.run(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user TEXT,
    customer_name TEXT,
    customer_email TEXT,
    customer_street TEXT,
    customer_city TEXT,
    customer_postcode TEXT,
    customer_phone TEXT,
    cart TEXT,
    total TEXT,
    createdAt TEXT
)
`);

// Strony HTML
app.get("/views/:page", (req, res) => {
    res.sendFile(path.join(__dirname, "views", req.params.page));
});

// 🔹 Rejestracja
app.post("/api/register", async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) return res.json({ success: false, message: "Wypełnij wszystkie pola" });

    try {
        const hashed = await bcrypt.hash(password, 10);
        db.run(`INSERT INTO users (email, password) VALUES (?, ?)`, [email, hashed], function(err){
            if(err) return res.json({ success: false, message: "Użytkownik już istnieje lub błąd bazy" });
            res.json({ success: true });
        });
    } catch(err) {
        console.error(err);
        res.json({ success: false, message: "Błąd serwera" });
    }
});

// 🔹 Logowanie
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) return res.json({ success: false, message: "Wypełnij wszystkie pola" });

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if(err) return res.json({ success: false, message: "Błąd serwera" });
        if(!user) return res.json({ success: false, message: "Nieprawidłowy login lub hasło" });

        const match = await bcrypt.compare(password, user.password);
        if(!match) return res.json({ success: false, message: "Nieprawidłowy login lub hasło" });

        req.session.user = { id: user.id, email: user.email };
        res.json({ success: true });
    });
});

// 🔹 Wylogowanie
app.post("/api/logout", (req,res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
