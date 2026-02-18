import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShoppingCart, 
  Heart, 
  Share2, 
  Star, 
  Check, 
  Truck,
  Shield,
  ArrowLeft
} from 'lucide-react';
import { productApi, cartApi } from '@/services/api';
import { Product } from '@/types';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productApi.getById(id!);
      setProduct(response.data);
      if (response.data.variants.length > 0) {
        setSelectedVariant(response.data.variants[0].color);
      }
    } catch (error) {
      toast.error('Error al cargar producto');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    try {
      await cartApi.add({
        productId: id,
        variant: { color: selectedVariant },
        quantity
      });
      toast.success('Producto agregado al carrito');
    } catch (error) {
      toast.error('Error al agregar al carrito');
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400">Producto no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Volver
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="aspect-square bg-slate-900 rounded-2xl overflow-hidden mb-4">
              <img
                src={product.images[activeImage]?.url || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex space-x-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImage === i ? 'border-cyan-500' : 'border-slate-800'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center space-x-2 mb-4">
              <span className="px-3 py-1 bg-slate-800 text-slate-400 text-sm rounded-full capitalize">
                {product.brand}
              </span>
              <span className="px-3 py-1 bg-slate-800 text-slate-400 text-sm rounded-full capitalize">
                {product.category}
              </span>
              {product.isCustomizable && (
                <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full">
                  ✨ Personalizable
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold text-white mb-4">{product.name}</h1>

            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`}
                    />
                  ))}
                </div>
                <span className="text-slate-400">({product.reviewCount} reseñas)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-4xl font-bold text-cyan-400">
                ${product.price.toLocaleString()}
              </span>
              {product.comparePrice && (
                <span className="text-xl text-slate-500 line-through">
                  ${product.comparePrice.toLocaleString()}
                </span>
              )}
            </div>

            <p className="text-slate-400 mb-8">{product.description}</p>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.color}
                      onClick={() => setSelectedVariant(variant.color)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl border transition-all ${
                        selectedVariant === variant.color
                          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                          : 'border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-slate-600"
                        style={{ backgroundColor: variant.colorCode }}
                      />
                      <span>{variant.color}</span>
                      {variant.stock < 5 && (
                        <span className="text-xs text-amber-400">({variant.stock} disp.)</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Cantidad
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors"
                >
                  -
                </button>
                <span className="w-12 text-center text-white font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 bg-slate-800 rounded-lg text-white hover:bg-slate-700 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="flex-1 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>{isAddingToCart ? 'Agregando...' : 'Agregar al carrito'}</span>
              </button>
              <button className="p-4 border border-slate-700 text-slate-400 rounded-xl hover:border-red-500 hover:text-red-400 transition-colors">
                <Heart className="w-6 h-6" />
              </button>
              <button className="p-4 border border-slate-700 text-slate-400 rounded-xl hover:border-cyan-500 hover:text-cyan-400 transition-colors">
                <Share2 className="w-6 h-6" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 text-slate-400 text-sm">
                <Truck className="w-5 h-5" />
                <span>Envío gratis</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-400 text-sm">
                <Shield className="w-5 h-5" />
                <span>Garantía</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-400 text-sm">
                <Check className="w-5 h-5" />
                <span>Calidad</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
