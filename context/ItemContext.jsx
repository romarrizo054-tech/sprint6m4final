import { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const ItemContext = createContext();

export const ItemProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const API_URL = "https://69e830012f51b534be5fc9b3.mockapi.io/productos"; 

  
  const login = (pass) => {
    if (pass === "123") { 
      setIsAdmin(true);
      localStorage.setItem("admin_auth", "true");
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
    localStorage.removeItem("admin_auth");
  };

  const addItem = async (obj) => {
    const res = await axios.post(API_URL, obj);
    setItems([...items, res.data]);
  };


  const deleteItem = async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    setItems(items.filter(i => i.id !== id));
  };

  const puthItem = async (id, obj) => {
    const res = await axios.put(`${API_URL}/${id}`, obj);
    setItems(items.map(item => item.id === id ? res.data : item));
  }

  // Inicializar estado admin desde localStorage al montar
  useState(() => {
    if (localStorage.getItem("admin_auth")) setIsAdmin(true);
  });

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await axios.get(API_URL);
        setItems(res.data);
      } catch {
        toast.error("Error de conexión");
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  return (
    <ItemContext.Provider value={{ items, loading, isAdmin, login, logout, addItem, deleteItem, API_URL, puthItem }}>
      {children}
    </ItemContext.Provider>
  );
};