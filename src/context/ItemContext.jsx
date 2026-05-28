import { useState, useEffect, useCallback } from 'react';
export { ItemContext } from './ItemContextContext';
import { ItemContext } from './ItemContextContext';
import api from '../services/api';
import { toast } from 'react-toastify';

export const ItemProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('usuario')) || null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [items, setItems] = useState([]);
  const [misItems, setMisItems] = useState([]);
  const [moderationItems, setModerationItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', categoria: '' });

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      localStorage.setItem('token', token);
    } else {
      delete api.defaults.headers.common.Authorization;
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('usuario', JSON.stringify(user));
    } else {
      localStorage.removeItem('usuario');
    }
  }, [user]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.categoria) params.categoria = filters.categoria;
      const res = await api.get('/productos', { params });
      setItems(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Error cargando catálogo');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      return;
    }
    try {
      const res = await api.get('/carrito');
      setCart(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Error cargando carrito');
    }
  }, [user]);

  const fetchMisProductos = useCallback(async () => {
    if (!user) {
      setMisItems([]);
      return;
    }
    try {
      const res = await api.get('/productos/mis-productos');
      setMisItems(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Error al cargar tus publicaciones');
    }
  }, [user]);

  const fetchModerationItems = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/productos/pendientes');
      setModerationItems(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Error cargando moderación');
    }
  }, [user]);

  useEffect(() => {
    const loadData = async () => {
      await fetchItems();
      if (user) {
        await fetchCart();
        await fetchMisProductos();
        if (user.rol === 'moderador' || user.rol === 'admin') {
          await fetchModerationItems();
        }
      }
    };
    loadData();
  }, [user, fetchItems, fetchCart, fetchMisProductos, fetchModerationItems]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.usuario);
      toast.success(`Bienvenido ${res.data.usuario.nombre}`);
      return res.data.usuario;
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error al iniciar sesión');
      throw error;
    }
  };

  const registerUser = async (nombre, email, password) => {
    try {
      const res = await api.post('/register', { nombre, email, password });
      toast.success(res.data.mensaje || 'Registro exitoso');
      return res.data;
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error al registrarse');
      throw error;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setItems([]);
    setMisItems([]);
    setModerationItems([]);
    setCart([]);
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    toast.info('Sesión cerrada');
  };

  const fetchItem = async (id) => {
    const res = await api.get(`/productos/${id}`);
    return res.data;
  };

  const addItem = async (producto) => {
    try {
      await api.post('/productos', producto);
      toast.success('Producto enviado a revisión');
      fetchItems();
      fetchMisProductos();
    } catch (error) {
      console.error('addItem error:', error.response?.data || error.toJSON ? error.toJSON() : error);
      const msg = error.response?.data?.mensaje || error.message || 'Error al crear producto';
      toast.error(msg);
      const e = new Error(msg);
      e.original = error;
      throw e;
    }
  };

  const updateItem = async (id, producto) => {
    try {
      await api.put(`/productos/${id}`, producto);
      toast.success('Producto actualizado');
      await fetchItems();
      await fetchMisProductos();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error al actualizar producto');
      throw error;
    }
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/productos/${id}`);
      toast.success('Producto eliminado');
      fetchItems();
      fetchMisProductos();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error al eliminar producto');
    }
  };

  const addToCart = async (product_id, cantidad = 1) => {
    try {
      await api.post('/carrito/agregar', { product_id, cantidad });
      toast.success('Producto agregado al carrito');
      fetchCart();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error agregando al carrito');
    }
  };

  const removeFromCart = async (id) => {
    try {
      await api.delete(`/carrito/${id}`);
      toast.success('Producto eliminado del carrito');
      fetchCart();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error eliminando del carrito');
    }
  };

  const checkout = async () => {
    try {
      const res = await api.post('/carrito/finalizar');
      toast.success(res.data.mensaje || 'Compra realizada');
      fetchCart();
      return res.data;
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error finalizando compra');
      throw error;
    }
  };

  const moderateItem = async (id, nuevoEstado, motivoRechazo) => {
    try {
      await api.put(`/productos/moderar/${id}`, { nuevoEstado, motivoRechazo });
      toast.success('Producto moderado');
      fetchModerationItems();
      fetchItems();
      fetchMisProductos();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.mensaje || 'Error moderando producto');
    }
  };

  return (
    <ItemContext.Provider
      value={{
        user,
        token,
        items,
        misItems,
        moderationItems,
        cart,
        loading,
        filters,
        setFilters,
        login,
        logout,
        addItem,
        updateItem,
        deleteItem,
        fetchItem,
        addToCart,
        removeFromCart,
        checkout,
        registerUser,
        moderateItem,
        isAdmin: user?.rol === 'admin',
        isModerador: user?.rol === 'moderador',
        isCliente: user?.rol === 'cliente'
      }}
    >
      {children}
    </ItemContext.Provider>
  );
};
