import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
    <h1 className="text-[15rem] font-black text-slate-100 leading-none">404</h1>
    <p className="text-2xl font-bold text-slate-800 -mt-20">Parece que te perdiste.</p>
    <Link to="/" className="mt-8 btn-market btn-primary">Volver al inicio</Link>
  </div>
);

export default NotFound;