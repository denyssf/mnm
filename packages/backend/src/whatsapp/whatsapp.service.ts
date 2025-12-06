import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WhatsappService {
  private readonly accessToken: string;
  private readonly phoneNumberId: string;
  private readonly logger = new Logger(WhatsappService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.accessToken = this.configService.get<string>('WHATSAPP_ACCESS_TOKEN');
    this.phoneNumberId = this.configService.get<string>(
      'WHATSAPP_PHONE_NUMBER_ID',
    );
  }

  async sendMessage(to: string, text: string) {
    const url = `https://graph.facebook.com/v20.0/${this.phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      to: to,
      text: {
        body: text,
      },
    };

    try {
      await firstValueFrom(
        this.httpService.post(url, payload, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }),
      );
      this.logger.log(`Mensagem enviada com sucesso para ${to}`);
    } catch (error) {
      this.logger.error(`Falha ao enviar mensagem para ${to}`, error.response?.data || error.message);
      throw error;
    }
  }
}