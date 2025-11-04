import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Cuộn lên đầu trang khi route thay đổi
    window.scrollTo(0, 0);
  }, [pathname]);

  return null; // Component này không render gì cả
};

export default ScrollToTop;
