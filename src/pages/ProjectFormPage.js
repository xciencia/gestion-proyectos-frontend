import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Typography, Box, TextField, Button, MenuItem, CircularProgress, Alert, Chip } from '@mui/material';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../context/AuthContext';

const ProjectFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isEditMode = Boolean(id);

    const [project, setProject] = useState({
        nombre: '',
        descripcion: '',
        fecha_inicio: '',
        fecha_fin: '',
        estado: 'pendiente',
        colaboradores: [], // Array de IDs de colaboradores
    });
    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [allUsers, setAllUsers] = useState([]); // Para la selección de colaboradores

    const ESTADO_CHOICES = [
        { value: 'pendiente', label: 'Pendiente' },
        { value: 'en_progreso', label: 'En Progreso' },
        { value: 'completado', label: 'Completado' },
        { value: 'cancelado', label: 'Cancelado' },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projectRes, usersRes] = await Promise.all([
                    isEditMode ? axiosInstance.get(`/proyectos/${id}/`) : Promise.resolve(null),
                    axiosInstance.get('/usuarios/api/usuarios/'), // Endpoint para listar usuarios
                ]);

                if (isEditMode && projectRes) {
                    // Adaptar fechas para el input type="date"
                    setProject({
                        ...projectRes.data,
                        fecha_inicio: projectRes.data.fecha_inicio || '',
                        fecha_fin: projectRes.data.fecha_fin || '',
                        // Asegurarse de que colaboradores sean solo IDs si el backend lo espera así
                        colaboradores: projectRes.data.colaboradores?.map(col => col.id) || [],
                    });
                }
                setAllUsers(usersRes.data);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('No se pudieron cargar los datos necesarios.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProject((prev) => ({ ...prev, [name]: value }));
    };

    const handleCollaboratorsChange = (e) => {
        setProject((prev) => ({ ...prev, colaboradores: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            if (isEditMode) {
                await axiosInstance.put(`/proyectos/${id}/`, project);
                alert('Proyecto actualizado exitosamente.');
            } else {
                await axiosInstance.post('/proyectos/', project);
                alert('Proyecto creado exitosamente.');
            }
            navigate('/projects');
        } catch (err) {
            console.error('Error saving project:', err.response?.data || err);
            setError('Error al guardar el proyecto. Revisa los datos.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }

    // Comprobación de permisos
    if (!user || (user.rol !== 'administrador' && user.rol !== 'colaborador')) {
        return <Container sx={{ mt: 4 }}><Alert severity="error">No tienes permiso para crear o editar proyectos.</Alert></Container>;
    }
    // Si es modo edición, verificar que el usuario sea creador o admin
    if (isEditMode && project.creado_por?.id !== user.user_id && user.rol !== 'administrador') {
        return <Container sx={{ mt: 4 }}><Alert severity="error">No tienes permiso para editar este proyecto.</Alert></Container>;
    }


    return (
        <Container sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                {isEditMode ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
            </Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    label="Nombre del Proyecto"
                    name="nombre"
                    value={project.nombre}
                    onChange={handleChange}
                />
                <TextField
                    margin="normal"
                    fullWidth
                    label="Descripción"
                    name="descripcion"
                    multiline
                    rows={4}
                    value={project.descripcion}
                    onChange={handleChange}
                />
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    label="Fecha de Inicio"
                    name="fecha_inicio"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={project.fecha_inicio}
                    onChange={handleChange}
                />
                <TextField
                    margin="normal"
                    fullWidth
                    label="Fecha de Fin"
                    name="fecha_fin"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={project.fecha_fin}
                    onChange={handleChange}
                />
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    select
                    label="Estado"
                    name="estado"
                    value={project.estado}
                    onChange={handleChange}
                >
                    {ESTADO_CHOICES.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    margin="normal"
                    fullWidth
                    select
                    label="Colaboradores"
                    name="colaboradores"
                    SelectProps={{ multiple: true }}
                    value={project.colaboradores}
                    onChange={handleCollaboratorsChange}
                    renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {selected.map((value) => {
                                const user = allUsers.find(u => u.id === value);
                                return <Chip key={value} label={user ? user.username : `ID: ${value}`} />;
                            })}
                        </Box>
                    )}
                >
                    {allUsers.map((userOption) => (
                        <MenuItem key={userOption.id} value={userOption.id}>
                            {userOption.username} ({userOption.rol})
                        </MenuItem>
                    ))}
                </TextField>

                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{ mt: 3, mb: 2 }}
                    disabled={submitting}
                >
                    {submitting ? <CircularProgress size={24} /> : (isEditMode ? 'Guardar Cambios' : 'Crear Proyecto')}
                </Button>
                <Button fullWidth variant="outlined" onClick={() => navigate('/projects')}>
                    Cancelar
                </Button>
            </Box>
        </Container>
    );
};

export default ProjectFormPage;