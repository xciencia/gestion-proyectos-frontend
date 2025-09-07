import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logoutUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    };

    return (
        <AppBar position="static">
            <Toolbar>
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                    <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
                        Gestión de Proyectos
                    </Link>
                </Typography>
                <Box>
                    {user ? (
                        <>
                            <Button color="inherit" component={Link} to="/projects">Proyectos</Button>
                            <Button color="inherit">Hola, {user.username} ({user.rol})</Button>
                            <Button color="inherit" onClick={handleLogout}>Cerrar Sesión</Button>
                        </>
                    ) : (
                        <>
                            <Button color="inherit" component={Link} to="/login">Iniciar Sesión</Button>
                            <Button color="inherit" component={Link} to="/register">Registrarse</Button>
                        </>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;