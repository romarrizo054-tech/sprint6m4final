import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { ItemContext } from '../context/ItemContext';

const Register = () => {
  const { register: registerField, handleSubmit } = useForm();
  const navigate = useNavigate();
  const { registerUser } = useContext(ItemContext);

  const onSubmit = async (data) => {
    try {
      await registerUser(data.nombre, data.email, data.password);
      Swal.fire({ icon: 'success', title: 'Registrado', text: 'Tu cuenta fue creada con éxito' });
      navigate('/login');
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.mensaje || 'No se pudo registrar la cuenta'
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center">Crear Cuenta</h1>
        <input
          type="text"
          placeholder="Nombre"
          className="w-full border p-3 rounded-lg mb-4"
          {...registerField('nombre', { required: true })}
        />
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-3 rounded-lg mb-4"
          {...registerField('email', { required: true })}
        />
        <input
          type="password"
          placeholder="Contraseña"
          className="w-full border p-3 rounded-lg mb-4"
          {...registerField('password', { required: true })}
        />
        <button className="w-full bg-black text-white p-3 rounded-lg">Crear cuenta</button>
        <p className="text-center text-sm text-slate-500 mt-4">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-800">
            Iniciá sesión
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
