import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleService } from './google.service';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  controllers: [AuthController],
  providers: [AuthService, GoogleService, PasswordService, TokenService, JwtAuthGuard],
  // TokenService y JwtAuthGuard se exportan para que cualquier otro modulo
  // pueda proteger sus rutas con la misma sesion.
  exports: [AuthService, TokenService, JwtAuthGuard],
})
export class AuthModule {}
