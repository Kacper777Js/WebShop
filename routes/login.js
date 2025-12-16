const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

module.exports = (db, decrypt) => {

router.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.get(`SELECT * FROM users`, async (err, rows) => {
        if (err || !rows) {
            return res.status(401).json({ success: false });
        }

        db.all(`SELECT * FROM users`, async (err, users) => {
            for (let user of users) {
                if (decrypt(user.email) === email) {
                    const ok = await bcrypt.compare(password, user.password);
                    if (!ok) break;

                    req.session.user = {
                        id: user.id,
                        email
                    };

                    return res.json({ success: true });
                }
            }

            res.status(401).json({ success: false });
        });
    });
});

return router;
};
