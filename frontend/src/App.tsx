import { BrowserRouter as Router, Route, Navigate , Routes} from 'react-router-dom';
import Home from './pages/Home.';
import LoginPage from './pages/LoginPage';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider } from './context/AuthContext';

function App() {
    return (
            <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage />} /> 

                    {/* Private Route สำหรับ /home */}
                    <Route
                        path="/home"
                        element={
                            <PrivateRoute>
                                <Home />
                            </PrivateRoute>
                        }
                    />


                    <Route path="/" element={<Navigate to="/home" replace />} /> {/* <--- เพิ่มบรรทัดนี้: ใช้ Navigate แทน Redirect */}

                    {/* Add a catch-all route for 404 */}
                    <Route path="*" element={<div>404 Not Found</div>} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;