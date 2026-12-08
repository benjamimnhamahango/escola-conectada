// emailService.js
const nodemailer = require('nodemailer');

let transporter = null;

function initEmail() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('⚠️  Email não configurado (EMAIL_USER/EMAIL_PASS em falta). Notificações por email desativadas.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  console.log('✅ Serviço de email configurado:', process.env.EMAIL_USER);
  return transporter;
}

async function enviarEmail(destinatario, assunto, corpoHtml) {
  if (!transporter) {
    console.log('📧 [simulado] Para:', destinatario, '| Assunto:', assunto);
    return { simulado: true };
  }

  if (!destinatario || !destinatario.includes('@')) {
    console.log('📧 [email inválido]', destinatario);
    return { erro: 'Email inválido' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Escola Conectada" <${process.env.EMAIL_USER}>`, // ← NOME FORÇADO
      to: destinatario,
      subject: assunto,
      html: corpoHtml
    });
    console.log('✅ Email enviado para', destinatario, '| ID:', info.messageId);
    return { sucesso: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Erro ao enviar email para', destinatario, ':', error.message);
    return { erro: error.message };
  }
}

// ===== TEMPLATE: NOVO TPC =====
function templateTPC(nomeAluno, tituloTpc, disciplina, dataEntrega) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #1a2a6c, #2563eb); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">📚 Novo TPC</h1>
        <p style="margin: 5px 0 0 0; font-size: 13px; opacity: 0.9;">Escola Conectada</p>
      </div>
      <div style="background: white; padding: 24px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 15px; color: #1e293b;">Olá, <strong>${nomeAluno}</strong>!</p>
        <p style="font-size: 14px; color: #475569;">Foi lançado um novo TPC na plataforma <strong>Escola Conectada</strong>.</p>
        <div style="background: #f1f5f9; padding: 16px; border-left: 4px solid #2563eb; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0 0 8px 0;"><strong>📝 Título:</strong> ${tituloTpc}</p>
          <p style="margin: 0 0 8px 0;"><strong>📖 Disciplina:</strong> ${disciplina}</p>
          <p style="margin: 0;"><strong>📅 Data de Entrega:</strong> ${dataEntrega}</p>
        </div>
        <p style="font-size: 13px; color: #64748b;">Acede à plataforma para ver os detalhes completos e marcar como entregue.</p>
        <a href="https://escola-conectada-ocv3.onrender.com" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 16px;">Abrir Escola Conectada</a>
        <p style="font-size: 11px; color: #94a3b8; margin-top: 30px; text-align: center;">Este email foi enviado automaticamente pela plataforma Escola Conectada.</p>
      </div>
    </div>
  `;
}

// ===== TEMPLATE: FALTA =====
function templateFalta(nomeAluno, nomeEncarregado, disciplina, data) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">⚠️ Falta Registada</h1>
        <p style="margin: 5px 0 0 0; font-size: 13px; opacity: 0.9;">Escola Conectada</p>
      </div>
      <div style="background: white; padding: 24px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 15px; color: #1e293b;">Olá, <strong>${nomeEncarregado}</strong>,</p>
        <p style="font-size: 14px; color: #475569;">Informamos que o(a) seu(sua) educando(a) faltou a uma aula na <strong>Escola Conectada</strong>.</p>
        <div style="background: #fef2f2; padding: 16px; border-left: 4px solid #dc2626; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0 0 8px 0;"><strong>👤 Aluno(a):</strong> ${nomeAluno}</p>
          <p style="margin: 0 0 8px 0;"><strong>📖 Disciplina:</strong> ${disciplina || 'N/A'}</p>
          <p style="margin: 0;"><strong>📅 Data:</strong> ${data}</p>
        </div>
        <p style="font-size: 13px; color: #64748b;">Recomendamos que contacte a escola caso a falta não seja justificada.</p>
        <a href="https://escola-conectada-ocv3.onrender.com" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 16px;">Ver na Escola Conectada</a>
        <p style="font-size: 11px; color: #94a3b8; margin-top: 30px; text-align: center;">Este email foi enviado automaticamente pela plataforma Escola Conectada.</p>
      </div>
    </div>
  `;
}

// ===== TEMPLATE: NOTAS LANÇADAS =====
function templateNota(nomeAluno, disciplina, trimestre, ACS1, ACS2, AT, media) {
  const valor = (v) => (v !== null && v !== undefined && v !== '') ? v : '-';
  const corMedia = (media !== null && media >= 10) ? '#16a34a' : '#dc2626';

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #1a2a6c, #2563eb); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">📊 Notas Lançadas</h1>
        <p style="margin: 5px 0 0 0; font-size: 13px; opacity: 0.9;">Escola Conectada</p>
      </div>
      <div style="background: white; padding: 24px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 15px; color: #1e293b;">Olá, <strong>${nomeAluno}</strong>!</p>
        <p style="font-size: 14px; color: #475569;">As notas do <strong>${trimestre}º Trimestre</strong> da disciplina de <strong>${disciplina}</strong> foram lançadas.</p>
        
        <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0;"><strong>ACS1 (30%)</strong></td>
              <td style="text-align: right; padding: 8px 0;">${valor(ACS1)} valores</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0;"><strong>ACS2 (30%)</strong></td>
              <td style="text-align: right; padding: 8px 0;">${valor(ACS2)} valores</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0;"><strong>AT (40%)</strong></td>
              <td style="text-align: right; padding: 8px 0;">${valor(AT)} valores</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; font-size: 16px;"><strong>🎯 Média Final</strong></td>
              <td style="text-align: right; padding: 12px 0; font-size: 18px; font-weight: bold; color: ${corMedia};">${valor(media)} valores</td>
            </tr>
          </table>
        </div>
        
        <p style="font-size: 13px; color: #64748b;">Acede à plataforma para ver todas as notas e o histórico completo.</p>
        <a href="https://escola-conectada-ocv3.onrender.com" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 16px;">Ver na Plataforma</a>
        <p style="font-size: 11px; color: #94a3b8; margin-top: 30px; text-align: center;">Este email foi enviado automaticamente pela plataforma Escola Conectada.</p>
      </div>
    </div>
  `;
}

module.exports = { initEmail, enviarEmail, templateTPC, templateFalta, templateNota };