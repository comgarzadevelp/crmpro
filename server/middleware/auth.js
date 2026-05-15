const { createClient } = require('@supabase/supabase-js');

// Inicializamos el cliente de Supabase (idealmente las credenciales vienen del .env)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Service Role para saltar RLS al leer el perfil en el middleware
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Middleware: Verifica que la petición traiga un JWT válido de Supabase Auth
 */
const verificarToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Acceso denegado. Token JWT no proporcionado.' });
        }

        const token = authHeader.split(' ')[1];

        // 1. Validamos la autenticidad y vigencia del token contra Supabase Auth
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return res.status(401).json({ error: 'Token inválido o expirado. Inicie sesión nuevamente.' });
        }

        // 2. Consultamos el rol en la tabla perfiles_usuarios
        const { data: perfil, error: perfilError } = await supabase
            .from('perfiles_usuarios')
            .select('rol')
            .eq('id', user.id)
            .single();

        if (perfilError || !perfil) {
            return res.status(403).json({ error: 'Perfil de seguridad no encontrado. Contacte al administrador.' });
        }

        // 3. Inyectamos los datos validados en el objeto request (req) para las siguientes rutas
        req.user = {
            id: user.id,
            email: user.email,
            rol: perfil.rol
        };

        next(); // El token es válido, pasamos al siguiente middleware/controlador
    } catch (error) {
        console.error('🛡️ Error Crítico en verificarToken:', error);
        res.status(500).json({ error: 'Error interno del servidor en la capa de seguridad.' });
    }
};

/**
 * Middleware: Valida si el rol del usuario inyectado tiene permisos para esta ruta
 * @param {string[]} rolesPermitidos - Ejemplo: ['MASTER', 'COMPRAS']
 */
const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        // Validamos por precaución que verificarToken haya inyectado a req.user
        if (!req.user || !req.user.rol) {
            return res.status(401).json({ error: 'Protocolo de seguridad roto. Usuario no identificado.' });
        }

        // Verificamos si el rol del usuario está dentro de los permitidos
        if (!rolesPermitidos.includes(req.user.rol)) {
            return res.status(403).json({ 
                error: '403 Forbidden: Su nivel de acceso no permite ejecutar esta acción o acceder a este recurso.' 
            });
        }

        next(); // El rol es correcto, permitimos el paso
    };
};

module.exports = {
    verificarToken,
    verificarRol
};
