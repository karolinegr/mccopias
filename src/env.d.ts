// Só o que o projeto usa do ambiente da Cloudflare (o binding vem do wrangler.jsonc)
interface StoredFile {
  size: number;
  customMetadata?: Record<string, string>;
}

declare module "cloudflare:workers" {
  export const env: {
    ARQUIVOS?: {
      head(key: string): Promise<StoredFile | null>;
      get(key: string): Promise<(StoredFile & { body: ReadableStream }) | null>;
      put(key: string, value: ReadableStream, options?: { customMetadata?: Record<string, string> }): Promise<StoredFile>;
    };
  };
}

// Fluxo com tamanho fixo: o R2 exige saber o tamanho, e bytes a mais ou a menos dão erro
declare class FixedLengthStream extends TransformStream<Uint8Array, Uint8Array> {
  constructor(length: number);
}
