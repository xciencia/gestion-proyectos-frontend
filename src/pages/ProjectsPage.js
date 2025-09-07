import React, { useState, useEffect } from 'react';
import { Container, Typography, Button, Box, CircularProgress, Alert, List, ListItem, ListItemText, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../context/AuthContext';

const ProjectsPage = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axiosInstance.get('/proyectos/');
                setProjects(response.data);
            } catch (err) {
                console.error('Error fetching projects:', err);
                setError('No se pudieron cargar los proyectos.');
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este proyecto?')) {
            try {
                await axiosInstance.delete(`/proyectos/${id}/`);
                setProjects(projects.filter((project) => project.id !== id));
            } catch (err) {
                console.error('Error deleting project:', err);
                setError('No tienes permiso para eliminar este proyecto o hubo un error.');
            }
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;
    }

    return (
        <Container sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" component="h1">
                    Mis Proyectos
                </Typography>
                {(user?.rol === 'administrador' || user?.rol === 'colaborador') && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        component={Link}
                        to="/projects/new"
                    >
                        Crear Nuevo Proyecto
                    </Button>
                )}
            </Box>

            {projects.length === 0 ? (
                <Typography variant="body1">No hay proyectos disponibles.</Typography>
            ) : (
                <List>
                    {projects.map((project) => (
                        <ListItem
                            key={project.id}
                            secondaryAction={
                                <Box>
                                    {(user?.rol === 'administrador' || (user?.rol === 'colaborador' && project.creado_por?.id === user?.user_id)) && (
                                        <IconButton edge="end" aria-label="edit" component={Link} to={`/projects/${project.id}/edit`}>
                                            <EditIcon />
                                        </IconButton>
                                    )}
                                    {user?.rol === 'administrador' && (
                                        <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(project.id)}>
                                            <DeleteIcon color="error" />
                                        </IconButton>
                                    )}
                                </Box>
                            }
                        >
                            <ListItemText
                                primary={<Link to={`/projects/${project.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>{project.nombre}</Link>}
                                secondary={`Estado: ${project.estado} | Inicio: ${project.fecha_inicio} | Fin: ${project.fecha_fin || 'N/A'}`}
                            />
                        </ListItem>
                    ))}
                </List>
            )}
        </Container>
    );
};

export default ProjectsPage;