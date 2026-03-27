import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { isLoggedIn, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        Boker
      </Link>
      <div className="nav-links">
        <Link to="/">首页</Link>
        {isLoggedIn ? (
          <>
            <Link to="/write">写文章</Link>
            <Link to="/profile">{user?.username ?? '个人中心'}</Link>
            <button onClick={handleLogout} className="btn-logout">
              退出
            </button>
          </>
        ) : (
          <>
            <Link to="/login">登录</Link>
            <Link to="/register">注册</Link>
          </>
        )}
      </div>
    </nav>
  );
}
