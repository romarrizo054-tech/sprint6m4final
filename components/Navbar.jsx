import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';

const Navbar = () => {
  const { isAdmin, logout } = useContext(ItemContext);

  return (
    <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
      <Link to="/" className="text-xl font-black tracking-tighter uppercase">Alquimia.</Link>
      <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
        <Link to="/items" className="hover:text-black">Catálogo</Link>
        {isAdmin ? (
          <button onClick={logout} className="text-red-500 hover:text-red-700">Salir (Admin)</button>
        ) : (
          <Link to="/login" className="hover:text-black">Admin</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;