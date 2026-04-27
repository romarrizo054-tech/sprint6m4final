import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ItemContext } from '../context/ItemContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ItemEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { API_URL, puthItem } = useContext(ItemContext);
  
  const [form, setForm] = useState({
    nombre: '', precio: '', categoria: '', imagen: '', descripcion: ''
  });

  useEffect(() => {
    const fetchItem = async () => {
      const res = await axios.get(`${API_URL}/${id}`);
      setForm(res.data);
    };
    fetchItem();
  }, [id, API_URL]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.precio) {
      toast.error("Campos obligatorios incompletos");
      return;
    }
    await puthItem(id, form);
    navigate('/items');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-3xl font-black text-gray-900 mb-6">Editar <span className="text-purple-700">Producto</span></h2>
        <form onSubmit={handleSubmit} className="space-y-4">
           <input name="nombre" value={form.nombre} onChange={handleChange} className="w-full p-3 rounded-xl border border-gray-200" />
           <input name="precio" type="number" value={form.precio} onChange={handleChange} className="w-full p-3 rounded-xl border border-gray-200" />
           <button type="submit" className="w-full bg-purple-700 text-white font-bold py-3 rounded-2xl">Guardar Cambios</button>
        </form>
       </div>
    </div>
  );
};

export default ItemEdit;