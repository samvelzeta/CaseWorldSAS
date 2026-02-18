const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const templates = {
  verification: (data) => ({
    subject: 'Verifica tu cuenta - CaseWorld',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #196fc2;">¡Bienvenido a CaseWorld, ${data.firstName}!</h1>
        <p>Gracias por registrarte. Para activar tu cuenta, usa el siguiente código de verificación:</p>
        <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #196fc2; margin: 20px 0;">
          ${data.verificationCode}
        </div>
        <p>Este código expira en 24 horas.</p>
        <p>Si no solicitaste esta cuenta, ignora este email.</p>
      </div>
    `
  }),
  
  'reset-password': (data) => ({
    subject: 'Recuperar contraseña - CaseWorld',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #196fc2;">Recuperar contraseña</h1>
        <p>Hola ${data.firstName},</p>
        <p>Recibimos una solicitud para resetear tu contraseña. Haz clic en el siguiente enlace:</p>
        <a href="${data.resetUrl}" style="display: inline-block; background: #196fc2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">Resetear contraseña</a>
        <p>Este enlace expira en 1 hora.</p>
        <p>Si no solicitaste esto, ignora este email.</p>
      </div>
    `
  }),
  
  'order-confirmation': (data) => ({
    subject: `Pedido confirmado #${data.orderNumber} - CaseWorld`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #196fc2;">¡Pedido confirmado!</h1>
        <p>Hola ${data.firstName},</p>
        <p>Tu pedido <strong>#${data.orderNumber}</strong> ha sido confirmado.</p>
        <p>Total: $${data.total.toLocaleString()}</p>
        <p>Estado: ${data.status}</p>
        <p>Puedes seguir tu pedido en: <a href="${data.trackingUrl}">Seguir pedido</a></p>
      </div>
    `
  }),
  
  'order-status': (data) => ({
    subject: `Actualización de pedido #${data.orderNumber} - CaseWorld`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #196fc2;">Actualización de tu pedido</h1>
        <p>Hola ${data.firstName},</p>
        <p>Tu pedido <strong>#${data.orderNumber}</strong> ha cambiado de estado:</p>
        <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 18px; margin: 20px 0;">
          ${data.status}
        </div>
        <p>${data.message || ''}</p>
        <p><a href="${data.trackingUrl}" style="color: #196fc2;">Ver detalles del pedido</a></p>
      </div>
    `
  }),
  
  'cart-abandoned': (data) => ({
    subject: '¿Olvidaste algo? - CaseWorld',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #196fc2;">¿Olvidaste algo?</h1>
        <p>Hola ${data.firstName},</p>
        <p>Vimos que dejaste productos en tu carrito. ¡No te quedes sin ellos!</p>
        <a href="${data.cartUrl}" style="display: inline-block; background: #196fc2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">Ver carrito</a>
        ${data.discount ? `<p>Usa el código <strong>${data.discount}</strong> para obtener un descuento especial.</p>` : ''}
      </div>
    `
  })
};

exports.sendEmail = async ({ to, subject, template, data }) => {
  try {
    const templateData = templates[template](data);
    
    const info = await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'CaseWorld'}" <${process.env.FROM_EMAIL || 'noreply@caseworld.com'}>`,
      to,
      subject: templateData.subject,
      html: templateData.html
    });
    
    console.log('Email enviado:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error enviando email:', error);
    throw error;
  }
};
