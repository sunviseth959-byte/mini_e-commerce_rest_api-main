const express = require("express");
const router = express.Router();
const pool = require("../config/database.js");
const {authenticate,requireadmin} = require("../middleware/auth.middleware.js");

// get all products filter by id , name , category_id and Display product information with category details
router.get("/products{/:id}", async (req, res) => {
    const productId = req.params.id;
    const name = req.query.name;
    const categoryId = req.query.category_id;

    try {
        // Fetch product by ID
        if (productId !== undefined) {
            const [rows] = await pool.query(
                `SELECT p.id, p.name, p.description, p.price, p.stock, p.image, c.name AS category_name
                 FROM products p
                 JOIN categories c ON p.category_id = c.id
                 WHERE p.id = ?`,
                [productId]
            );
            res.json(rows);
        } else {
            // Fetch products by name 
            if (name !== undefined) {
                const [rows] = await pool.query(
                    `SELECT p.id, p.name, p.description, p.price, p.stock, p.image, c.name AS category_name
                     FROM products p
                     JOIN categories c ON p.category_id = c.id
                     WHERE p.name LIKE ?`,
                    [`%${name}%`]
                );
                res.json(rows);
            }
            // Fetch products by category_id
            else if (categoryId !== undefined) {
                const [rows] = await pool.query(
                    `SELECT p.id, p.name, p.description, p.price, p.stock, p.image, c.name AS category_name
                     FROM products p
                     JOIN categories c ON p.category_id = c.id
                     WHERE p.category_id = ?`,
                    [categoryId]
                );
                res.json(rows);
            }
            // Fetch all products
            else {
                const [rows] = await pool.query(
                    `SELECT p.id, p.name, p.description, p.price, p.stock, p.image, c.name AS category_name
                     FROM products p
                     JOIN categories c ON p.category_id = c.id`
                );
                res.json(rows);
            }
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }

});

router.post("/create_product", authenticate, requireadmin, async (req, res) => {
    let form = req.body;
       
    try {
        const [result] = await pool.query(
            "INSERT INTO products (name, description, price, stock, image, category_id ) VALUES (?, ?, ?, ?, ?, ?)",
            [form.name, form.description, form.price, form.stock, form.image, form.category_id]
        );
        
        res.status(201).json({
            id: result.insertId,
            name: form.name,
            description: form.description,
            price: form.price,
            stock: form.stock,
            image: form.image,
            category_id: form.category_id,  
            created_at: new Date().toISOString().slice(0, 19).replace("T", " ")
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});
router.put("/update_product", authenticate, requireadmin, async (req, res) => {
    let form = req.body;
    

    try {
        const [result] = await pool.query(
            "UPDATE products SET name = ?, description = ?, price = ?, stock = ?,image = ? ,category_id = ? WHERE id = ?",
            [form.name, form.description, form.price, form.stock, form.image, form.category_id, form.id]
        );

        res.status(201).json({
            id: form.id,
            name: form.name,
            description: form.description,
            price: form.price,
            stock: form.stock,   
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});
router.delete("/delete_product", authenticate, requireadmin, async (req, res) => {
    let form = req.body;
    try {
        const [result] = await pool.query(
            "DELETE FROM products WHERE id = ?",
            [form.id]
        );

        res.status(200).json({
            status: "Product deleted successfully ID: " + form.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});



module.exports = router;