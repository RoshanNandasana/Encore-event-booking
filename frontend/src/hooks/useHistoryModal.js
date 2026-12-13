import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export function useHistoryModal(name) {
  const location = useLocation();
  const navigate = useNavigate();
  const closing = useRef(false);
  const isOpen = location.state?.modal === name;
  const openRef = useRef(isOpen);
  openRef.current = isOpen;

  useEffect(() => {
    closing.current = false;
  }, [location.key]);

  const open = (target) =>
    navigate(location.pathname + location.search, { state: { modal: name, target }, preventScrollReset: true });

  const close = useCallback(() => {
    if (closing.current || !openRef.current) return;
    closing.current = true;
    navigate(-1);
  }, [navigate]);

  return { isOpen, target: isOpen ? location.state.target : null, open, close };
}
