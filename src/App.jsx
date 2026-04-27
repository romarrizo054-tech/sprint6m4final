import { ItemProvider } from '../context/ItemContext';
import AppRouter from '../routes/appRouter';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <ItemProvider>
      <AppRouter />
      <ToastContainer position="bottom-right" />
    </ItemProvider>
  );
}

export default App;