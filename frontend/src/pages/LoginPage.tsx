import { useEffect, useState } from 'react';
// import { useHistory } from 'react-router-dom'; // ลบบรรทัดนี้
import { useNavigate, useLocation } from 'react-router-dom'; // << เพิ่มบรรทัดนี้
import { useAuth } from '../context/AuthContext';
import { getLoginUrl } from '../api/auth';

function LoginPage() {
  const { isAuthenticated, loading } = useAuth();

  const navigate = useNavigate(); // << เพิ่มบรรทัดนี้

  const location = useLocation();

  const [errorMessage, setErrorMessage] = useState('');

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
    const params = new URLSearchParams(location.search);
    const error = params.get('error');


    if (error) {
      setErrorMessage(`Login Error: ${decodeURIComponent(error)}`);
      //navigate(location.pathname, { replace: true });
    }

    if (!loading && isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, loading, navigate, location.search, location.pathname]);

  if (loading) {
    return <div>กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</div>;
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      {errorMessage && ( // แสดง error message ถ้ามี
        <div
          style={{
            color: 'red',
            marginBottom: '20px',
            border: '1px solid red',
            padding: '10px',
          }}
        >
          {errorMessage}
        </div>
      )}
      <h1>กรุณาเข้าสู่ระบบด้วย KKU SSO</h1>
      <button
        onClick={handleLogin}
        style={{ padding: '10px 20px', fontSize: '18px', cursor: 'pointer' }}
      >
        เข้าสู่ระบบด้วย KKU SSO
      </button>
    </div>
  );
}

export default LoginPage;
