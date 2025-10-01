import axios , {AxiosError }from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    withCredentials: true, // สำคัญ! เพื่อให้ส่ง cookie/session ไปกับ request
});

export const getLoginUrl = async () => {
    const response = await API.get('/api/auth/login');
    return response.data.ssoLoginUrl;
};

export const checkLoginStatus = async () => {
    try {
        const response = await API.get('/api/auth/status');
        return response.data; // { loggedIn: true, user: {...} }
    } catch (err) {
        const error = err as AxiosError;

        if (error.response && error.response.status === 401) {
            console.log("Unauthorized");
        }
    }
};

export const getLogoutUrl = async () => {
    const response = await API.get('/api/auth/logout');
    return response.data.ssoLogoutUrl;
};