import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Package, Truck, MapPin } from 'lucide-react';

export default function Tracking() {
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      navigate(`/tracking/${orderNumber.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Truck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Seguir mi pedido</h1>
          <p className="text-slate-400">Ingresa tu número de pedido para ver el estado</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="Ej: CW-2024-123456"
              className="w-full pl-12 pr-4 py-4 bg-slate-900 border border-slate-700 rounded-xl text-white text-lg placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={!orderNumber.trim()}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <Search className="w-5 h-5" />
            <span>Buscar pedido</span>
          </button>
        </form>

        <div className="mt-12 grid grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-slate-900 rounded-xl">
            <MapPin className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Rastreo en tiempo real</p>
          </div>
          <div className="p-4 bg-slate-900 rounded-xl">
            <Package className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Notificaciones automáticas</p>
          </div>
          <div className="p-4 bg-slate-900 rounded-xl">
            <Truck className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Entrega garantizada</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
