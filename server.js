const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = 3000;

// Baza danych
const db = new Database(path.join(__dirname, "data/shop.db"));

// Tworzenie tabeli orders jeśli nie istnieje
db.prepare(`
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
`).run();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));
app.use(session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: true
}));

// Strony HTML
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "views/shop1.html")));
app.get("/views/:page", (req, res) => {
    const filePath = path.join(__dirname, "views", req.params.page);
    res.sendFile(filePath);
});

// ENDPOINT dodania zamówienia
app.post("/api/order", async (req, res) => {
    try {
        const order = req.body;
        if(!order.cart || order.cart.length === 0) {
            return res.status(400).json({ success: false, message: "Koszyk pusty" });
        }

        const stmt = db.prepare(`
            INSERT INTO orders 
            (user, customer_name, customer_email, customer_street, customer_city, customer_postcode, customer_phone, cart, total, createdAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const info = stmt.run(
            req.session.user?.email || "guest",
            order.customer.name,
            order.customer.email,
            order.customer.street,
            order.customer.city,
            order.customer.postcode,
            order.customer.phone,
            JSON.stringify(order.cart),
            order.total,
            new Date().toISOString()
        );

        const orderId = info.lastInsertRowid;

        // Wysyłka maila
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "opalclownfan@gmail.com",
                pass: "bsgh mpcr iolb tfjw"
            }
        });

        const mailOptions = {
            from: "opalclownfan@gmail.com",
            to: order.customer.email,
            subject: `Potwierdzenie zamówienia #${orderId}`,
            html: `
                <h2>Dziękujemy za zamówienie!</h2>
                <p>Twoje zamówienie zostało przyjęte. ID: ${orderId}</p>
                <p><strong>Dane do wysyłki:</strong><br>
                ${order.customer.name}<br>
                ${order.customer.street}<br>
                ${order.customer.city}, ${order.customer.postcode}<br>
                Telefon: ${order.customer.phone}</p>
                <p><strong>Produkty:</strong></p>
                <ul>
                    ${order.cart.map(i => `<li>${i.name} x ${i.quantity} = ${i.price*i.quantity} PLN</li>`).join("")}
                </ul>
                <p>Łączna kwota: ${order.total} PLN</p>
            `
        };

        transporter.sendMail(mailOptions, (err, info) => {
            if(err) console.error("Błąd wysyłki maila:", err);
            else console.log("Mail wysłany:", info.response);
        });

        res.json({ success: true, orderId });

    } catch(err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Błąd serwera" });
    }
});

// Endpoint pobrania zamówienia po ID
app.get("/api/order/:id", (req, res) => {
    const id = req.params.id;
    const stmt = db.prepare("SELECT * FROM orders WHERE id = ?");
    const order = stmt.get(id);
    if(!order) return res.json({ success: false });
    order.cart = JSON.parse(order.cart);
    res.json({ success: true, order });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
