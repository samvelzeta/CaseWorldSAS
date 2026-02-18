import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Sparkles, 
  Shield, 
  Zap, 
  Truck, 
  Star,
  ArrowRight,
  ChevronDown,
  Smartphone,
  Palette,
  Clock
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Componente de partículas flotantes
const FloatingParticles = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-cyan-400/30 rounded-full"
          initial={{
            x: Math.random() * 100 + '%',
            y: Math.random() * 100 + '%',
          }}
          animate={{
            y: [null, '-100%'],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
        />
      ))}
    </div>
  );
};

// Componente de carcasa 3D animada
const AnimatedPhoneCase = ({ scrollYProgress }: { scrollYProgress: any }) => {
  const rotateX = useTransform(scrollYProgress, [0, 0.5], [0, 15]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5], [0, -25]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -50]);

  return (
    <motion.div
      style={{
        rotateX,
        rotateY,
        scale,
        y,
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      className="relative w-64 h-[500px] mx-auto"
    >
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/30 to-purple-500/30 blur-3xl rounded-full" />
      
      {/* Phone case */}
      <div className="relative w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 rounded-[3rem] border-4 border-slate-700 shadow-2xl overflow-hidden">
        {/* Screen */}
        <div className="absolute inset-4 bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 rounded-[2.5rem] overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400')] bg-cover bg-center opacity-80" />
          
          {/* Custom design overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-32 h-32 border-4 border-white/30 rounded-full"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="absolute w-24 h-24 border-2 border-cyan-400/50 rounded-full"
            />
            <span className="absolute text-white font-bold text-2xl drop-shadow-lg">CW</span>
          </div>
        </div>
        
        {/* Camera cutout */}
        <div className="absolute top-6 left-6 w-16 h-16 bg-slate-900 rounded-full" />
        
        {/* Side buttons */}
        <div className="absolute right-0 top-24 w-1 h-12 bg-slate-600 rounded-l" />
        <div className="absolute right-0 top-40 w-1 h-8 bg-slate-600 rounded-l" />
      </div>
      
      {/* Floating elements */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute -right-8 top-20 w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/50"
      >
        <Sparkles className="w-8 h-8 text-white" />
      </motion.div>
      
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute -left-8 bottom-32 w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50"
      >
        <Palette className="w-7 h-7 text-white" />
      </motion.div>
    </motion.div>
  );
};

// Sección Hero
const HeroSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -100]);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `linear-gradient(rgba(6,182,212,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(6,182,212,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />
      
      <FloatingParticles />
      
      <motion.div 
        style={{ opacity, y }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full mb-6"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-cyan-400 text-sm font-medium">Nueva Generación de Fundas</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
            >
              Diseña tu funda
              <span className="block bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                única y personalizada
              </span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-slate-400 mb-8 max-w-xl mx-auto lg:mx-0"
            >
              Crea fundas personalizadas con tus propios diseños, fotos y textos. 
              Calidad premium con envío a todo el país.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Link
                to="/personalizar"
                className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full font-semibold overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center space-x-2">
                  <Palette className="w-5 h-5" />
                  <span>Personalizar Ahora</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 bg-white/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
              
              <Link
                to="/catalogo"
                className="px-8 py-4 border border-slate-600 text-slate-300 rounded-full font-semibold hover:border-cyan-500 hover:text-cyan-400 transition-colors flex items-center justify-center space-x-2"
              >
                <Smartphone className="w-5 h-5" />
                <span>Ver Catálogo</span>
              </Link>
            </motion.div>
            
            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 grid grid-cols-3 gap-6"
            >
              {[
                { value: '50K+', label: 'Clientes' },
                { value: '100K+', label: 'Fundas' },
                { value: '4.9', label: 'Rating' },
              ].map((stat, i) => (
                <div key={i} className="text-center lg:text-left">
                  <div className="text-2xl lg:text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-slate-500">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
          
          {/* Right - Animated Phone */}
          <div className="relative hidden lg:block">
            <AnimatedPhoneCase scrollYProgress={scrollYProgress} />
          </div>
        </div>
      </motion.div>
      
      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center text-slate-500"
        >
          <span className="text-sm mb-2">Descubre más</span>
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </motion.div>
    </section>
  );
};

// Sección de Features
const FeaturesSection = () => {
  const features = [
    {
      icon: Palette,
      title: 'Diseño Personalizado',
      description: 'Sube tus fotos, agrega texto y crea diseños únicos con nuestro editor intuitivo.',
      color: 'from-pink-500 to-rose-500'
    },
    {
      icon: Shield,
      title: 'Calidad Premium',
      description: 'Materiales de alta calidad que protegen tu teléfono y duran por años.',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      icon: Zap,
      title: 'Producción Rápida',
      description: 'Tu funda lista en 24-48 horas. Impresión de última tecnología.',
      color: 'from-amber-500 to-orange-500'
    },
    {
      icon: Truck,
      title: 'Envío Gratis',
      description: 'Envío gratuito en compras superiores a $80.000 a todo el país.',
      color: 'from-emerald-500 to-green-500'
    }
  ];

  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            ¿Por qué elegir <span className="text-cyan-400">CaseWorld</span>?
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            La combinación perfecta de tecnología, calidad y creatividad para proteger tu teléfono con estilo.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group relative p-8 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl hover:border-slate-700 transition-all"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-slate-400">{feature.description}</p>
              
              {/* Hover glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Sección de Productos Destacados
const FeaturedProductsSection = () => {
  const products = [
    { name: 'iPhone 15 Pro', price: 45000, image: 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=400', tag: 'Más Vendido' },
    { name: 'Samsung S24 Ultra', price: 38000, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400', tag: 'Nuevo' },
    { name: 'iPhone 14 MagSafe', price: 55000, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400', tag: 'Premium' },
    { name: 'Xiaomi 14', price: 25000, image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400', tag: 'Oferta' },
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Productos <span className="text-cyan-400">Destacados</span>
            </h2>
            <p className="text-slate-400">Las fundas más populares de esta semana</p>
          </div>
          <Link 
            to="/catalogo"
            className="mt-4 md:mt-0 inline-flex items-center text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Ver todo el catálogo
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group relative bg-slate-800 rounded-2xl overflow-hidden"
            >
              {/* Tag */}
              <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-semibold rounded-full">
                {product.tag}
              </div>
              
              {/* Image */}
              <div className="relative aspect-square overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
              </div>
              
              {/* Content */}
              <div className="p-6">
                <h3 className="text-lg font-semibold text-white mb-2">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-cyan-400">
                    ${product.price.toLocaleString()}
                  </span>
                  <button className="p-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full text-white hover:shadow-lg hover:shadow-cyan-500/50 transition-all">
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Sección CTA
const CTASection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/20 to-purple-600/20" />
      <div className="absolute inset-0 bg-slate-950/80" />
      
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            ¿Listo para crear tu funda?
          </h2>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl mx-auto">
            Únete a miles de clientes satisfechos y diseña la funda perfecta para tu teléfono en minutos.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/personalizar"
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all inline-flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>Empezar a Personalizar</span>
            </Link>
          </div>
          
          <div className="mt-12 flex items-center justify-center space-x-8 text-slate-500">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Entrega en 3-5 días</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5" />
              <span>Garantía de satisfacción</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Footer
const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">CW</span>
              </div>
              <span className="text-xl font-bold text-white">CaseWorld</span>
            </div>
            <p className="text-slate-400 text-sm">
              Fundas personalizadas de alta calidad. Diseña, crea y protege tu teléfono con estilo único.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Productos</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li><Link to="/catalogo" className="hover:text-cyan-400 transition-colors">Catálogo</Link></li>
              <li><Link to="/personalizar" className="hover:text-cyan-400 transition-colors">Personalizar</Link></li>
              <li><Link to="/personalizar" className="hover:text-cyan-400 transition-colors">Diseños Populares</Link></li>
              <li><Link to="/personalizar" className="hover:text-cyan-400 transition-colors">Ofertas</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Soporte</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li><Link to="/tracking" className="hover:text-cyan-400 transition-colors">Seguir Pedido</Link></li>
              <li><Link to="/ayuda" className="hover:text-cyan-400 transition-colors">Centro de Ayuda</Link></li>
              <li><Link to="/contacto" className="hover:text-cyan-400 transition-colors">Contacto</Link></li>
              <li><Link to="/faq" className="hover:text-cyan-400 transition-colors">Preguntas Frecuentes</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li><Link to="/terminos" className="hover:text-cyan-400 transition-colors">Términos y Condiciones</Link></li>
              <li><Link to="/privacidad" className="hover:text-cyan-400 transition-colors">Política de Privacidad</Link></li>
              <li><Link to="/envios" className="hover:text-cyan-400 transition-colors">Política de Envíos</Link></li>
              <li><Link to="/devoluciones" className="hover:text-cyan-400 transition-colors">Devoluciones</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          <p>&copy; 2024 CaseWorld. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

// Página Home completa
export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      <HeroSection />
      <FeaturesSection />
      <FeaturedProductsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
