import { Controller, Post, Body } from '@nestjs/common';
import { MailService } from '../mail/mail.service';

@Controller('contact')
export class ContactController {
  constructor(private mailService: MailService) {}

  @Post()
  async sendContact(@Body() body: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    await this.mailService.sendContactEmail(body);
    return { message: 'Message envoyé avec succès' };
  }
}