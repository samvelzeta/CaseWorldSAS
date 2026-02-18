import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronDown, X, ShoppingCart, Heart } from 'lucide-react';
import { productApi } from '@/services/api';
import { Product } from '@/types';

const categories = [
  { id: 'silicona', name: 'Silicona', icon: '📱' },
  { id: 'rigida', name: 'Rígida', icon: '🛡️' },
  { id: 'transparente', name: 'Transparente', icon: '✨' },
  { id: 'magnetica', name: 'Magnética', icon: '🧲' },
  { id: 'con-soporte', name: 'Con Soporte', icon: '📐' },
];

const brands = [
  { id: 'apple', name: 'Apple' },
  { id: 'samsung', name: 'Samsung' },
  { id: 'xiaomi', name: 'Xiaomi' },
  { id: 'huawei', name: 'Huawei' },
  { id: 'motorola', name: 'Motorola' },
];

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, selectedBrand, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = { sort: sortBy };
      if (selectedCategory) params.category = selectedCategory;
      if (selectedBrand) params.brand = selectedBrand;
      
      const response = await productApi.getAll(params);
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    return matchesSearch && matchesPrice;
  });

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl lg:text-4xl font-bold text-white mb-4"
          >
            Catálogo de <span className="text-cyan-400">Fundas</span>
          </motion.h1>
          
          {/* Search bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar fundas..."
                className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-slate-800 border border-slate-700 text-white rounded-xl hover:border-cyan-500 transition-colors"
            >
              <Filter className="w-5 h-5" />
              <span>Filtros</span>
              {(selectedCategory || selectedBrand) && (
                <span className="w-5 h-5 bg-cyan-500 rounded-full text-xs flex items-center justify-center">
                  {[selectedCategory, selectedBrand].filter(Boolean).length}
                </span>
              )}
            </button>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none w-full sm:w-auto px-6 py-3 pr-12 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value="createdAt">Más recientes</option>
                <option value="price">Precio: menor a mayor</option>
                <option value="-price">Precio: mayor a menor</option>
                <option value="rating">Mejor valorados</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}
          >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Filtros</h3>
                {(selectedCategory || selectedBrand) && (
                  <button
                    onClick={() => {
                      setSelectedCategory('');
                      setSelectedBrand('');
                    }}
                    className="text-sm text-cyan-400 hover:text-cyan-300"
                  >
                    Limpiar
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-slate-400 mb-3">Categorías</h4>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        selectedCategory === cat.id
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-slate-400 mb-3">Marcas</h4>
                <div className="space-y-2">
                  {brands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => setSelectedBrand(selectedBrand === brand.id ? '' : brand.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        selectedBrand === brand.id
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="capitalize">{brand.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-3">Precio</h4>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full accent-cyan-500"
                  />
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>$0</span>
                    <span>${priceRange[1].toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Products grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-slate-900 rounded-2xl overflow-hidden animate-pulse">
                    <div className="aspect-square bg-slate-800" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-slate-800 rounded w-3/4" />
                      <div className="h-4 bg-slate-800 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400 text-lg">No se encontraron productos</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8 }}
                    className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all"
                  >
                    <Link to={`/producto/${product._id}`}>
                      {/* Image */}
                      <div className="relative aspect-square overflow-hidden bg-slate-800">
                        <img
                          src={product.images[0]?.url || 'https://via.placeholder.com/400'}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        {product.comparePrice && (
                          <div className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
                            -{Math.round((1 - product.price / product.comparePrice) * 100)}%
                          </div>
                        )}
                        {product.isCustomizable && (
                          <div className="absolute top-4 right-4 px-3 py-1 bg-cyan-500 text-white text-xs font-semibold rounded-full flex items-center space-x-1">
                            <span>✨</span>
                            <span>Personalizable</span>
                          </div>
                        )}
                        
                        {/* Quick actions */}
                        <div className="absolute bottom-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 bg-white text-slate-900 rounded-full hover:bg-cyan-500 hover:text-white transition-colors">
                            <Heart className="w-5 h-5" />
                          </button>
                          <button className="p-2 bg-white text-slate-900 rounded-full hover:bg-cyan-500 hover:text-white transition-colors">
                            <ShoppingCart className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-xs text-slate-500 uppercase">{product.brand}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-xs text-slate-500">{product.category}</span>
                        </div>
                        <h3 className="text-white font-semibold mb-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <span className="text-xl font-bold text-cyan-400">
                            ${product.price.toLocaleString()}
                          </span>
                          {product.comparePrice && (
                            <span className="text-sm text-slate-500 line-through">
                              ${product.comparePrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                        {product.rating > 0 && (
                          <div className="flex items-center space-x-1 mt-2">
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-slate-600'}>
                                ★
                              </span>
                            ))}
                            <span className="text-sm text-slate-400">({product.reviewCount})</span>
                          </div>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
