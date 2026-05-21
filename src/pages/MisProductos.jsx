import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ItemContext } from '../context/ItemContext';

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

const MisProductos = () => {
  const { misItems } = useContext(ItemContext);

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-black mb-6">Mis publicaciones</h1>
        {misItems.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl shadow-sm text-center">No tenés publicaciones aún.</div>
        ) : (
          <div className="grid gap-6">
            {misItems.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <img src={getImageUrl(item)} alt={item.nombre} className="w-full md:w-48 h-48 object-cover rounded-3xl" />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">{item.nombre}</h2>
                    <p className="text-slate-500 mt-2">Categoría: {item.categoria || 'General'}</p>
                    <p className="text-slate-500">Precio: $ {item.precio}</p>
                    <p className="text-slate-500">Estado: <strong>{item.estado}</strong></p>
                    {item.motivo_rechazo && <p className="text-red-600">Motivo de rechazo: {item.motivo_rechazo}</p>}
                    <div className="mt-4">
                      <Link
                        to={`/items/${item.id}/edit`}
                        className="inline-flex items-center justify-center px-6 py-3 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700"
                      >
                        Editar publicación
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MisProductos;
