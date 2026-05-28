import {
    createContext,
    useEffect,
    useState
} from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(null);

    // Mantener sesión
    useEffect(() => {

        const tokenGuardado =
            localStorage.getItem('token');

        const usuarioGuardado =
            localStorage.getItem('usuario');

        if (tokenGuardado && usuarioGuardado) {

            setToken(tokenGuardado);

            setUsuario(
                JSON.parse(usuarioGuardado)
            );
        }

    }, []);

    // Login
    const login = (data) => {

        setToken(data.token);

        setUsuario(data.usuario);

        localStorage.setItem(
            'token',
            data.token
        );

        localStorage.setItem(
            'usuario',
            JSON.stringify(data.usuario)
        );
    };

    // Logout
    const logout = () => {

        setToken(null);

        setUsuario(null);

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    };

    return (
        <AuthContext.Provider
            value={{
                usuario,
                token,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};