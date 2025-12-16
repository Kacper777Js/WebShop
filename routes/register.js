const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

module.exports = (db, encrypt) => {

router.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password || password.length < 8) {
            return res.status(400).json({ success: false, message: "Niepoprawne dane" });
        }

        const hash = await bcrypt.hash(password, 12);

        const stmt = db.prepare(`
            INSERT INTO users (email, password, createdAt)
            VALUES (?, ?, ?)
        `);

        stmt.run(
            encrypt(email),
            hash,
            new Date().toISOString(),
            err => {
                if (err) {
                    return res.status(400).json({ success: false, message: "Email już istnieje" });
                }
                res.json({ success: true });
            }
        );

    } catch (e) {
        res.status(500).json({ success: false });
    }
});

return router;
};
