import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { skapaApp, type Beroenden } from '../../src/app';

export type Testserver = {
  basUrl: string;
  anropa<T = unknown>(
    metod: string,
    sokvag: string,
    data?: unknown,
  ): Promise<{ status: number; svar: T }>;
  stang(): Promise<void>;
};

export async function startaTestserver(beroenden: Beroenden = {}): Promise<Testserver> {
  const server = createServer(skapaApp(beroenden));

  await new Promise<void>((klart, misslyckades) => {
    server.once('error', misslyckades);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', misslyckades);
      klart();
    });
  });

  const { port } = server.address() as AddressInfo;
  const basUrl = `http://127.0.0.1:${port}`;

  return {
    basUrl,
    async anropa<T = unknown>(metod: string, sokvag: string, data?: unknown) {
      const svar = await fetch(new URL(sokvag, basUrl), {
        method: metod,
        headers: data === undefined ? undefined : { 'content-type': 'application/json' },
        body: data === undefined ? undefined : JSON.stringify(data),
      });
      return { status: svar.status, svar: (await svar.json()) as T };
    },
    stang: () =>
      new Promise<void>((klart, misslyckades) => {
        if (!server.listening) {
          klart();
          return;
        }

        server.close((fel) => {
          if (fel) misslyckades(fel);
          else klart();
        });
      }),
  };
}
