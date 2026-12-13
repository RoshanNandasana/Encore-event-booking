import { Heart, Home, LayoutDashboard, Ticket } from 'lucide-react';

export const navItems = (isAdmin) => [
  { to: '/', label: 'Discover', icon: Home },
  { to: '/saved', label: 'Saved', icon: Heart },
  { to: '/bookings', label: 'My bookings', icon: Ticket },
  ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: LayoutDashboard }] : [])
];
