import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Package, 
  Truck, 
  MapPin, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  ChevronRight,
  Copy,
  ExternalLink
} from 'lucide-react';
import { orderApi } from '@/services/api';
import { Order } from '@/types';
import { toast } from 'sonner';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pendiente', color: 'text-yellow-400', icon: Clock },
  validation: { label: 'En validación', color: 'text-blue-400', icon: CheckCircle },
  design: { label: 'En diseño', color: 'text-purple-400', icon: Package },
  approval: { label: 'Esperando aprobación', color: 'text-orange-400', icon: AlertCircle },
  production: { label: 'En producción', color: 'text-cyan-400', icon: Package },
  packing: { label: 'Empacando', color: 'text-indigo-400', icon: Package },
  shipped: { label: 'Enviado', color: 'text-green-400', icon: Truck },
  in_transit: { label: 'En tránsito', color: 'text-cyan-400', icon: Truck },
  out_for_delivery: { label: 'En camino a entrega', color: 'text-green-400', icon: MapPin },
  delivered: { label: 'Entregado', color: 'text-green-500', icon: CheckCircle },
  completed: { label: 'Completado', color: 'text-green-500', icon: CheckCircle },
  cancelled: { label: 'Cancelado', color: 'text-red-400', icon: AlertCircle },
};

export default function OrderTracking() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderNumber) {
      fetchOrder();
    }
  }, [orderNumber]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await orderApi.getByNumber(orderNumber!);
      setOrder(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Pedido no encontrado');
    } finally {
      setLoading(false);
    }
  };

  const copyTrackingNumber = () => {
    if (order?.tracking?.trackingNumber) {
      navigator.clipboard.writeText(order.tracking.trackingNumber);
      toast.success('Número de guía copiado');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Pedido no encontrado</h1>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const status = statusConfig[order.orderStatus] || statusConfig.pending;
  const StatusIcon = status.icon;
  const events = order.tracking?.events || [];
  const currentStep = getStepFromStatus(order.orderStatus);

  function getStepFromStatus(status: string): number {
    const steps = ['pending', 'validation', 'design', 'approval', 'production', 'packing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered'];
    return steps.indexOf(status);
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-2 text-slate-400 text-sm mb-4">
            <span>Tracking</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{order.orderNumber}</span>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-slate-400 text-sm mb-1">Número de pedido</p>
                <h1 className="text-2xl font-bold text-white">{order.orderNumber}</h1>
              </div>
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 ${status.color.replace('text', 'bg')}/10 rounded-xl flex items-center justify-center`}>
                  <StatusIcon className={`w-6 h-6 ${status.color}`} />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Estado</p>
                  <p className={`font-semibold ${status.color}`}>{status.label}</p>
                </div>
              </div>
            </div>

            {/* Tracking number */}
            {order.tracking?.trackingNumber && (
              <div className="mt-6 pt-6 border-t border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <p className="text-slate-400 text-sm mb-1">Número de guía</p>
                    <div className="flex items-center space-x-3">
                      <span className="text-white font-mono text-lg">{order.tracking.trackingNumber}</span>
                      <button
                        onClick={copyTrackingNumber}
                        className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {order.tracking.carrier && (
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Transportadora</p>
                      <p className="text-white font-medium">{order.tracking.carrier}</p>
                    </div>
                  )}
                  {order.tracking.estimatedDelivery && (
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Entrega estimada</p>
                      <p className="text-cyan-400 font-medium">
                        {new Date(order.tracking.estimatedDelivery).toLocaleDateString('es-CO', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Progress Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-white mb-6">Progreso del envío</h2>
          
          {/* Visual progress bar */}
          <div className="relative mb-8">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 rounded-full" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 -translate-y-1/2 rounded-full transition-all duration-1000"
              style={{ width: `${Math.min((currentStep / 9) * 100, 100)}%` }}
            />
            <div className="relative flex justify-between">
              {[
                { icon: Package, label: 'Pedido' },
                { icon: CheckCircle, label: 'Validado' },
                { icon: Package, label: 'Producción' },
                { icon: Truck, label: 'Enviado' },
                { icon: CheckCircle, label: 'Entregado' },
              ].map((step, index) => {
                const StepIcon = step.icon;
                const isActive = index <= Math.floor(currentStep / 2);
                return (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isActive 
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white' 
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <span className={`text-xs mt-2 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-6">Historial de eventos</h2>
          
          {events.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Aún no hay eventos registrados</p>
            </div>
          ) : (
            <div className="space-y-0">
              {[...events].reverse().map((event, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative pl-8 pb-8 last:pb-0"
                >
                  {/* Timeline line */}
                  {index < events.length - 1 && (
                    <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-slate-800" />
                  )}
                  
                  {/* Dot */}
                  <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                    index === 0 ? 'bg-cyan-500' : 'bg-slate-700'
                  }`}>
                    <div className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-white' : 'bg-slate-500'}`} />
                  </div>
                  
                  {/* Content */}
                  <div className={`${index === 0 ? 'bg-slate-800/50' : ''} rounded-xl p-4 -mt-2`}>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <h3 className="text-white font-medium">{event.status}</h3>
                        <p className="text-slate-400 text-sm mt-1">{event.description}</p>
                        {event.location && (
                          <div className="flex items-center space-x-1 mt-2 text-slate-500 text-sm">
                            <MapPin className="w-4 h-4" />
                            <span>{event.location}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-slate-500 text-sm whitespace-nowrap">
                        {new Date(event.timestamp).toLocaleString('es-CO', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-8"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Productos en este pedido</h2>
          <div className="space-y-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-slate-800 rounded-lg overflow-hidden">
                  <img
                    src={item.product.images[0]?.url || 'https://via.placeholder.com/100'}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">{item.product.name}</p>
                  <p className="text-slate-400 text-sm">Cantidad: {item.quantity}</p>
                </div>
                <p className="text-cyan-400 font-medium">
                  ${(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
