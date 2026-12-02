
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import db from './config/database.js'

import bookRoutes from './routes/book.js'
import authRoutes from './routes/auth.js'
import orderRoutes from './routes/order.js'
import myOrdersRoutes from './routes/my-orders.js'
import adminRoutes from './routes/admin.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// API sách
app.use('/api/books', bookRoutes)

// API đăng nhập và đăng ký
app.use('/api/auth', authRoutes)

// API đặt hàng
app.use('/api/orders', orderRoutes)

// API lịch sử đơn hàng
app.use('/api/my-orders', myOrdersRoutes)

// API quản trị Admin
app.use('/api/admin', adminRoutes)

console.log('ADMIN ROUTES ĐÃ ĐƯỢC ĐĂNG KÝ!')

// Trang chủ kiểm tra API
app.get('/', (req, res) => {
    res.json({
        message: 'BOOK STORE API đang hoạt động!'
    })
})

// Kiểm tra kết nối MySQL
app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT NOW() AS ngay_hien_tai'
        )

        res.json({
            message: 'Kết nối MySQL thành công!',
            data: rows
        })
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi kết nối MySQL',
            error: error.message
        })
    }
})

// Xử lý đường dẫn không tồn tại
app.use((req, res) => {
    res.status(404).json({
        message: 'Không tìm thấy API!',
        path: req.originalUrl
    })
})

// Khởi động Server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`)
})
