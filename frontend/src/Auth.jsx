
import { useState } from 'react'

function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('Đang xử lý...')

    try {
      const url = isLogin
        ? 'http://localhost:5000/api/auth/login'
        : 'http://localhost:5000/api/auth/register'

      const body = isLogin
        ? { email, password }
        : { full_name: fullName, email, password }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()
      setMessage(data.message)

    if (response.ok && isLogin) {
  // Lưu thông tin người dùng
  localStorage.setItem('user', JSON.stringify(data.user))

  // Lưu JWT Token
  localStorage.setItem('token', data.token)

  if (data.user.role === 'admin') {
    alert('Xin chào Admin: ' + data.user.full_name)
  } else {
    alert('Xin chào ' + data.user.full_name)
  }

  window.location.reload()
}
    } catch (error) {
      setMessage('Không thể kết nối máy chủ!')
    }
  }

  return (
    <div className="auth-container">
      <h2>{isLogin ? 'Đăng nhập' : 'Đăng ký tài khoản'}</h2>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <input
            type="text"
            placeholder="Họ và tên"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          {isLogin ? 'Đăng nhập' : 'Đăng ký'}
        </button>
      </form>

      <p className="auth-message">{message}</p>

      <p>
        {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setIsLogin(!isLogin)
            setMessage('')
          }}
        >
          {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
        </button>
      </p>
    </div>
  )
}

export default Auth
