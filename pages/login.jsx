import { useState, useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [pass, setPass] = useState("");
  const { login } = useContext(ItemContext);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (login(pass)) {
      toast.success("Bienvenida, Administradora");
      navigate('/items');
    } else {
      toast.error("Clave incorrecta");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-32 p-10 bg-white rounded-[3rem] shadow-2xl border border-slate-50">
      <h2 className="text-4xl font-black mb-8 text-center tracking-tighter">ADMIN <span className="text-purple-700">LOGIN</span></h2>
      <form onSubmit={handleLogin} className="space-y-6">
        <input 
          type="password" 
          placeholder="Ingresá tu clave" 
          className="w-full p-5 rounded-2xl bg-slate-50 outline-none focus:ring-2 focus:ring-purple-200"
          onChange={(e) => setPass(e.target.value)} 
        />
        <button className="w-full bg-black text-white py-5 rounded-2xl font-bold hover:bg-purple-900 transition-all">ACCEDER</button>
      </form>
    </div>
  );
};

export default Login;