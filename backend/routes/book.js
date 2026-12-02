
import express from 'express'
import db from '../config/database.js'

const router = express.Router()

// 1. Lấy danh sách sách
router.get('/', async (req, res) => {
    try {
        const [books] = await db.query(`
            SELECT books.*, categories.name AS category_name
            FROM books
            LEFT JOIN categories
            ON books.category_id = categories.id
            ORDER BY books.id DESC
        `)

        res.json(books)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// 2. Lấy chi tiết một cuốn sách
router.get('/:id', async (req, res) => {
    try {
        const [books] = await db.query(
            'SELECT * FROM books WHERE id = ?',
            [req.params.id]
        )

        if (books.length === 0) {
            return res.status(404).json({
                message: 'Không tìm thấy sách!'
            })
        }

        res.json(books[0])
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// 3. Thêm sách
router.post('/', async (req, res) => {
    try {
        const {
            title,
            author,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body

        if (
            !title || !author ||
            price === undefined || Number(price) < 0 ||
            !Number.isFinite(Number(price)) ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                message: 'Thông tin sách không hợp lệ!'
            })
        }

        const [result] = await db.query(
            `INSERT INTO books
            (title, author, description, price, stock, image, category_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                author,
                description || '',
                price,
                stock,
                image || '',
                category_id || null
            ]
        )

        res.status(201).json({
            message: 'Thêm sách thành công!',
            bookId: result.insertId
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// 4. Cập nhật sách
router.put('/:id', async (req, res) => {
    try {
        const {
            title,
            author,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body

        if (
            !title || !author ||
            price === undefined || Number(price) < 0 ||
            !Number.isFinite(Number(price)) ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                message: 'Thông tin sách không hợp lệ!'
            })
        }

        const [result] = await db.query(
            `UPDATE books SET
                title = ?,
                author = ?,
                description = ?,
                price = ?,
                stock = ?,
                image = ?,
                category_id = ?
            WHERE id = ?`,
            [
                title,
                author,
                description || '',
                price,
                stock,
                image || '',
                category_id || null,
                req.params.id
            ]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Không tìm thấy sách!'
            })
        }

        res.json({
            message: 'Cập nhật sách thành công!'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// 5. Xóa sách
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM books WHERE id = ?',
            [req.params.id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Không tìm thấy sách!'
            })
        }

        res.json({
            message: 'Xóa sách thành công!'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

export default router
