import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; // IMPORTANTE: Este contexto deberá ser implementado

/**
 * COMPONENTE DE SEGURIDAD FRONTEND: RutaProtegida
 * 
 * Este componente envuelve (wraps) las rutas que requieren autenticación.
 * Verifica si hay un token válido y si el rol del usuario empata con los permitidos.
 * Si detecta una brecha (no logueado o rol incorrecto), redirige inmediatamente.
 * 
 * @param {Object} props
 * @param {string[]} props.rolesPermitidos - Ej. ['MASTER', 'COMPRAS', 'VENDEDOR']
 * @param {React.ReactNode} [props.children]
 */
const RutaProtegida = ({ rolesPermitidos, children }) => {
    // Obtenemos la sesión y el rol desde nuestro manejador de estado global (Context)
    const { user, role, loading } = useAuth();

    // 1. Fase de validación de carga (Esperando respuesta criptográfica de Supabase)
    if (loading) {
        return (
            <div className="flex flex-col h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mb-4"></div>
                <p className="text-blue-900 font-semibold tracking-widest uppercase text-sm">
                    Autenticando Sesión...
                </p>
            </div>
        );
    }

    // 2. Fase de bloqueo primario (Zero Trust): Si no hay usuario, expulsar a /login
    if (!user) {
        console.warn('🛡️ SecOps: Intento de acceso a ruta protegida sin sesión. Redirigiendo a Login.');
        return <Navigate to="/login" replace />;
    }

    // 3. Fase de validación de matriz de acceso (RBAC): Validar permisos de rol
    if (rolesPermitidos && rolesPermitidos.length > 0) {
        if (!rolesPermitidos.includes(role)) {
            console.error(`🛡️ SecOps: Infracción 403. Usuario ${user.email} (Rol: ${role}) intentó acceder a zona restringida.`);
            // Redirige a la pantalla de Acceso Denegado (o dashboard por defecto para silenciar el error)
            return <Navigate to="/acceso-denegado" replace />;
        }
    }

    // 4. Acceso Concedido: Renderizar el contenido protegido
    // Outlet se usa si se configura react-router-dom con rutas anidadas
    return children ? children : <Outlet />;
};

export default RutaProtegida;
