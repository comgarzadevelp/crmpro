const supabase = require('../config/supabase');

/**
 * Controlador de Autenticación y Gestión de Usuarios (SecOps V1)
 */

// Registrar nuevo usuario (Exclusivo para MASTER)
const registrarUsuario = async (req, res) => {
    try {
        const { email, password, rol } = req.body;

        if (!email || !password || !rol) {
            return res.status(400).json({ error: 'Faltan datos requeridos (email, password, rol).' });
        }

        // 1. Crear el usuario en Supabase Auth usando la API de Admin
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true // Como es creado por MASTER, lo damos por confirmado
        });

        if (authError) {
            console.error('Error al crear usuario en Auth:', authError);
            return res.status(400).json({ error: authError.message });
        }

        const userId = authData.user.id;

        // 2. Insertar su perfil en la tabla de seguridad perfiles_usuarios
        const { error: perfilError } = await supabase
            .from('perfiles_usuarios')
            .insert([{ id: userId, email, rol }]);

        if (perfilError) {
            console.error('Error al crear perfil RLS:', perfilError);
            // Si falla la inserción del perfil, deberíamos borrar el usuario en auth (Rollback manual)
            await supabase.auth.admin.deleteUser(userId);
            return res.status(500).json({ error: 'No se pudo crear la matriz de seguridad para el usuario. Operación revertida.' });
        }

        res.status(201).json({
            message: 'Usuario creado exitosamente bajo el protocolo de seguridad.',
            user: { id: userId, email, rol }
        });

    } catch (error) {
        console.error('Error Crítico en registrarUsuario:', error);
        res.status(500).json({ error: 'Fallo interno en el servidor.' });
    }
};

// Obtener la lista de usuarios (Solo para MASTER o admin)
const listarUsuarios = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('perfiles_usuarios')
            .select('id, email, rol, creado_en')
            .order('creado_en', { ascending: false });

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        res.status(200).json({ usuarios: data });
    } catch (error) {
        console.error('Error en listarUsuarios:', error);
        res.status(500).json({ error: 'Fallo interno en el servidor.' });
    }
};

module.exports = {
    registrarUsuario,
    listarUsuarios
};
