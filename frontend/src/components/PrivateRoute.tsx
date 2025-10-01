
import { Navigate } from 'react-router-dom'; // <--- แทนที่ด้วยการ import Navigate
import type { ReactNode } from "react";
import { useAuth } from '../context/AuthContext.jsx'; // ตรวจสอบนามสกุล .jsx


interface PrivateRouteProps {
  children: ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => { 
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>; // หรือแสดง Spinner
    }

    // หากไม่ authenticated, redirect ไปยังหน้า login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />; // <-- ใช้ Navigate แทน Redirect
    }

    // หาก authenticated, render children element (หน้าที่ถูกป้องกัน)
    return children;
};

export default PrivateRoute;