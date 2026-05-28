import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const getImageUrl = (item) => {
  if (!item) return '';
  if (item.imagenes) {
    try {
      const parsed = typeof item.imagenes === 'string' ? JSON.parse(item.imagenes) : item.imagenes;
      if (Array.isArray(parsed) && parsed.length) return parsed[0];
    } catch {
      // Ignorar error y usar imagen simple
    }
  }
  return item.imagen || '';
};

const ItemsList = () => {
  const { items, loading, user, deleteItem, addToCart, filters, setFilters } = useContext(ItemContext);
  const navigate = useNavigate();

  const confirmDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar producto?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7e22ce',
      confirmButtonText: 'Sí, borrar'
    }).then((result) => {
      if (result.isConfirmed) deleteItem(id);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter">Marketplace de Catamarca</h1>
          <p className="mt-4 text-slate-600">Compra local, publica tus productos y gestiona tu carrito con roles claros.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          {user && (
            <button
              onClick={() => navigate('/items/create')}
              className="bg-black text-white px-6 py-3 rounded-2xl font-bold hover:bg-purple-800 transition-all"
            >
              + Nueva publicación
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-4 mb-12 md:grid-cols-[1fr_280px]">
        <div className="flex gap-4 flex-wrap">
          <input
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Buscar por nombre"
            className="flex-1 min-w-[220px] border rounded-2xl p-4"
          />
          <select
            value={filters.categoria}
            onChange={(e) => setFilters({ ...filters, categoria: e.target.value })}
            className="border rounded-2xl p-4"
          >
            <option value="">Seleccionar...</option>
                <option value="Belleza">Belleza</option>
                <option value="Decoración">Decoración</option>
                <option value="Artesanía">Artesanía</option>
                <option value="Textil">Textil</option>
                <option value="Gastronomía">Gastronomía</option>
                <option value="Joyería">Joyería</option>
                <option value="Muebles">Muebles</option>
                <option value="Hogar">Hogar</option>
                <option value="Vehiculo">Vehiculo</option>
                 <option value="electro">electro</option>
                 <option value="ropa">ropa</option>
                 <option value="otros">otros</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-20 text-center font-bold">Cargando catálogo...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {items.map((item) => (
            <div key={item.id} className="group bg-white rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
              <div className="aspect-square overflow-hidden bg-slate-100">
                <img src={getImageUrl(item)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={item.nombre} />
              </div>
              <div className="p-6">
                <span className="text-xs font-black text-purple-500 uppercase tracking-widest">{item.categoria || 'General'}</span>
                <h3 className="text-2xl font-bold text-slate-900 mt-3">{item.nombre}</h3>
                <p className="text-3xl font-light text-slate-400 my-4">$ {item.precio}</p>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => navigate(`/items/${item.id}`)}
                    className="w-full bg-slate-900 text-white py-3 rounded-2xl font-bold text-xs"
                  >
                    Ver detalle
                  </button>
                  {user && (
                    <button
                      onClick={() => addToCart(item.id)}
                      className="w-full bg-purple-600 text-white py-3 rounded-2xl font-bold text-xs hover:bg-purple-700 transition-colors"
                    >
                      Agregar al carrito
                    </button>
                  )}
                  {user && item.usuario_id === user.id && (
                    <Link
                      to={`/items/${item.id}/edit`}
                      className="w-full text-center bg-purple-100 text-purple-700 py-3 rounded-2xl font-bold text-xs hover:bg-purple-200 transition-colors"
                    >
                      Editar publicación
                    </Link>
                  )}
                  {user && (user.rol === 'admin' || user.rol === 'moderador') && (
                    <button
                      onClick={() => confirmDelete(item.id)}
                      className="w-full bg-red-100 text-red-700 py-3 rounded-2xl font-bold text-xs hover:bg-red-200 transition-colors"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemsList;
