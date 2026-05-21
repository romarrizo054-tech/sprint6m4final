import AppRouter from './routes/appRouter';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <>
      <AppRouter />
      <ToastContainer position="top-right" />
    </>
  );
}

export default App;
