import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Edit, Camera } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  });

  const handleSave = () => {
    updateUser(formData);
    setIsEditing(false);
    toast.success('Perfil actualizado');
  };

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white mb-8">Mi Perfil</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Avatar card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
                <button className="absolute bottom-0 right-0 w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center hover:bg-cyan-400 transition-colors">
                  <Camera className="w-5 h-5 text-white" />
                </button>
              </div>
              <h2 className="text-xl font-semibold text-white">{user?.firstName} {user?.lastName}</h2>
              <p className="text-slate-400 capitalize">{user?.role}</p>
            </div>
          </motion.div>

          {/* Info card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Información personal</h3>
                <button
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  className="flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>{isEditing ? 'Guardar' : 'Editar'}</span>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Nombre</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                      />
                    ) : (
                      <p className="text-white flex items-center">
                        <User className="w-4 h-4 mr-2 text-slate-500" />
                        {user?.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Apellido</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                      />
                    ) : (
                      <p className="text-white">{user?.lastName}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-1">Email</label>
                  <p className="text-white flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-slate-500" />
                    {user?.email}
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-1">Teléfono</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                    />
                  ) : (
                    <p className="text-white flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-slate-500" />
                      {user?.phone || 'No especificado'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Addresses */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Direcciones</h3>
                <button className="text-cyan-400 hover:text-cyan-300 text-sm">
                  + Agregar dirección
                </button>
              </div>

              {user?.addresses && user.addresses.length > 0 ? (
                <div className="space-y-4">
                  {user.addresses.map((addr, i) => (
                    <div key={i} className="flex items-start space-x-3 p-4 bg-slate-800 rounded-xl">
                      <MapPin className="w-5 h-5 text-cyan-400 mt-0.5" />
                      <div>
                        <p className="text-white">{addr.street}</p>
                        <p className="text-slate-400 text-sm">{addr.city}, {addr.state}</p>
                        {addr.isDefault && (
                          <span className="inline-block mt-2 px-2 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded">
                            Predeterminada
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-center py-4">No tienes direcciones guardadas</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
