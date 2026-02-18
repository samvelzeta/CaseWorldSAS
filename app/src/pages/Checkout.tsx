import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, Truck, Check, ArrowRight } from 'lucide-react';
import { cartApi, orderApi } from '@/services/api';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';

const steps = [
  { id: 1, name: 'Envío', icon: MapPin },
  { id: 2, name: 'Pago', icon: CreditCard },
  { id: 3, name: 'Confirmación', icon: Check },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCartStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingData, setShippingData] = useState({
    firstName: '',
    lastName: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const response = await orderApi.create({
        shippingAddress: shippingData,
        billingAddress: shippingData,
        paymentMethod: { type: 'card' }
      });
      clearCart();
      setCurrentStep(3);
      setTimeout(() => {
        navigate(`/tracking/${response.data.order.orderNumber}`);
      }, 2000);
    } catch (error) {
      toast.error('Error al procesar el pago');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 text-lg mb-4">Tu carrito está vacío</p>
          <button
            onClick={() => navigate('/catalogo')}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl"
          >
            Ir al catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex flex-col items-center ${currentStep >= step.id ? 'text-cyan-400' : 'text-slate-600'}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      currentStep >= step.id ? 'bg-cyan-500/20 border-2 border-cyan-500' : 'bg-slate-800 border-2 border-slate-700'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm mt-2">{step.name}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-24 h-0.5 mx-4 ${currentStep > step.id ? 'bg-cyan-500' : 'bg-slate-800'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold text-white mb-6">Dirección de envío</h2>
                <form onSubmit={handleShippingSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Nombre"
                      value={shippingData.firstName}
                      onChange={(e) => setShippingData({ ...shippingData, firstName: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Apellido"
                      value={shippingData.lastName}
                      onChange={(e) => setShippingData({ ...shippingData, lastName: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Dirección"
                    value={shippingData.street}
                    onChange={(e) => setShippingData({ ...shippingData, street: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    required
                  />
                  <div className="grid sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Ciudad"
                      value={shippingData.city}
                      onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Departamento"
                      value={shippingData.state}
                      onChange={(e) => setShippingData({ ...shippingData, state: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Código postal"
                      value={shippingData.zipCode}
                      onChange={(e) => setShippingData({ ...shippingData, zipCode: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                  </div>
                  <input
                    type="tel"
                    placeholder="Teléfono"
                    value={shippingData.phone}
                    onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold flex items-center justify-center space-x-2"
                  >
                    <span>Continuar al pago</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold text-white mb-6">Método de pago</h2>
                <div className="space-y-4 mb-6">
                  <div className="p-4 border-2 border-cyan-500 bg-cyan-500/10 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <CreditCard className="w-6 h-6 text-cyan-400" />
                      <div>
                        <p className="text-white font-medium">Tarjeta de crédito/débito</p>
                        <p className="text-slate-400 text-sm">Pago seguro con Stripe</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="flex-1 py-4 border border-slate-700 text-white rounded-xl font-semibold"
                  >
                    Volver
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="flex-1 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold disabled:opacity-50"
                  >
                    {isProcessing ? 'Procesando...' : `Pagar $${total.toLocaleString()}`}
                  </button>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">¡Pedido confirmado!</h2>
                <p className="text-slate-400">Redirigiendo al seguimiento...</p>
              </motion.div>
            )}
          </div>

          {/* Order summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h3 className="text-lg font-bold text-white mb-4">Resumen</h3>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-slate-400">{item.product.name} x{item.quantity}</span>
                  <span className="text-white">${(item.product.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-800 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span className="text-white">Total</span>
                <span className="text-cyan-400">${total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
