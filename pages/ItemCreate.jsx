import { useState, useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ItemCreate = () => {
  const { addItem } = useContext(ItemContext);
  const navigate = useNavigate();

  // Estado inicial del formulario
  const [form, setForm] = useState({
    nombre: '',
    precio: '',
    imagen: '',
    descripcion: ''
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación básica: que no manden campos vacíos
    if (!form.nombre || !form.precio || !form.categoria || !form.imagen) {
      toast.warning("Por favor, completá los campos con asterisco (*)");
      return;
    }

    try {
      // Enviamos el objeto al contexto (y de ahí a MockAPI)
      await addItem(form);
      
      // Si todo sale bien, volvemos al catálogo
      navigate('/items');
    } catch {
      toast.error("Hubo un problema al publicar");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12 text-center">
          <span className="text-[10px] font-black tracking-[0.4em] text-purple-600 uppercase block mb-2">Vendedor Alquimia</span>
          <h2 className="text-5xl font-black tracking-tighter text-slate-900">NUEVA <span className="text-purple-700 italic">PIEZA.</span></h2>
        </header>

        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-purple-900/5 border border-slate-100 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Nombre del producto *</label>
              <input 
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej: Sahumerios Alquimia"
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Categoría *</label>
              <select 
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 transition-all"
              >
                <option value="">Seleccionar...</option>
                <option value="Belleza">Belleza / Perfumería</option>
                <option value="Decoración">Hogar / Deco</option>
                <option value="Artesanía">Artesanía Regional</option>
                <option value="Textil">Indumentaria</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Precio ($) *</label>
              <input 
                name="precio"
                type="number"
                value={form.precio}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">URL de Imagen *</label>
              <input 
                name="imagen"
                value={form.imagen}
                onChange={handleChange}
                placeholder="https://imgur.com/foto.jpg"
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400 ml-2">Descripción detallada</label>
            <textarea 
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows="4"
              placeholder="Contale a tus clientes qué hace especial a este producto..."
              className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 transition-all resize-none"
            />
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              type="button"
              onClick={() => navigate('/items')}
              className="flex-1 py-5 rounded-2xl font-bold text-slate-400 hover:bg-slate-50 transition-all"
            >
              CANCELAR
            </button>
            <button 
              type="submit"
              className="flex-2 bg-black text-white px-12 py-5 rounded-2xl font-bold hover:bg-purple-900 shadow-lg shadow-purple-200 transition-all active:scale-95"
            >
              PUBLICAR AHORA
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ItemCreate;