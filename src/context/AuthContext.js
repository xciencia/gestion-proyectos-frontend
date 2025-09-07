import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode'; // Importa jwtDecode desde el nuevo paquete

// Instalar con: npm install jwt-decode
// O si es create-react-app más reciente: npm install @types/jwt-decode
// Asegúrate de que estás importando correctamente, podría ser `import jwt_decode from 'jwt-decode';`
// o `import { jwtDecode } from 'jwt-decode';` dependiendo de la versión del paquete.
// Para `jwt-decode` v3.1.2 en adelante, es `import { jwtDecode } from 'jwt-decode';`

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [authTokens, setAuthTokens] = useState(() =>
        localStorage.getItem('authTokens') ? JSON.parse(localStorage.getItem('authTokens')) : null
    );
    const [user, setUser] = useState(() =>
        localStorage.getItem('authTokens') ? jwtDecode(JSON.parse(localStorage.getItem('authTokens')).access) : null
    );
    const [loading, setLoading] = useState(true);

    const API_BASE_URL = 'http://127.0.0.1:8000/api/'; // Tu URL base de la API de Django

    const loginUser = async (username, password) => {
        try {
            const response = await axios.post(`${API_BASE_URL}token/`, {
                username,
                password,
            });

            if (response.status === 200) {
                setAuthTokens(response.data);
                setUser(jwtDecode(response.data.access));
                localStorage.setItem('authTokens', JSON.stringify(response.data));
                return true;
            }
        } catch (error) {
            console.error('Login failed:', error);
            // Puedes manejar errores específicos aquí (ej. credenciales inválidas)
            return false;
        }
    };

    const logoutUser = useCallback(() => {
        setAuthTokens(null);
        setUser(null);
        localStorage.removeItem('authTokens');
    }, []);

    const updateToken = useCallback(async () => {
        if (!authTokens?.refresh) {
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}token/refresh/`, {
                refresh: authTokens.refresh,
            });

            if (response.status === 200) {
                setAuthTokens(response.data);
                setUser(jwtDecode(response.data.access));
                localStorage.setItem('authTokens', JSON.stringify(response.data));
            } else {
                logoutUser();
            }
        } catch (error) {
            console.error('Failed to refresh token:', error);
            logoutUser();
        } finally {
            setLoading(false);
        }
    }, [authTokens, logoutUser]);

    useEffect(() => {
        const fiveMinutes = 1000 * 60 * 5; // 5 minutos para refrescar el token
        const interval = setInterval(() => {
            if (authTokens) {
                updateToken();
            }
        }, fiveMinutes);

        // Llamar updateToken una vez al inicio para verificar token existente
        if (loading) {
            updateToken();
        }

        return () => clearInterval(interval);
    }, [authTokens, loading, updateToken]);


    const contextData = {
        user,
        authTokens,
        loginUser,
        logoutUser,
        API_BASE_URL
    };

    return (
        <AuthContext.Provider value={contextData}>
            {loading ? <p>Cargando...</p> : children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);