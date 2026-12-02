
import jwt from 'jsonwebtoken'
import db from '../config/database.js'

const adminAuth = async (req, res, next) => {
  try {
    // Lấy Token từ Header
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Bạn chưa đăng nhập!'
      })
    }

    const token = authHeader.split(' ')[1]

    // Xác minh Token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    // Kiểm tra tài khoản có tồn tại và có quyền Admin không
    const [users] = await db.query(
      'SELECT id, role FROM users WHERE id = ?',
      [decoded.id]
    )

    if (users.length === 0 || users[0].role !== 'admin') {
      return res.status(403).json({
        message: 'Bạn không có quyền quản trị!'
      })
    }

    req.user = users[0]

    next()

  } catch (error) {
    return res.status(401).json({
      message: 'Token không hợp lệ hoặc đã hết hạn!'
    })
  }
}

export default adminAuth
