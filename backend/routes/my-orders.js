
import express from 'express'
import db from '../config/database.js'

const router = express.Router()

// Lấy lịch sử đơn hàng và chi tiết sách
router.get('/:user_id', async (req, res) => {
  try {
    const user_id = Number(req.params.user_id)

    if (!Number.isInteger(user_id) || user_id <= 0) {
      return res.status(400).json({
        message: 'Mã khách hàng không hợp lệ!'
      })
    }

    // Lấy danh sách đơn hàng
    const [orders] = await db.query(
      `SELECT
        id,
        total_amount,
        shipping_address,
        phone,
        status,
        created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [user_id]
    )

    // Lấy danh sách sách của từng đơn hàng
    for (const order of orders) {
      const [items] = await db.query(
        `SELECT
          books.id AS book_id,
          books.title,
          books.author,
          order_details.quantity,
          order_details.price
         FROM order_details
         JOIN books ON order_details.book_id = books.id
         WHERE order_details.order_id = ?`,
        [order.id]
      )

      order.items = items
    }

    res.json(orders)

  } catch (error) {
    console.error('Lỗi lấy lịch sử đơn hàng:', error)

    res.status(500).json({
      message: 'Không thể lấy lịch sử đơn hàng!'
    })
  }
})

export default router
