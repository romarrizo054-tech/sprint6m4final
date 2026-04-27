import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ItemContext } from '../context/ItemContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { API_URL } = useContext(ItemContext);
  const [item, setItem] = useState(null);
  const [isPurchased, setIsPurchased] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/${id}`).then(res => setItem(res.data));
  }, [id, API_URL]);

  if (!item) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <div className="lg:w-1/2 h-[60vh] lg:h-screen sticky top-0">
        <img src={item.imagen} className="w-full h-full object-cover" alt="" />
        <button onClick={() => navigate(-1)} className="absolute top-8 left-8 bg-white p-4 rounded-full shadow-2xl font-bold">←</button>
      </div>
      <div className="lg:w-1/2 p-10 lg:p-24 flex flex-col justify-center">
        <span className="text-purple-600 font-black text-xs uppercase tracking-widest mb-4">{item.categoria}</span>
        <h1 className="text-5xl md:text-7xl font-black text-slate-950 mb-6 leading-none">{item.nombre}</h1>
        <p className="text-5xl font-light text-slate-400 mb-10">$ {item.precio}</p>
        <p className="text-lg text-slate-600 leading-relaxed mb-12 border-l-4 border-purple-100 pl-6">{item.descripcion}</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a href={`https://wa.me/543834964896`} className="flex-1 bg-purple-500 text-white px-6 py-5 rounded-full font-bold hover:bg-purple-600 transition-colors">Contactar Vendedor</a>
          <Link to={`/items/${item.id}/edit`} className="bg-purple-200 text-purple-700 px-6 py-5 rounded-full font-bold hover:bg-purple-300 transition-colors">Editar</Link>
          <button 
            onClick={() => {
              if (!isPurchased) {
                toast.success("Compra exitosa");
                setIsPurchased(true);
              } else {
                toast.info("Compra cancelada");
                setIsPurchased(false);
              }
            }}
            className={`px-6 py-5 rounded-full font-bold transition-colors ${isPurchased ? 'bg-purple-200 text-purple-700 hover:bg-purple-300' : 'bg-purple-500 text-white hover:bg-purple-600'}`}
          >
            {isPurchased ? 'CANCELAR COMPRA' : 'COMPRAR'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;