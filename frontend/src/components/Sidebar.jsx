import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ClipboardCheck,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();

  const navClass = ({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`;

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-section-label">Campus Hub</div>
      <NavLink to="/dashboard" className={navClass} onClick={onClose}>
        <LayoutDashboard size={18} />
        <span>Dashboard</span>
      </NavLink>
      <NavLink to="/browse" className={navClass} onClick={onClose}>
        <Search size={18} />
        <span>Browse Items</span>
      </NavLink>

      <div className="sidebar-section-label">Report</div>
      <NavLink to="/report-lost" className={navClass} onClick={onClose}>
        <AlertTriangle size={18} />
        <span>Report Lost</span>
      </NavLink>
      <NavLink to="/report-found" className={navClass} onClick={onClose}>
        <CheckCircle2 size={18} />
        <span>Report Found</span>
      </NavLink>

      <div className="sidebar-section-label">My Activity</div>
      <NavLink to="/my-reports" className={navClass} onClick={onClose}>
        <FileText size={18} />
        <span>My Reports</span>
      </NavLink>
      <NavLink to="/my-claims" className={navClass} onClick={onClose}>
        <ClipboardCheck size={18} />
        <span>My Claims</span>
      </NavLink>

      {user?.role === 'admin' && (
        <>
          <div className="sidebar-section-label">Administration</div>
          <NavLink to="/admin" className={navClass} onClick={onClose}>
            <ShieldCheck size={18} />
            <span>Admin Dashboard</span>
          </NavLink>
        </>
      )}
    </aside>
  );
}
