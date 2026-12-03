import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

/** Regla compartida entre registro y restablecimiento. */
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const PASSWORD_MESSAGE =
  'La contrasena debe tener al menos 8 caracteres, incluyendo una letra y un numero.';

export class RegisterDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduce un correo valido.' })
  @MaxLength(254)
  email!: string;

  @IsString()
  @MaxLength(128, { message: 'La contrasena no puede superar los 128 caracteres.' })
  @Matches(PASSWORD_RULE, { message: PASSWORD_MESSAGE })
  password!: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @MinLength(1)
  @MaxLength(80)
  name?: string;
}

export class LoginDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduce un correo valido.' })
  @MaxLength(254)
  email!: string;

  @IsString()
  @MaxLength(128)
  @MinLength(1, { message: 'Escribe tu contrasena.' })
  password!: string;
}

export class ForgotPasswordDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduce un correo valido.' })
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(10, { message: 'El enlace de recuperacion no es valido.' })
  token!: string;

  @IsString()
  @MaxLength(128, { message: 'La contrasena no puede superar los 128 caracteres.' })
  @Matches(PASSWORD_RULE, { message: PASSWORD_MESSAGE })
  password!: string;
}
