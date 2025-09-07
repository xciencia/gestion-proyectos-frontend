import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import dayjs from 'dayjs'; // npm install dayjs

const baseURL = 'http://127.0.0.1:8000/api/'; // Tu URL base de la API de Django

const axiosInstance = axios.create({
    baseURL,
    timeout: 5000,
    headers: {
        Authorization: localStorage.getItem('authTokens')
            ? `Bearer ${JSON.parse(localStorage.getItem('authTokens')).access}`
            : null,
        'Content-Type': 'application/json',
        accept: 'application/json',
    },
});

axiosInstance.interceptors.request.use(async (req) => {
    const authTokens = localStorage.getItem('authTokens')
        ? JSON.parse(localStorage.getItem('authTokens'))
        : null;

    if (!authTokens) return req;

    req.headers.Authorization = `Bearer ${authTokens.access}`;

    const user = jwtDecode(authTokens.access);
    const isExpired = dayjs.unix(user.exp).diff(dayjs()) < 1; // Verifica si expira en menos de 1 minuto

    if (!isExpired) return req;

    try {
        const response = await axios.post(`${baseURL}token/refresh/`, {
            refresh: authTokens.refresh,
        });

        localStorage.setItem('authTokens', JSON.stringify(response.data));
        req.headers.Authorization = `Bearer ${response.data.access}`;
        return req;
    } catch (error) {
        console.error('Error refreshing token in interceptor:', error);
        // Opcional: Redirigir al login si el refresh token también falla/expira
        // window.location.href = '/login';
        return Promise.reject(error); // Rechazar la promesa para que la petición original falle
    }
});

export default axiosInstance;