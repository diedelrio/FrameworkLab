// Utilidades
export { cn } from './lib/cn';

// Primitivos
export { Alert, type AlertProps, type AlertTone } from './components/Alert';
export {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from './components/Button';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { Divider, type DividerProps } from './components/Divider';
export {
  GlassCard,
  type GlassCardProps,
  type GlassIntensity,
} from './components/GlassCard';
export { GoogleButton, type GoogleButtonProps } from './components/GoogleButton';
export { Field, Input, type FieldProps, type InputProps } from './components/Input';
export {
  PasswordInput,
  type PasswordInputProps,
} from './components/PasswordInput';
export {
  PasswordStrength,
  scorePassword,
  type PasswordStrengthProps,
  type StrengthResult,
} from './components/PasswordStrength';
export { Spinner, type SpinnerProps } from './components/Spinner';

// Composiciones
export { AuthLayout, type AuthLayoutProps } from './components/AuthLayout';

// Formularios de autenticacion listos para conectar a la API
export {
  ForgotPasswordForm,
  type ForgotPasswordFormProps,
  type ForgotPasswordValues,
} from './auth/ForgotPasswordForm';
export { LoginForm, type LoginFormProps, type LoginValues } from './auth/LoginForm';
export {
  RegisterForm,
  type RegisterFormProps,
  type RegisterValues,
} from './auth/RegisterForm';
export {
  ResetPasswordForm,
  type ResetPasswordFormProps,
  type ResetPasswordValues,
} from './auth/ResetPasswordForm';
export { type AuthFormBaseProps, type LinkLike } from './auth/shared';
