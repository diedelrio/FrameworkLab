import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { configuration, type AppConfig } from './configuration';

/** Token de inyeccion para la configuracion ya validada y tipada. */
export const APP_CONFIG = Symbol('APP_CONFIG');

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // El .env vive en la raiz del monorepo para no duplicar secretos.
      envFilePath: ['../../.env', '.env'],
    }),
  ],
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: (): AppConfig => configuration(),
    },
  ],
  exports: [APP_CONFIG],
})
export class AppConfigModule {}
