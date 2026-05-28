import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { ItemContext } from '../context/ItemContext';

const ItemCreate = () => {
  const { addItem } = useContext(ItemContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', precio: '', descripcion: '', imagen: '', categoria: '', imagenes: [] });
  const [imagenFiles, setImagenFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [uploading, setUploading] = useState(false);

  // FUNCIÓN DIRECTA A CLOUDINARY SIN REVISIÓN DE .ENV
  const uploadToCloudinary = async (file) => {
    if (!file) {
      toast.error("No se seleccionó ningún archivo válido");
      return null;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "marketplace-catamarca"); 

    try {
      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dasvhaptw/image/upload",
        formData
      );
      toast.success("¡Foto subida con éxito!");
      return res.data.secure_url; 
    } catch (error) {
      console.error("Error al conectar con Cloudinary:", error);
      toast.error("No se pudo cargar la imagen en Cloudinary");
      return null;
    }
  };
   
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImagenFiles(files);
      setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
      setForm((prev) => ({ ...prev, imagen: '' }));
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.precio || !form.categoria) {
      toast.warning('Completá todos los campos obligatorios');
      return;
    }

    let imageUrls = form.imagenes || [];
    let imageUrl = form.imagen;

    if (imagenFiles.length > 0) {
      setUploading(true);
      try {
        imageUrls = await Promise.all(imagenFiles.map((file) => uploadToCloudinary(file)));
        if (imageUrls.some((url) => !url)) {
          setUploading(false);
          return;
        }
        imageUrl = imageUrls[0];
      } catch (error) {
        toast.error(error.message || 'Error subiendo imagen');
        setUploading(false);
        return;
      }
      setUploading(false);
    } else if (form.imagen) {
      imageUrls = [form.imagen];
      imageUrl = form.imagen;
    }

    if (!imageUrl) {
      toast.warning('Subí una imagen o ingresá una URL');
      return;
    }

    try {
      await addItem({ ...form, imagen: imageUrl, imagenes: imageUrls });
      navigate('/mis-productos');
    } catch (error) {
      console.error('Error al enviar producto:', error.response?.data || error.message || error);
      toast.error(error.response?.data?.mensaje || error.message || 'Error al enviar producto');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12 text-center">
          <span className="text-[10px] font-black tracking-[0.4em] text-purple-600 uppercase block mb-2">Publicar producto</span>
          <h2 className="text-5xl font-black tracking-tighter text-slate-900">Nueva publicación</h2>
        </header>

        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Nombre *</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Título del producto"
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Categoría *</label>
              <select
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Precio ($) *</label>
              <input
                name="precio"
                type="number"
                value={form.precio}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-400 ml-2">Imágenes *</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="w-full mt-2 rounded-2xl bg-slate-50 border-none p-3 outline-none"
              />
              <p className="mt-2 text-[11px] text-slate-500">Selecciona una o varias imágenes para subir a Cloudinary.</p>
              <p className="mt-2 text-[11px] text-slate-500">También podés ingresar una URL si no querés subir archivo.</p>
              <input
                name="imagen"
                value={form.imagen}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200"
              />
              {previewUrls.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {previewUrls.map((url, index) => (
                    <img key={index} src={url} alt={`Vista previa ${index + 1}`} className="h-40 w-full object-cover rounded-3xl" />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400 ml-2">Descripción</label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows="4"
              placeholder="Contá qué hace especial tu producto"
              className="w-full mt-2 p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-purple-200 resize-none"
            />
          </div>

          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => navigate('/items')}
              className="flex-1 py-5 rounded-2xl font-bold text-slate-400 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 bg-black text-white px-12 py-5 rounded-2xl font-bold hover:bg-purple-900 shadow-lg shadow-purple-200 disabled:bg-slate-400"
            >
              {uploading ? 'Subiendo imagen...' : 'Publicar ahora'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ItemCreate;