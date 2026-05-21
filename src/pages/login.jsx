import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { ItemContext } from '../context/ItemContext';

const Login = () => {
  const { register, handleSubmit, setValue } = useForm();
  const navigate = useNavigate();
  const { login } = useContext(ItemContext);
 
  const quickCreds = {
    moderador: { email: 'moderator@example.com', password: 'moderatorpass' },
    admin: { email: 'admin@example.com', password: 'adminpass' }
  };
 
  const handleRoleSelect = (role) => {
    const creds = quickCreds[role];
    setValue('email', creds.email);
    setValue('password', creds.password);
    Swal.fire({ icon: 'info', title: 'Cuenta seleccionada', text: `Ya tenés la cuenta de ${role} precargada. Presioná Entrar para autenticarte.` });
  };

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      Swal.fire({ icon: 'success', title: 'Bienvenido' });
      navigate('/items');
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.mensaje || 'Credenciales inválidas'
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center">Iniciar Sesión</h1>
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-3 rounded-lg mb-4"
          {...register('email', { required: true })}
        />
        <input
          type="password"
          placeholder="Contraseña"
          className="w-full border p-3 rounded-lg mb-4"
          {...register('password', { required: true })}
        />
        <button className="w-full bg-black text-white p-3 rounded-lg">Entrar</button>
        <div className="flex flex-col gap-3 mt-4">
          <p className="text-sm text-slate-500">Si sos moderador o admin, necesitás una cuenta existente. Podés precargar los datos de prueba y luego presionar Entrar.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <button type="button" onClick={() => handleRoleSelect('moderador')} className="w-full bg-yellow-500 text-white p-3 rounded-lg">Precargar Moderador</button>
            <button type="button" onClick={() => handleRoleSelect('admin')} className="w-full bg-red-600 text-white p-3 rounded-lg">Precargar Admin</button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          ¿No tenés cuenta?{' '}
          <Link to="/register" className="text-blue-600 hover:text-blue-800">
            Registrate aquí
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
