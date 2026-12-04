const express = require("express");
const router = express.Router();
const pool = require("../config/database.js");
const {authenticate,requireadmin} = require("../middleware/auth.middleware.js");

// Create category
router.post("/create_category", authenticate, requireadmin, async (req, res) => {
    const { id, name, description, created_at } = req.body;
    try {
        const [result] = await pool.query(
            `INSERT INTO categories ( name, description, created_at) VALUES ( ?, ?, ?)`,
            [ name, description, new Date().toISOString().slice(0, 19).replace("T", " ")]
        );
        res.status(201).json({
            id: result.insertId,
            name: name,
            description: description,
            created_at: new Date().toISOString().slice(0, 19).replace("T", " ")
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

// get all categories
router.get("/categories{/:id}", async (req, res) => {
    const categoryId = req.params.id;

    if (categoryId === undefined) {
        try {
            const [rows] = await pool.query("SELECT * FROM categories");
            res.json(rows);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Database error"
            });
        }
    } else {
        try {
            const [rows] = await pool.query("SELECT * FROM categories WHERE id = ?", [categoryId]);
            res.json(rows);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Database error"
            });
        }
    }
});
// update category
router.put("/categories/:id", authenticate, requireadmin, async (req, res) => {
    const categoryId = req.params.id;
    const { name, description, created_at } = req.body;
    try {
        const [result] = await pool.query(
            `UPDATE categories SET name = ?, description = ?, created_at = ? WHERE id = ?`,
            [name, description, new Date().toISOString().slice(0, 19).replace("T", " "), categoryId]
        );
        res.status(201).json({
            message: "Category updated successfully",
            id: categoryId,
            name: name,
            description: description,
            created_at: created_at
        });
    } catch (error) {
        console.error
        (error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

// delete category and cannot delete if there are products associated with it
router.delete("/categories/:id", authenticate, requireadmin, async (req, res) => {
    const categoryId = req.params.id;
    try {
        const [products] = await pool.query("SELECT * FROM products WHERE category_id = ?", [categoryId]);
        if (products.length > 0) {
            return res.status(400).json({
                message: "Cannot delete category with associated products"
            });
        }
        const [result] = await pool.query("DELETE FROM categories WHERE id = ?", [categoryId]);
        res.status(200).json({
            message: "Category deleted successfully",
            id: categoryId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});
module.exports = router;
