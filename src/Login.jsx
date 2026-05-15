import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        username,
        password
      });

      const user = response.data.user;

      localStorage.setItem('userId', user.id);
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('fullName', user.full_name);
      localStorage.setItem('username', user.username);

      alert(`✅ Chào mừng ${user.full_name} quay trở lại!`);

      if (user.role === 'admin') {
        navigate('/admin/import-users', { replace: true });
      } else if (user.role === 'qa' || user.role === 'qc') {
        navigate('/working/products', { replace: true });
      } else if (user.role === 'manager') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      if (error.response) {
        alert('❌ ' + error.response.data.message);
      } else {
        alert('❌ Lỗi kết nối server!');
      }
    }
  };

  const design = {
    fontFamily: '"DM Sans", sans-serif',
    primaryColor: '#4318FF',
    leftBgColor: '#FFFFFF',
    mainTextColor: '#1B2559',
    subTextColor: '#A3AED0',
    rightBackground: 'linear-gradient(135deg, #868CFF 0%, #4318FF 100%)'
  };

  return (
    <div style={{ display: 'flex', width: '100vw', minHeight: '100vh', fontFamily: design.fontFamily, backgroundColor: design.leftBgColor }}>
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
        <form
          onSubmit={handleLogin}
          style={{ width: '100%', maxWidth: '400px', textAlign: 'left' }}
        >
          <h1 style={{ color: design.mainTextColor, fontSize: '36px', marginBottom: '40px', fontWeight: '700' }}>
            Sign In
          </h1>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: design.mainTextColor, fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
              Username
            </label>
            <input
              type="text"
              placeholder="mail@simmmple.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #E0E5F2', outline: 'none', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: design.mainTextColor, fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #E0E5F2', outline: 'none', fontSize: '14px', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: design.subTextColor }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: design.mainTextColor }}>
              <input type="checkbox" style={{ accentColor: design.mainTextColor, width: '16px', height: '16px' }} />
              Keep me logged in
            </label>
            <a href="#" style={{ color: design.primaryColor, fontSize: '14px', textDecoration: 'none', fontWeight: '500' }}>
              Forget password?
            </a>
          </div>

          <button
            type="submit"
            style={{ width: '100%', padding: '15px', backgroundColor: design.primaryColor, color: 'white', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px' }}
          >
            Sign In
          </button>
        </form>
      </div>

      <div style={{ flex: 1, background: design.rightBackground, borderBottomLeftRadius: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px', color: 'white' }}>
        <div style={{ width: '150px', height: '150px', backgroundColor: 'white', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ width: '80px', height: '40px', borderTopLeftRadius: '100px', borderTopRightRadius: '100px', border: '15px solid #4318FF', borderBottom: 'none' }}></div>
        </div>
        <h2 style={{ fontSize: '32px', margin: '0 0 10px 0', letterSpacing: '1px' }}>
          Horizon <span style={{ fontWeight: '300' }}>UI</span>
        </h2>
        <p style={{ fontSize: '14px', opacity: 0.8 }}>Product Defect Management</p>
      </div>
    </div>
  );
}

export default Login;