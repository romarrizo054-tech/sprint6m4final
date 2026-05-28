import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ItemContext } from '../context/ItemContext';
import { toast } from 'react-toastify';

const ItemEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchItem, updateItem } = useContext(ItemContext);
  const [form, setForm] = useState({ nombre: '', precio: '', categoria: '', imagen: '', descripcion: '' });
  const [imagenFile, setImagenFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchItem(id);
        setForm({
          nombre: data.nombre || '',
          precio: data.precio || '',
          categoria: data.categoria || '',
          imagen: data.imagen || '',
          descripcion: data.descripcion || ''
        });
          setPreviewUrl(data.imagen || '');
      } catch (err) {
        console.error('Error cargando producto:', err);
        toast.error('No se pudo cargar el producto');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, fetchItem]);

  const uploadToCloudinary = async (file) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary no está configurado');
    }
    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', uploadPreset);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
      method: 'POST',
      body: data
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error?.message || 'Error subiendo imagen');
    }

    return result.secure_url;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagenFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, imagen: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.precio || !form.categoria) {
      toast.warning('Completá los campos obligatorios');
      return;
    }

    let imageUrl = form.imagen;
    if (imagenFile) {
      setUploading(true);
      try {
        imageUrl = await uploadToCloudinary(imagenFile);
      } catch (error) {
        toast.error(error.message || 'Error subiendo imagen');
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    if (!imageUrl) {
      toast.warning('Subí una imagen o ingresá una URL');
      return;
    }

    try {
      await updateItem(id, { ...form, imagen: imageUrl });
      toast.success('Producto actualizado correctamente');
      navigate('/mis-productos');
    } catch (error) {
      console.error('Error al actualizar producto:', error.response?.data || error.message || error);
      toast.error(error.response?.data?.mensaje || error.message || 'Error al actualizar producto');
    }
  };

  if (loading) return <div className="p-20 text-center">Cargando producto...</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-3xl mx-auto bg-white p-10 rounded-[2rem] shadow-xl">
        <h2 className="text-4xl font-black mb-6">Editar producto</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400">Nombre</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl border border-slate-200"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-400">Precio</label>
              <input
                name="precio"
                type="number"
                value={form.precio}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400">Categoría</label>
              <select
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl border border-slate-200"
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
            <div>
              <label className="text-xs font-bold uppercase text-slate-400">Imagen</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-4 rounded-2xl border border-slate-200 bg-white"
              />
              <p className="mt-2 text-[11px] text-slate-500">Selecciona un archivo para subir a Cloudinary.</p>
              <p className="mt-2 text-[11px] text-slate-500">Si no querés subir archivo, podés pegar una URL.</p>
              <input
                name="imagen"
                value={form.imagen}
                onChange={handleChange}
                className="w-full mt-3 p-4 rounded-2xl border border-slate-200"
              />
              {previewUrl && (
                <img src={previewUrl} alt="Vista previa" className="mt-4 h-40 w-full object-cover rounded-3xl" />
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">Descripción</label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows="4"
              className="w-full p-4 rounded-2xl border border-slate-200"
            />
          </div>

          <div className="flex gap-4">
            <button type="button" onClick={() => navigate('/items')} className="flex-1 py-4 rounded-2xl border border-slate-200 font-bold">Cancelar</button>
            <button type="submit" disabled={uploading} className="flex-1 py-4 rounded-2xl bg-black text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed">
              {uploading ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ItemEdit;
