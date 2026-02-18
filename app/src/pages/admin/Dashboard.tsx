import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { adminApi } from '@/services/api';
import { useAuthStore } from '@/store/authStore';

// Sidebar component
function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const location = useLocation();
  const { logout } = useAuthStore();

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/productos', icon: Package, label: 'Productos' },
    { path: '/admin/pedidos', icon: ShoppingCart, label: 'Pedidos' },
    { path: '/admin/usuarios', icon: Users, label: 'Usuarios' },
    { path: '/admin/reportes', icon: BarChart3, label: 'Reportes' },
    { path: '/admin/configuracion', icon: Settings, label: 'Configuración' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: isOpen ? 0 : -280 }}
        className={`fixed lg:static inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-800 z-50 lg:translate-x-0 transition-transform`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">CW</span>
                </div>
                <span className="text-xl font-bold text-white">Admin</span>
              </Link>
              <button onClick={onClose} className="lg:hidden text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800">
            <button
              onClick={logout}
              className="flex items-center space-x-3 px-4 py-3 w-full text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

// Stats Card
function StatCard({ title, value, change, changeType, icon: Icon }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white mt-2">{value}</p>
          {change && (
            <div className={`flex items-center space-x-1 mt-2 ${changeType === 'up' ? 'text-green-400' : 'text-red-400'}`}>
              {changeType === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="text-sm">{change}</span>
            </div>
          )}
        </div>
        <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center">
          <Icon className="w-6 h-6 text-cyan-400" />
        </div>
      </div>
    </motion.div>
  );
}

// Dashboard Home
function DashboardHome() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminApi.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Ventas Totales"
          value={`$${stats?.stats?.totalRevenue?.toLocaleString() || 0}`}
          change="+15%"
          changeType="up"
          icon={DollarSign}
        />
        <StatCard
          title="Pedidos Hoy"
          value={stats?.stats?.ordersToday || 0}
          change="+8%"
          changeType="up"
          icon={ShoppingCart}
        />
        <StatCard
          title="Usuarios"
          value={stats?.stats?.totalUsers || 0}
          change="+23%"
          changeType="up"
          icon={Users}
        />
        <StatCard
          title="Pendientes"
          value={stats?.stats?.pendingOrders || 0}
          icon={Package}
        />
      </div>

      {/* Alerts */}
      {stats?.lowStockProducts?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4"
        >
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span className="text-amber-400 font-medium">
              {stats.lowStockProducts.length} productos con stock bajo
            </span>
            <Link to="/admin/productos" className="ml-auto text-amber-400 hover:text-amber-300 text-sm">
              Ver productos →
            </Link>
          </div>
        </motion.div>
      )}

      {/* Recent Orders */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Pedidos Recientes</h2>
          <Link to="/admin/pedidos" className="text-cyan-400 hover:text-cyan-300 text-sm">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Pedido</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {stats?.recentOrders?.slice(0, 5).map((order: any) => (
                <tr key={order._id} className="hover:bg-slate-800/30">
                  <td className="px-6 py-4 text-white font-medium">{order.orderNumber}</td>
                  <td className="px-6 py-4 text-slate-400">
                    {order.user?.firstName} {order.user?.lastName}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      order.orderStatus === 'delivered' ? 'bg-green-500/20 text-green-400' :
                      order.orderStatus === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-cyan-500/20 text-cyan-400'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-cyan-400 font-medium">
                    ${order.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Products Management
function ProductsManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Gestión de Productos</h1>
        <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
          + Nuevo Producto
        </button>
      </div>
      
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400">Gestión de productos en desarrollo</p>
        <p className="text-slate-500 text-sm mt-2">Próximamente: CRUD completo de productos</p>
      </div>
    </div>
  );
}

// Orders Management
function OrdersManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Gestión de Pedidos</h1>
      </div>
      
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <ShoppingCart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400">Gestión de pedidos en desarrollo</p>
        <p className="text-slate-500 text-sm mt-2">Próximamente: Lista completa de pedidos con filtros</p>
      </div>
    </div>
  );
}

// Users Management
function UsersManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Gestión de Usuarios</h1>
      </div>
      
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400">Gestión de usuarios en desarrollo</p>
        <p className="text-slate-500 text-sm mt-2">Próximamente: Lista de usuarios con roles y permisos</p>
      </div>
    </div>
  );
}

// Main Dashboard
export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-400">
            <Menu className="w-6 h-6" />
          </button>
          <span className="text-white font-semibold">Panel Admin</span>
          <div className="w-6" />
        </header>

        {/* Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/productos" element={<ProductsManagement />} />
            <Route path="/pedidos" element={<OrdersManagement />} />
            <Route path="/usuarios" element={<UsersManagement />} />
            <Route path="/reportes" element={<div className="text-white">Reportes en desarrollo</div>} />
            <Route path="/configuracion" element={<div className="text-white">Configuración en desarrollo</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
