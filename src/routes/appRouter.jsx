import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';
import ItemList from '../pages/ItemsList';
import ItemDetail from '../pages/ItemDetail';
import ItemCreate from '../pages/ItemCreate';
import ItemEdit from '../pages/ItemEdit';
import Login from '../pages/login';
import Register from '../pages/register';
import Cart from '../pages/Cart';
import MisProductos from '../pages/MisProductos';
import Moderation from '../pages/Moderation';
import Navbar from '../components/Navbar';

const AppRouter = () => {
  const { user, isAdmin, isModerador } = useContext(ItemContext);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/items" />} />
        <Route path="/items" element={<ItemList />} />
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route
          path="/items/:id/edit"
          element={user ? <ItemEdit /> : <Navigate to="/login" />}
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/items/create"
          element={user ? <ItemCreate /> : <Navigate to="/login" />}
        />
        <Route
          path="/cart"
          element={user ? <Cart /> : <Navigate to="/login" />}
        />
        <Route
          path="/mis-productos"
          element={user ? <MisProductos /> : <Navigate to="/login" />}
        />
        <Route
          path="/moderacion"
          element={isModerador || isAdmin ? <Moderation /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<h1 className="p-20 text-center">404 - No encontrado</h1>} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
