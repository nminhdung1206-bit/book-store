
import { useEffect, useState } from 'react'

function Admin({ onClose }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:5000/api/admin/orders',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Không thể tải đơn hàng!')
      }

      setOrders(data.orders || [])
      setMessage('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const formatMoney = (amount) => {
    return Number(amount).toLocaleString('vi-VN') + ' đ'
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleString('vi-VN')
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>QUẢN TRỊ VIÊN</h2>

        <button onClick={onClose}>
          Đóng
        </button>
      </div>

      <h3>Quản lý đơn hàng</h3>

      <button onClick={fetchOrders}>
        Tải lại đơn hàng
      </button>

      {loading && <p>Đang tải dữ liệu...</p>}

      {message && (
        <p style={{ color: 'red' }}>
          {message}
        </p>
      )}

      {!loading && !message && (
        <>
          <p>Tổng số đơn hàng: {orders.length}</p>

          {orders.length === 0 ? (
            <p>Chưa có đơn hàng nào.</p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="admin-order"
                style={{
                  border: '1px solid #ccc',
                  padding: '15px',
                  marginBottom: '15px',
                  borderRadius: '8px'
                }}
              >
                <h3>Đơn hàng #{order.id}</h3>

                <p>
                  <strong>Khách hàng:</strong>{' '}
                  {order.full_name}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {order.email}
                </p>

                <p>
                  <strong>Số điện thoại:</strong>{' '}
                  {order.phone}
                </p>

                <p>
                  <strong>Địa chỉ:</strong>{' '}
                  {order.shipping_address}
                </p>

                <p>
                  <strong>Ngày đặt:</strong>{' '}
                  {formatDate(order.created_at)}
                </p>

                <p>
                  <strong>Trạng thái:</strong>{' '}
                  {order.status}
                </p>

                <h4>Sách đã mua:</h4>

                {order.items?.map((item, index) => (
                  <p key={index}>
                    {item.title} - Số lượng: {item.quantity}
                    {' - '}
                    {formatMoney(item.price)}
                  </p>
                ))}

                <h3>
                  Tổng tiền: {formatMoney(order.total_amount)}
                </h3>
              </div>
            ))
          )}
        </>
      )}
    </div>
  )
}

export default Admin
