
import express from 'express'
import db from '../config/database.js'

const router = express.Router()

// API tạo đơn hàng
router.post('/', async (req, res) => {
  const { user_id, shipping_address, phone, items } = req.body

  // Kiểm tra dữ liệu
  if (
    !Number.isInteger(Number(user_id)) ||
    Number(user_id) <= 0 ||
    !shipping_address?.trim() ||
    !phone?.trim() ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      message: 'Vui lòng nhập đầy đủ thông tin đặt hàng!'
    })
  }

  // Kiểm tra từng sản phẩm
  for (const item of items) {
    if (
      !Number.isInteger(Number(item.book_id)) ||
      Number(item.book_id) <= 0 ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) <= 0
    ) {
      return res.status(400).json({
        message: 'Thông tin sản phẩm không hợp lệ!'
      })
    }
  }

  // Không cho phép gửi trùng một mã sách
  const bookIds = items.map(item => Number(item.book_id))

  if (new Set(bookIds).size !== bookIds.length) {
    return res.status(400).json({
      message: 'Danh sách sản phẩm bị trùng!'
    })
  }

  let connection

  try {
    connection = await db.getConnection()
    await connection.beginTransaction()

    // Kiểm tra tài khoản
    const [users] = await connection.query(
      'SELECT id FROM users WHERE id = ?',
      [user_id]
    )

    if (users.length === 0) {
      throw new Error('Tài khoản không tồn tại!')
    }

    let totalCents = 0
    const orderBooks = []

    // Lấy giá và kiểm tra tồn kho từ database
    for (const item of items) {
      const [books] = await connection.query(
        'SELECT id, title, price, stock FROM books WHERE id = ? FOR UPDATE',
        [item.book_id]
      )

      if (books.length === 0) {
        throw new Error('Một sản phẩm không còn tồn tại!')
      }

      const book = books[0]
      const quantity = Number(item.quantity)
      const stock = Number(book.stock ?? 0)

      if (stock < quantity) {
        throw new Error(
          `Sách "${book.title}" không đủ số lượng trong kho!`
        )
      }

      const priceCents = Math.round(Number(book.price) * 100)

      totalCents += priceCents * quantity

      orderBooks.push({
        book_id: book.id,
        quantity,
        price: book.price
      })
    }

    // Tính tổng tiền
    const totalAmount = (totalCents / 100).toFixed(2)

    // Tạo đơn hàng
    const [orderResult] = await connection.query(
      `INSERT INTO orders
       (user_id, total_amount, shipping_address, phone, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [
        user_id,
        totalAmount,
        shipping_address.trim(),
        phone.trim()
      ]
    )

    const orderId = orderResult.insertId

    // Lưu chi tiết và trừ số lượng sách
    for (const item of orderBooks) {
      await connection.query(
        `INSERT INTO order_details
         (order_id, book_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [
          orderId,
          item.book_id,
          item.quantity,
          item.price
        ]
      )

      const [updateResult] = await connection.query(
        'UPDATE books SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [
          item.quantity,
          item.book_id,
          item.quantity
        ]
      )

      if (updateResult.affectedRows !== 1) {
        throw new Error('Không thể cập nhật số lượng tồn kho!')
      }
    }

    // Xóa giỏ hàng trong database nếu có
    await connection.query(
      'DELETE FROM cart_items WHERE user_id = ?',
      [user_id]
    )

    // Hoàn tất đơn hàng
    await connection.commit()

    res.status(201).json({
      message: 'Đặt hàng thành công!',
      order_id: orderId,
      total_amount: totalAmount
    })

  } catch (error) {
    if (connection) {
      await connection.rollback()
    }

    console.error('Lỗi đặt hàng:', error)

    res.status(500).json({
      message: error.message || 'Lỗi khi tạo đơn hàng!'
    })

  } finally {
    if (connection) {
      connection.release()
    }
  }
})

export default router
