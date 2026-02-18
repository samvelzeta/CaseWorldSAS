import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Tag,
  Gift,
  Truck,
  Shield,
  X
} from 'lucide-react';
import { cartApi } from '@/services/api';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'sonner';

export default function Cart() {
  const navigate = useNavigate();
  const { items, subtotal, discount, total, itemCount, setCart, removeItem, updateItemQuantity } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await cartApi.get();
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      updateItemQuantity(itemId, newQuantity);
      await cartApi.updateQuantity(itemId, newQuantity);
    } catch (error) {
      toast.error('Error al actualizar cantidad');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      removeItem(itemId);
      await cartApi.remove(itemId);
      toast.success('Producto eliminado del carrito');
    } catch (error) {
      toast.error('Error al eliminar producto');
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    try {
      const response = await cartApi.applyCoupon(couponCode);
      setCart(response.data);
      toast.success('Cupón aplicado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cupón inválido');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-slate-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Tu carrito está vacío</h1>
          <p className="text-slate-400 mb-6">¡Agrega algunos productos y vuelve aquí!</p>
          <Link
            to="/catalogo"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
          >
            <span>Explorar catálogo</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-white mb-8"
        >
          Tu Carrito <span className="text-cyan-400">({itemCount})</span>
        </motion.h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item, index) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  layout
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Image */}
                    <Link 
                      to={`/producto/${item.product._id}`}
                      className="w-full sm:w-32 h-32 bg-slate-800 rounded-xl overflow-hidden flex-shrink-0"
                    >
                      <img
                        src={item.product.images[0]?.url || 'https://via.placeholder.com/150'}
                        alt={item.product.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link 
                            to={`/producto/${item.product._id}`}
                            className="text-lg font-semibold text-white hover:text-cyan-400 transition-colors line-clamp-2"
                          >
                            {item.product.name}
                          </Link>
                          {item.variant && (
                            <p className="text-sm text-slate-400 mt-1">
                              Color: <span className="text-white">{item.variant.color}</span>
                            </p>
                          )}
                          {item.customization?.text && (
                            <p className="text-sm text-slate-400 mt-1">
                              Texto: <span className="text-white">"{item.customization.text}"</span>
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item._id)}
                          className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        {/* Quantity controls */}
                        <div className="flex items-center space-x-2 bg-slate-800 rounded-lg p-1">
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center text-white font-medium">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-xl font-bold text-cyan-400">
                            ${(item.product.price * item.quantity).toLocaleString()}
                          </p>
                          <p className="text-sm text-slate-500">
                            ${item.product.price.toLocaleString()} c/u
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Continue shopping */}
            <Link
              to="/catalogo"
              className="inline-flex items-center text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
              Seguir comprando
            </Link>
          </div>

          {/* Order summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
              <h2 className="text-xl font-bold text-white mb-6">Resumen del pedido</h2>

              {/* Coupon */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  ¿Tienes un cupón?
                </label>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Código"
                      className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={isApplyingCoupon || !couponCode.trim()}
                    className="px-4 py-2 bg-slate-800 border border-slate-700 text-white text-sm rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors"
                  >
                    Aplicar
                  </button>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span>${subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Descuento</span>
                    <span>-${discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Envío</span>
                  <span className="text-cyan-400">Gratis</span>
                </div>
                <div className="border-t border-slate-800 pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-white">Total</span>
                    <span className="text-cyan-400">${total.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">IVA incluido</p>
                </div>
              </div>

              {/* Checkout button */}
              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center justify-center space-x-2 group"
              >
                <span>Proceder al pago</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Trust badges */}
              <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                <div className="p-2">
                  <Truck className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs text-slate-500">Envío gratis</p>
                </div>
                <div className="p-2">
                  <Shield className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs text-slate-500">Pago seguro</p>
                </div>
                <div className="p-2">
                  <Gift className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs text-slate-500">Garantía</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
