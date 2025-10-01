import { useEffect } from 'react';
// import { useHistory } from 'react-router-dom'; // ลบบรรทัดนี้
import { useNavigate } from 'react-router-dom'; // << เพิ่มบรรทัดนี้
import { useAuth } from '../context/AuthContext';
import { getLoginUrl } from '../api/auth';

function LoginPage() {
    const { isAuthenticated, loading } = useAuth();

    const navigate = useNavigate(); // << เพิ่มบรรทัดนี้

    const handleLogin = async () => {
        try {
            const ssoLoginUrl = await getLoginUrl();
            window.location.href = ssoLoginUrl;
          console.log(ssoLoginUrl);
        } catch (error) {
            console.error('Error getting SSO login URL:', error);
            alert('Failed to initiate SSO login.');
        }
    };

    useEffect(() => {
        if (!loading && isAuthenticated) {

            navigate('/home');
        }
    }, [isAuthenticated, loading, navigate]); 

    if (loading) {
        return <div>กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</div>;
    }

    return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
            <h1>กรุณาเข้าสู่ระบบด้วย KKU SSO</h1>
            <button onClick={handleLogin} style={{ padding: '10px 20px', fontSize: '18px', cursor: 'pointer' }}>
                เข้าสู่ระบบด้วย KKU SSO
            </button>
        </div>
    );
}

export default LoginPage;