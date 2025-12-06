import { Controller, Get, Post, Body, Query, Res, HttpStatus, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { WhatsappService } from './whatsapp.service';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('whatsapp')
export class WhatsappController {
  private readonly verifyToken: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly whatsappService: WhatsappService,
  ) {
    this.verifyToken = this.configService.get<string>('WHATSAPP_VERIFY_TOKEN');
  }

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.challenge') challenge: string,
    @Query('hub.verify_token') token: string,
    @Res() res: Response,
  ) {
    if (mode === 'subscribe' && token === this.verifyToken) {
      console.log('Webhook verificado com sucesso!');
      res.status(HttpStatus.OK).send(challenge);
    } else {
      console.error('Falha na verificação do Webhook. Tokens não correspondem.');
      throw new ForbiddenException('Falha na verificação do Webhook');
    }
  }

  @Post('webhook')
  async handleMessage(@Body() body: any, @Res() res: Response) {
    console.log('Webhook recebido:');
    console.log(JSON.stringify(body, null, 2));

    // Verifica se é uma notificação de mensagem de um usuário
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    // Se for uma mensagem de texto, e não uma notificação de status
    if (message && message.type === 'text') {
      const from = message.from;
      const replyMessage =
        'Olá! Bem-vindo ao nosso atendimento. Para fazer seu pedido, acesse nosso cardápio online: http://localhost:3002';
      
      console.log(`Enviando resposta para ${from}`);
      await this.whatsappService.sendMessage(from, replyMessage);
    }

    res.status(HttpStatus.OK).send();
  }

  @Post('send-message')
  async sendMessage(@Body() sendMessageDto: SendMessageDto) {
    try {
      await this.whatsappService.sendMessage(
        sendMessageDto.to,
        sendMessageDto.text,
      );
      return { success: true, message: 'Mensagem enviada.' };
    } catch (error) {
      throw new InternalServerErrorException('Falha ao enviar a mensagem via WhatsApp.');
    }
  }
}