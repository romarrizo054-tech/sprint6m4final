import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ItemContext } from '../context/ItemContext';
import { toast } from 'react-toastify';

const getImageUrls = (item) => {
  if (!item) return [];
  if (item.imagenes) {
    try {
      const parsed = typeof item.imagenes === 'string' ? JSON.parse(item.imagenes) : item.imagenes;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      // Ignorar y usar imagen simple
    }
  }
  return item.imagen ? [item.imagen] : [];
};

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchItem, user, addToCart, deleteItem, isAdmin, isModerador } = useContext(ItemContext);
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchItem(id);
        setItem(data);
      } catch {
        toast.error('No se pudo cargar el producto');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, fetchItem]);

  if (loading) return <div className="p-20 text-center">Cargando detalle...</div>;
  if (!item) return <div className="p-20 text-center">Producto no encontrado</div>;

  const imageUrls = getImageUrls(item);
  const mainImage = imageUrls[0] || '';

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <div className="lg:w-1/2 h-[60vh] lg:h-screen relative">
        <img src={mainImage} className="w-full h-full object-cover" alt={item.nombre} />
        <button onClick={() => navigate(-1)} className="absolute top-6 left-6 bg-white p-4 rounded-full shadow-lg">←</button>
        {imageUrls.length > 1 && (
          <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-2">
            {imageUrls.map((url, index) => (
              <img key={index} src={url} alt={`${item.nombre} ${index + 1}`} className="h-16 w-full object-cover rounded-2xl border border-white shadow-sm" />
            ))}
          </div>
        )}
      </div>
      <div className="lg:w-1/2 p-10 lg:p-24 flex flex-col justify-center gap-6 bg-slate-50">
        <span className="text-purple-600 font-black text-xs uppercase tracking-widest">{item.categoria || 'General'}</span>
        <h1 className="text-5xl md:text-6xl font-black text-slate-950 leading-tight">{item.nombre}</h1>
        <p className="text-4xl font-light text-slate-400">$ {item.precio}</p>
        <p className="text-lg text-slate-600 leading-relaxed border-l-4 border-purple-100 pl-6">{item.descripcion}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {user && (
            <button
              onClick={() => addToCart(item.id)}
              className="bg-purple-600 text-white px-6 py-4 rounded-2xl font-bold hover:bg-purple-700"
            >
              Agregar al carrito
            </button>
          )}
          {(item.usuario_id === user?.id || isAdmin) && (
            <Link
              to={`/items/${item.id}/edit`}
              className="bg-white border border-purple-600 text-purple-700 px-6 py-4 rounded-2xl font-bold text-center hover:bg-purple-50"
            >
              Editar producto
            </Link>
          )}
          {(isAdmin || isModerador) && (
            <button
              onClick={() => deleteItem(item.id)}
              className="bg-red-100 text-red-700 px-6 py-4 rounded-2xl font-bold hover:bg-red-200"
            >
              Eliminar
            </button>
          )}
        </div>
        <div className="text-sm text-slate-500">
          <p>Estado: <strong>{item.estado}</strong></p>
          {item.motivo_rechazo && <p>Motivo de rechazo: {item.motivo_rechazo}</p>}
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
