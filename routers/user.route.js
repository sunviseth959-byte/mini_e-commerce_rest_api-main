const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../config/database.js");
const { authenticate, requireadmin } = require("../middleware/auth.middleware.js");

const router = express.Router();
router.get("/users{/:id}", authenticate, requireadmin, async (req, res) => {
    const userId = req.params.id;
    const name = req.query.name;

    try {
        // Fetch user by ID
        if (userId !== undefined) {
            const [rows] = await pool.query(
                "SELECT id, name, email, role FROM users WHERE id = ?",
                [userId]
            );

            return res.json(rows);
        }

        // Fetch user by username
        else if (name !== undefined) {
            const [rows] = await pool.query(
                "SELECT id, name, email, role FROM users WHERE name = ?",
                [name]
            );

            return res.json(rows);
        }

        // Fetch all users
        else {
            const [rows] = await pool.query(
                "SELECT id, name, email, role FROM users"
            );

            return res.json(rows);
        }

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching users",
            error: error.message
        });
    }
});



router.put("/users/:id", authenticate, requireadmin, async (req, res) => {
    const userId = req.params.id;
    const { name, email, password, role } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            `UPDATE users 
             SET name = ?, email = ?, password = ?, role = ? 
             WHERE id = ?`,
            [name, email, hashedPassword, role, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            id: userId,
            name,
            email,
            role
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating user",
            error: error.message
        });
    }
});



router.delete("/users/:id", authenticate, requireadmin, async (req, res) => {
    const userId = req.params.id;
    try {
        const [result] = await pool.query("DELETE FROM users WHERE id = ?", [userId]);
        res.status(200).json({ message: "User deleted successfully", id: userId });
    } catch (error) {
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
});

module.exports = router;