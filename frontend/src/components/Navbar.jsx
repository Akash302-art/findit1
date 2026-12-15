import { Link, useNavigate } from 'react-router-dom';
import { SearchCheck, Menu, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onToggleSidebar, showMenuButton = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {showMenuButton && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        )}
        <Link to="/" className="brand-link">
          <SearchCheck size={24} />
          <span>FindIt</span>
        </Link>
      </div>

      <nav className="navbar-links">
        <Link to="/browse" className="nav-link hide-sm">
          Browse
        </Link>
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link hide-sm">
              Dashboard
            </Link>
            <div className="user-pill">
              <User size={15} />
              <span>{user.name}</span>
              {user.role === 'admin' && <span className="role-chip">Admin</span>}
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              <span className="hide-sm">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
