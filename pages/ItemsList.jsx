import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

const ItemList = () => {
  const { items, loading, isAdmin, deleteItem } = useContext(ItemContext);

  const confirmDelete = (id) => {
    Swal.fire({
      title: '¿Eliminar producto?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7e22ce',
      confirmButtonText: 'Sí, borrar'
    }).then((result) => { if (result.isConfirmed) deleteItem(id); });
  };

  if (loading) return <div className="p-20 text-center font-bold">Cargando...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <header className="mb-20 flex justify-between items-end">
        <div>
          <h1 className="text-7xl font-black tracking-tighter">CATAMARCA <br/><span className="text-purple-600 italic">MARKET.</span></h1>
        </div>
        {isAdmin && (
          <Link to="/items/create" className="bg-black text-white px-8 py-4 rounded-2xl font-bold hover:bg-purple-800 transition-all">
            + NUEVA PIEZA
          </Link>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {items.map(item => (
          <div key={item.id} className="group">
            <div className="aspect-square rounded-[2.5rem] overflow-hidden bg-slate-100 mb-6">
              <img src={item.imagen} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.nombre} />
            </div>
            <div className="px-2">
              <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest">{item.categoria}</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{item.nombre}</h3>
              <p className="text-3xl font-light text-slate-400 mb-6">$ {item.precio}</p>
              
              <div className="flex gap-2">
                <Link to={`/items/${item.id}`} className="flex-1 bg-slate-900 text-white text-center py-4 rounded-2xl font-bold text-xs">DETALLES</Link>
                {isAdmin && (
                  <button onClick={() => confirmDelete(item.id)} className="px-5 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors">ELIMINAR</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ItemList;