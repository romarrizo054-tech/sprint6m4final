import { useContext } from 'react';
import { ItemContext } from '../context/ItemContext';

const Cart = () => {
  const { cart, removeFromCart, checkout } = useContext(ItemContext);

  const total = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-black mb-6">Carrito de compras</h1>

        {cart.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl shadow-sm text-center">No hay productos en tu carrito.</div>
        ) : (
          <div className="grid gap-6">
            {cart.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row gap-6 items-center">
                <img src={item.imagen} alt={item.nombre} className="w-full md:w-48 h-48 object-cover rounded-3xl" />
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{item.nombre}</h2>
                  <p className="text-slate-500 mt-2">Cantidad: {item.cantidad}</p>
                  <p className="text-slate-500">Precio unitario: $ {item.precio}</p>
                </div>
                <div className="flex flex-col gap-3">
                  <span className="text-xl font-bold">$ {item.precio * item.cantidad}</span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="bg-red-100 text-red-700 px-5 py-3 rounded-2xl font-bold hover:bg-red-200"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}

            <div className="bg-white p-8 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <p className="text-slate-500">Total de la compra</p>
                <p className="text-4xl font-black">$ {total.toFixed(2)}</p>
              </div>
              <button
                onClick={checkout}
                className="bg-green-600 text-white px-8 py-4 rounded-3xl font-bold hover:bg-green-700"
              >
                Finalizar compra
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
