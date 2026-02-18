const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendEmail } = require('../services/email.service');

const JWT_SECRET = process.env.JWT_SECRET || 'caseworld-secret-key';
const JWT_EXPIRES_IN = '15m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

// Generar tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
  return { accessToken, refreshToken };
};

// Registro
exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;
    
    // Verificar si el usuario existe
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }
    
    // Crear código de verificación
    const verificationCode = crypto.randomInt(100000, 999999).toString();
    
    // Crear usuario
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      phone,
      verificationCode,
      verificationExpires: Date.now() + 24 * 60 * 60 * 1000 // 24 horas
    });
    
    await user.save();
    
    // Enviar email de verificación
    await sendEmail({
      to: email,
      subject: 'Verifica tu cuenta - CaseWorld',
      template: 'verification',
      data: { firstName, verificationCode }
    });
    
    res.status(201).json({
      message: 'Usuario creado. Revisa tu email para verificar tu cuenta.',
      userId: user._id
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};

// Verificar email
exports.verifyEmail = async (req, res) => {
  try {
    const { userId, code } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: 'El usuario ya está verificado' });
    }
    
    if (user.verificationCode !== code) {
      return res.status(400).json({ message: 'Código de verificación incorrecto' });
    }
    
    if (user.verificationExpires < Date.now()) {
      return res.status(400).json({ message: 'El código ha expirado' });
    }
    
    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationExpires = undefined;
    await user.save();
    
    // Generar tokens
    const tokens = generateTokens(user._id);
    
    res.json({
      message: 'Cuenta verificada exitosamente',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      },
      ...tokens
    });
  } catch (error) {
    console.error('Error en verificación:', error);
    res.status(500).json({ message: 'Error al verificar cuenta' });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }
    
    // Verificar si está bloqueado
    if (user.isLocked()) {
      return res.status(423).json({ 
        message: 'Cuenta bloqueada temporalmente. Intenta más tarde.' 
      });
    }
    
    // Verificar password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      await user.incLoginAttempts();
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }
    
    // Verificar si está verificado
    if (!user.isVerified) {
      return res.status(403).json({ 
        message: 'Cuenta no verificada. Revisa tu email.',
        needsVerification: true,
        userId: user._id
      });
    }
    
    // Resetear intentos de login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    await user.save();
    
    // Generar tokens
    const tokens = generateTokens(user._id);
    
    res.json({
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar
      },
      ...tokens
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error al iniciar sesión' });
  }
};

// Refresh token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token requerido' });
    }
    
    const decoded = jwt.verify(refreshToken, JWT_SECRET);
    const tokens = generateTokens(decoded.userId);
    
    res.json(tokens);
  } catch (error) {
    res.status(401).json({ message: 'Refresh token inválido' });
  }
};

// Recuperar contraseña
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hora
    await user.save();
    
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    await sendEmail({
      to: email,
      subject: 'Recuperar contraseña - CaseWorld',
      template: 'reset-password',
      data: { firstName: user.firstName, resetUrl }
    });
    
    res.json({ message: 'Revisa tu email para recuperar tu contraseña' });
  } catch (error) {
    console.error('Error en forgot password:', error);
    res.status(500).json({ message: 'Error al procesar solicitud' });
  }
};

// Resetear contraseña
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Token inválido o expirado' });
    }
    
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    res.json({ message: 'Contraseña actualizada exitosamente' });
  } catch (error) {
    console.error('Error en reset password:', error);
    res.status(500).json({ message: 'Error al resetear contraseña' });
  }
};

// Obtener usuario actual
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuario' });
  }
};
