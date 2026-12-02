import jwt from 'jsonwebtoken'
import express from 'express'
import bcrypt from 'bcryptjs'
import db from '../config/database.js'

const router = express.Router()


router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password } = req.body

   
    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập đầy đủ thông tin!'
      })
    }

    
    const [users] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (users.length > 0) {
      return res.status(400).json({
        message: 'Email đã được sử dụng!'
      })
    }

   
    const password_hash = await bcrypt.hash(password, 10)

   
    await db.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [full_name, email, password_hash]
    )

    res.status(201).json({
      message: 'Đăng ký tài khoản thành công!'
    })

  } catch (error) {
    res.status(500).json({
      message: 'Lỗi đăng ký tài khoản',
      error: error.message
    })
  }
})


router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

   
    if (!email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập email và mật khẩu!'
      })
    }

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    )

    if (users.length === 0) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không chính xác!'
      })
    }

    const user = users[0]

  
    const isMatch = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không chính xác!'
      })
    }

  const token = jwt.sign(
  {
    id: user.id,
    role: user.role
  },
  process.env.JWT_SECRET,
  {
    expiresIn: '1d'
  }
)

res.json({
  message: 'Đăng nhập thành công!',
  token,
  user: {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role
  }
})

  } catch (error) {
    res.status(500).json({
      message: 'Lỗi đăng nhập',
      error: error.message
    })
  }
})

export default router
