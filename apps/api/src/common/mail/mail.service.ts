import { Inject, Injectable, Logger } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { APP_CONFIG } from '../../config/config.module';
import type { AppConfig } from '../../config/configuration';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    const { mail } = config;
    this.from = mail.from;
    this.transporter = createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.secure,
      auth: mail.user ? { user: mail.user, pass: mail.password } : undefined,
    });
  }

  async sendPasswordReset(to: string, resetUrl: string, name?: string | null): Promise<void> {
    const saludo = name ? `Hola ${name},` : 'Hola,';
    await this.send({
      to,
      subject: 'Restablece tu contrasena',
      text: [
        saludo,
        '',
        'Recibimos una solicitud para restablecer tu contrasena.',
        'Abre este enlace para elegir una nueva (caduca en 1 hora):',
        resetUrl,
        '',
        'Si no fuiste tu, puedes ignorar este correo: tu contrasena no cambiara.',
      ].join('\n'),
      html: this.layout(
        'Restablece tu contrasena',
        `
        <p style="margin:0 0 16px">${saludo}</p>
        <p style="margin:0 0 24px">Recibimos una solicitud para restablecer tu contrasena. El enlace caduca en <strong>1 hora</strong>.</p>
        <p style="margin:0 0 28px">
          <a href="${resetUrl}" style="display:inline-block;padding:14px 28px;border-radius:14px;background:#B4744A;color:#FFF8F1;text-decoration:none;font-weight:600">Elegir nueva contrasena</a>
        </p>
        <p style="margin:0 0 8px;font-size:13px;color:#7A6A5D">Si el boton no funciona, copia esta direccion en tu navegador:</p>
        <p style="margin:0 0 24px;font-size:13px;word-break:break-all;color:#7A6A5D">${resetUrl}</p>
        <p style="margin:0;font-size:13px;color:#7A6A5D">Si no fuiste tu, ignora este correo: tu contrasena no cambiara.</p>
        `,
      ),
    });
  }

  async sendPasswordChanged(to: string, name?: string | null): Promise<void> {
    const saludo = name ? `Hola ${name},` : 'Hola,';
    await this.send({
      to,
      subject: 'Tu contrasena fue actualizada',
      text: `${saludo}\n\nTu contrasena se actualizo correctamente y se cerraron todas tus sesiones.\nSi no fuiste tu, restablecela de inmediato.`,
      html: this.layout(
        'Contrasena actualizada',
        `
        <p style="margin:0 0 16px">${saludo}</p>
        <p style="margin:0 0 16px">Tu contrasena se actualizo correctamente. Por seguridad cerramos todas las sesiones abiertas.</p>
        <p style="margin:0;font-size:13px;color:#7A6A5D">Si no fuiste tu, restablece tu contrasena de inmediato.</p>
        `,
      ),
    });
  }

  private async send(options: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({ from: this.from, ...options });
    } catch (error) {
      // Un fallo de correo no debe romper el flujo de la peticion ni revelar
      // al cliente si la direccion existe.
      this.logger.error(`No se pudo enviar el correo a ${options.to}`, error as Error);
    }
  }

  private layout(title: string, body: string): string {
    return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:32px 16px;background:#F5EFE7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3A322C">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto">
      <tr>
        <td style="background:#FFFDFA;border:1px solid #E7DCCF;border-radius:24px;padding:40px 32px">
          <h1 style="margin:0 0 24px;font-size:22px;font-weight:600;color:#3A322C">${title}</h1>
          ${body}
        </td>
      </tr>
      <tr>
        <td style="padding:20px 8px;text-align:center;font-size:12px;color:#9A8A7B">FrameworkLab</td>
      </tr>
    </table>
  </body>
</html>`;
  }
}
