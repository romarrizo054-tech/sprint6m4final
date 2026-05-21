import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';

const Navbar = () => {
  const { user, logout, cart, isModerador, isAdmin } = useContext(ItemContext);

  return (
    <nav className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 bg-white shadow-sm">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-2xl font-black tracking-tighter uppercase">Cata Market</Link>
        <span className="text-sm text-slate-500">{user ? `Hola, ${user.nombre}` : 'Ingresa para comprar'}</span>
      </div>

      <div className="flex flex-wrap gap-4 items-center text-sm font-bold uppercase tracking-[0.18em] text-slate-600">
        <Link to="/items" className="hover:text-black">Catálogo</Link>
        {user && <Link to="/mis-productos" className="hover:text-black">Mis publicaciones</Link>}
        {user && <Link to="/cart" className="hover:text-black">Carrito ({cart.length})</Link>}
        {(isModerador) && <Link to="/moderacion" className="hover:text-black">Moderación</Link>}
        {user ? (
          <button onClick={logout} className="text-red-500 hover:text-red-700">Salir</button>
        ) : (
          <>
            <Link to="/login" className="hover:text-black">Ingresar</Link>
            <Link to="/register" className="hover:text-black">Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
