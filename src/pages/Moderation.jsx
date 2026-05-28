import { useContext, useState } from 'react';
import { ItemContext } from '../context/ItemContext';

const Moderation = () => {
  const { moderationItems, moderateItem } = useContext(ItemContext);
  const [rejectionText, setRejectionText] = useState('');

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-black mb-6">Moderación de publicaciones</h1>

        {moderationItems.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl shadow-sm text-center">No hay publicaciones pendientes.</div>
        ) : (
          <div className="grid gap-6">
            {moderationItems.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm">
                <div className="flex flex-col md:flex-row gap-6">
                  <img src={item.imagen} alt={item.nombre} className="w-full md:w-48 h-48 object-cover rounded-3xl" />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">{item.nombre}</h2>
                    <p className="text-slate-500 mt-2">Categoría: {item.categoria || 'General'}</p>
                    <p className="text-slate-500">Precio: $ {item.precio}</p>
                    <p className="text-slate-500">Usuario: {item.usuario_id}</p>
                    <div className="mt-4 flex flex-col gap-3">
                      <label className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Motivo de rechazo opcional</label>
                      <input
                        value={rejectionText}
                        onChange={(e) => setRejectionText(e.target.value)}
                        placeholder="Escribe el motivo para rechazar"
                        className="w-full p-4 border rounded-2xl"
                      />
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={() => moderateItem(item.id, 'aprobado', '')}
                          className="flex-1 bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700"
                        >
                          Aprobar
                        </button>
                        <button
                          onClick={() => moderateItem(item.id, 'rechazado', rejectionText)}
                          className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700"
                        >
                          Rechazar
                        </button>
                      </div>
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

export default Moderation;
