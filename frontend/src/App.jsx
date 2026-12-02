
import { useEffect, useState } from 'react'
import './App.css'
import Auth from './Auth'
import Admin from './Admin'

function App() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedBook, setSelectedBook] = useState(null)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [shippingAddress, setShippingAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Lịch sử đơn hàng
  const [showOrders, setShowOrders] = useState(false)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)

  // Thông tin người dùng
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  // Lấy danh sách sách
  const fetchBooks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/books')
      const data = await response.json()

      if (response.ok) {
        setBooks(data)
      }
    } catch (error) {
      console.error('Lỗi tải sách:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  // Lấy lịch sử đơn hàng
  const fetchOrders = async () => {
    if (!user) return

    setLoadingOrders(true)

    try {
      const response = await fetch(
        `http://localhost:5000/api/my-orders/${user.id}`
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Không thể tải lịch sử đơn hàng!')
        return
      }

      setOrders(data)
    } catch (error) {
      console.error('Lỗi lịch sử đơn hàng:', error)
      alert('Không thể kết nối máy chủ!')
    } finally {
      setLoadingOrders(false)
    }
  }

  // Mở lịch sử đơn hàng
  const openOrders = () => {
    if (!user) {
      alert('Vui lòng đăng nhập để xem lịch sử đơn hàng!')
      setShowAuth(true)
      return
    }

    setShowOrders(true)
    fetchOrders()
  }

  // Thêm sách vào giỏ hàng
  const addToCart = (book) => {
    setCart(prevCart => {
      const existingBook = prevCart.find(item => item.id === book.id)

      if (existingBook) {
        return prevCart.map(item =>
          item.id === book.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...prevCart, { ...book, quantity: 1 }]
    })

    setSelectedBook(null)
  }

  // Cập nhật số lượng
  const updateQuantity = (id, amount) => {
    setCart(prevCart =>
      prevCart
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  // Xóa sách khỏi giỏ
  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id))
  }

  // Tìm kiếm sách
  const filteredBooks = books.filter(book =>
    (book.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (book.author || '').toLowerCase().includes(search.toLowerCase()) ||
    (book.category_name || '').toLowerCase().includes(search.toLowerCase())
  )

  // Đăng xuất
  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')

    setUser(null)
    setOrders([])
    setShowOrders(false)
    setShowAdmin(false)

    alert('Bạn đã đăng xuất!')
  }

  // Mở form đặt hàng
  const openCheckout = () => {
    if (!user) {
      alert('Vui lòng đăng nhập trước khi đặt hàng!')
      setShowCart(false)
      setShowAuth(true)
      return
    }

    if (cart.length === 0) {
      alert('Giỏ hàng đang trống!')
      return
    }

    setShowCart(false)
    setShowCheckout(true)
  }

  // Đặt hàng
  const handleCheckout = async (e) => {
    e.preventDefault()

    if (!user || cart.length === 0) {
      alert('Vui lòng đăng nhập và kiểm tra giỏ hàng!')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: user.id,
          shipping_address: shippingAddress,
          phone,
          items: cart.map(item => ({
            book_id: item.id,
            quantity: item.quantity
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Đặt hàng thất bại!')
        return
      }

      alert(
        'Đặt hàng thành công!\n' +
        'Mã đơn hàng: ' + data.order_id +
        '\nTổng tiền: ' +
        Number(data.total_amount).toLocaleString('vi-VN') + ' đ'
      )

      setCart([])
      setShippingAddress('')
      setPhone('')
      setShowCheckout(false)

      await fetchBooks()
    } catch (error) {
      console.error('Lỗi đặt hàng:', error)
      alert('Không thể kết nối máy chủ!')
    } finally {
      setSubmitting(false)
    }
  }

  // Định dạng trạng thái đơn hàng
  const getStatus = (status) => {
    const statuses = {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      shipping: 'Đang giao hàng',
      completed: 'Đã hoàn thành',
      cancelled: 'Đã hủy'
    }

    return statuses[status] || status
  }

  return (
    <div className="container">

      {/* TRANG QUẢN TRỊ ADMIN */}
      {showAdmin && user?.role === 'admin' ? (
        <Admin onClose={() => setShowAdmin(false)} />
      ) : (
        <>

          {/* HEADER */}
          <header className="header">
            <h1>QUANG TUẤN STORE</h1>
            <p>Không gian dành cho người yêu sách</p>

            <button
              className="cart-button"
              onClick={() => setShowCart(true)}
            >
              🛒 Giỏ hàng (
              {cart.reduce((total, item) => total + item.quantity, 0)}
              )
            </button>

            {user ? (
              <>
                <span>👤 Xin chào, {user.full_name}</span>

                <button className="cart-button" onClick={openOrders}>
                  📋 Lịch sử đơn hàng
                </button>

                {user.role === 'admin' && (
                  <button
                    className="cart-button"
                    onClick={() => setShowAdmin(true)}
                  >
                    ⚙️ Quản trị viên
                  </button>
                )}

                <button className="cart-button" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <button
                className="cart-button"
                onClick={() => setShowAuth(true)}
              >
                👤 Đăng nhập / Đăng ký
              </button>
            )}
          </header>

          {/* DANH SÁCH SÁCH */}
          <h2>Danh sách sách</h2>

          <input
            type="text"
            className="search-input"
            placeholder="Nhập tên sách, tác giả hoặc thể loại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Đang tải sách...</p>
          ) : (
            <div className="book-list">
              {filteredBooks.map(book => (
                <div className="book-card" key={book.id}>
                  <div className="book-image">
                    <img
                      src={`/images/book${book.id}.jpg`}
                      alt={book.title}
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/200x250?text=Book'
                      }}
                    />
                  </div>

                  <h3>{book.title}</h3>
                  <p>Tác giả: {book.author}</p>
                  <p>Thể loại: {book.category_name}</p>

                  <p className="price">
                    {Number(book.price).toLocaleString('vi-VN')} đ
                  </p>

                  <button onClick={() => setSelectedBook(book)}>
                    Xem chi tiết
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* CHI TIẾT SÁCH */}
          {selectedBook && (
            <div className="modal-overlay">
              <div className="modal-content">
                <button
                  className="close-btn"
                  onClick={() => setSelectedBook(null)}
                >
                  ×
                </button>

                <h2>{selectedBook.title}</h2>

                <img
                  src={`/images/book${selectedBook.id}.jpg`}
                  alt={selectedBook.title}
                />

                <p><b>Tác giả:</b> {selectedBook.author}</p>
                <p><b>Thể loại:</b> {selectedBook.category_name}</p>
                <p><b>Mô tả:</b> {selectedBook.description}</p>
                <p><b>Số lượng tồn kho:</b> {selectedBook.stock}</p>

                <h3 className="price">
                  {Number(selectedBook.price).toLocaleString('vi-VN')} đ
                </h3>

                <button
                  onClick={() => addToCart(selectedBook)}
                  disabled={Number(selectedBook.stock) <= 0}
                >
                  🛒 Thêm vào giỏ hàng
                </button>

                <button onClick={() => setSelectedBook(null)}>
                  Đóng
                </button>
              </div>
            </div>
          )}

          {/* GIỎ HÀNG */}
          {showCart && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h2>🛒 Giỏ hàng của bạn</h2>

                <button
                  className="close-btn"
                  onClick={() => setShowCart(false)}
                >
                  ×
                </button>

                {cart.length === 0 ? (
                  <p>Giỏ hàng đang trống!</p>
                ) : (
                  <>
                    {cart.map(item => (
                      <div key={item.id}>
                        <h3>{item.title}</h3>
                        <p>Tác giả: {item.author}</p>

                        <p>
                          Số lượng:
                          <button onClick={() => updateQuantity(item.id, -1)}>
                            -
                          </button>

                          <span style={{ margin: '0 12px' }}>
                            {item.quantity}
                          </span>

                          <button onClick={() => updateQuantity(item.id, 1)}>
                            +
                          </button>
                        </p>

                        <button onClick={() => removeFromCart(item.id)}>
                          Xóa sách
                        </button>

                        <p>
                          Giá: {Number(item.price).toLocaleString('vi-VN')} đ
                        </p>

                        <p>
                          Thành tiền: {
                            (Number(item.price) * item.quantity)
                              .toLocaleString('vi-VN')
                          } đ
                        </p>

                        <hr />
                      </div>
                    ))}

                    <h3>
                      Tổng tiền: {
                        cart.reduce(
                          (total, item) =>
                            total + Number(item.price) * item.quantity,
                          0
                        ).toLocaleString('vi-VN')
                      } đ
                    </h3>

                    <button onClick={openCheckout}>
                      📦 Tiến hành đặt hàng
                    </button>
                  </>
                )}

                <button onClick={() => setShowCart(false)}>
                  Tiếp tục mua sách
                </button>
              </div>
            </div>
          )}

          {/* FORM ĐẶT HÀNG */}
          {showCheckout && (
            <div className="modal-overlay">
              <div className="modal-content">
                <button
                  className="close-btn"
                  onClick={() => setShowCheckout(false)}
                >
                  ×
                </button>

                <h2>📦 Thông tin đặt hàng</h2>
                <p>Người đặt hàng: <b>{user?.full_name}</b></p>

                <form onSubmit={handleCheckout}>
                  <label>Số điện thoại nhận hàng</label>

                  <input
                    type="tel"
                    placeholder="Nhập số điện thoại"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />

                  <label>Địa chỉ nhận hàng</label>

                  <textarea
                    placeholder="Nhập địa chỉ nhận hàng"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                    rows="4"
                  />

                  <h3>Danh sách sản phẩm</h3>

                  {cart.map(item => (
                    <p key={item.id}>
                      {item.title} × {item.quantity}
                    </p>
                  ))}

                  <h3>
                    Tổng tiền: {
                      cart.reduce(
                        (total, item) =>
                          total + Number(item.price) * item.quantity,
                        0
                      ).toLocaleString('vi-VN')
                    } đ
                  </h3>

                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                  </button>
                </form>

                <button
                  onClick={() => setShowCheckout(false)}
                  disabled={submitting}
                >
                  Quay lại
                </button>
              </div>
            </div>
          )}

          {/* LỊCH SỬ ĐƠN HÀNG */}
          {showOrders && (
            <div className="modal-overlay">
              <div className="modal-content orders-modal">
                <button
                  className="close-btn"
                  onClick={() => setShowOrders(false)}
                >
                  ×
                </button>

                <h2>📋 Lịch sử đơn hàng</h2>

                {loadingOrders ? (
                  <p>Đang tải lịch sử đơn hàng...</p>
                ) : orders.length === 0 ? (
                  <p>Bạn chưa có đơn hàng nào.</p>
                ) : (
                  orders.map(order => (
                    <div className="order-card" key={order.id}>
                      <h3>Đơn hàng #{order.id}</h3>

                      <p>
                        Ngày đặt: {
                          new Date(order.created_at).toLocaleString('vi-VN')
                        }
                      </p>

                      <p>Địa chỉ: {order.shipping_address}</p>
                      <p>Số điện thoại: {order.phone}</p>

                      <p>
                        Trạng thái: <b>{getStatus(order.status)}</b>
                      </p>

                      <h4>Danh sách sách:</h4>

                      {order.items.map(item => (
                        <div key={item.book_id}>
                          <p>
                            {item.title} – {item.author}
                          </p>

                          <p>Số lượng: {item.quantity}</p>

                          <p>
                            Giá: {
                              Number(item.price).toLocaleString('vi-VN')
                            } đ
                          </p>
                        </div>
                      ))}

                      <h3 className="price">
                        Tổng tiền: {
                          Number(order.total_amount).toLocaleString('vi-VN')
                        } đ
                      </h3>

                      <hr />
                    </div>
                  ))
                )}

                <button onClick={fetchOrders} disabled={loadingOrders}>
                  🔄 Tải lại
                </button>

                <button onClick={() => setShowOrders(false)}>
                  Đóng
                </button>
              </div>
            </div>
          )}

          {/* ĐĂNG NHẬP / ĐĂNG KÝ */}
          {showAuth && (
            <div className="modal-overlay">
              <div className="modal-content">
                <button
                  className="close-btn"
                  onClick={() => setShowAuth(false)}
                >
                  ×
                </button>

                <Auth />
              </div>
            </div>
          )}

        </>
      )}

    </div>
  )
}

export default App
