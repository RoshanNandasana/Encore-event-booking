import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { navItems } from './navItems.js';
import './Navbar.css';

export default function BottomNav() {
  const { isAdmin } = useAuth();
  return (
    <nav className="bottom-nav" aria-label="Main">
      {navItems(isAdmin).map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} aria-label={label}>
          <Icon size={21} />
        </NavLink>
      ))}
    </nav>
  );
}
