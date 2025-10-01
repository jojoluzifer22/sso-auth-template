import { useEffect } from 'react';
// import { useHistory } from 'react-router-dom'; // ลบบรรทัดนี้
import { useNavigate } from 'react-router-dom'; // << เพิ่มบรรทัดนี้
import { useAuth } from '../context/AuthContext';
import { getLogoutUrl, checkLoginStatus } from '../api/auth';

function Home() {
    const { user, isAuthenticated, logout, login } = useAuth();

    const navigate = useNavigate(); // << เพิ่มบรรทัดนี้

    useEffect(() => {
        const verifyAndSetUser = async () => {
            if (!isAuthenticated) {
                const status = await checkLoginStatus();
                if (status.loggedIn) {
                    login(status.user);
                } else {
                    // history.push('/login'); // เปลี่ยนเป็น navigate
                    navigate('/login');
                }
            }
        };
        verifyAndSetUser();
    }, [isAuthenticated, login, navigate]); // << เพิ่ม navigate ใน dependency array ด้วย

    const handleLogout = async () => {
        try {
            const ssoLogoutUrl = await getLogoutUrl();
            logout();
            window.location.href = ssoLogoutUrl;
        } catch (error) {
            console.error('Error getting SSO logout URL:', error);
            alert('Failed to initiate SSO logout.');
        }
    };

    if (!isAuthenticated) {
        return <div>กำลังโหลดข้อมูลผู้ใช้...</div>;
    }

    return (
        <div style={{ padding: '20px' }}>
            <h1>ยินดีต้อนรับ, {user?.name || user?.email}!</h1>
            <p>ID: {user?.id}</p>
            <p>Email: {user?.email}</p>
            <p>คุณได้เข้าสู่ระบบเรียบร้อยแล้ว.</p>
            <button onClick={handleLogout} style={{ padding: '10px 20px', fontSize: '18px', cursor: 'pointer', marginTop: '20px' }}>
                ออกจากระบบ
            </button>
        </div>
    );
}

export default Home;