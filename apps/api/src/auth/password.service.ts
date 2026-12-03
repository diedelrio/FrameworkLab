import { Injectable } from '@nestjs/common';
import { hash, verify, Algorithm } from '@node-rs/argon2';

/**
 * Argon2id con parametros alineados a las recomendaciones de OWASP
 * (19 MiB de memoria, 2 iteraciones, paralelismo 1).
 */
const OPTIONS = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class PasswordService {
  hash(plain: string): Promise<string> {
    return hash(plain, OPTIONS);
  }

  async verify(digest: string, plain: string): Promise<boolean> {
    try {
      return await verify(digest, plain, OPTIONS);
    } catch {
      // Hash corrupto o de otro algoritmo: se trata como credencial invalida.
      return false;
    }
  }
}
