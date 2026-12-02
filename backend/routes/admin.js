import express from 'express'
import db from '../config/database.js'
import adminAuth from '../middleware/adminAuth.js'

const router = express.Router()

// ADMIN: Xem tất cả đơn hàng
router.get('/orders', adminAuth, async (req, res) => {
  try {
    // Lấy danh sách đơn hàng và thông tin khách hàng
    const [orders] = await db.query(`
      SELECT
        orders.id,
        orders.user_id,
        users.full_name,
        users.email,
        orders.total_amount,
        orders.shipping_address,
        orders.phone,
        orders.status,
        orders.created_at
      FROM orders
      JOIN users ON orders.user_id = users.id
      ORDER BY orders.created_at DESC
    `)

    // Lấy chi tiết sách của từng đơn hàng
    for (const order of orders) {
      const [items] = await db.query(`
        SELECT
          books.id AS book_id,
          books.title,
          books.author,
          order_details.quantity,
          order_details.price
        FROM order_details
        JOIN books ON order_details.book_id = books.id
        WHERE order_details.order_id = ?
      `, [order.id])

      order.items = items
    }

    res.json({
      message: 'Lấy danh sách đơn hàng thành công!',
      orders
    })

  } catch (error) {
    console.error('Lỗi lấy đơn hàng Admin:', error)

    res.status(500).json({
      message: 'Không thể lấy danh sách đơn hàng!',
      error: error.message
    })
  }
})

export default router