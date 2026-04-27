import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import ItemList from '../pages/ItemsList';
import ItemDetail from '../pages/ItemDetail';
import ItemCreate from '../pages/ItemCreate';
import ItemEdit from '../pages/ItemEdit';
import Login from '../pages/login';
import Navbar from '../components/Navbar';

const AppRouter = () => {
  const { isAdmin } = useContext(ItemContext);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/items" />} />
        <Route path="/items" element={<ItemList />} />
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route path="/items/:id/edit" element={isAdmin ? <ItemEdit /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        
        {/* RUTAS PROTEGIDAS */}
        <Route path="/items/create" element={isAdmin ? <ItemCreate /> : <Navigate to="/login" />} />
        
        <Route path="*" element={<h1 className="p-20 text-center">404 - No encontrado</h1>} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;