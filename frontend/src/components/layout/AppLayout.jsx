import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';
import Navbar from './Navbar.jsx';

export default function AppLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <Navbar />
      <motion.main
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="mx-auto max-w-7xl px-4 pb-28 pt-6 md:pb-12"
      >
        <Outlet />
      </motion.main>
      <BottomNav />
    </>
  );
}
