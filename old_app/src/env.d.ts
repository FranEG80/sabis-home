/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_PHONE?: string;
  readonly PUBLIC_EMAIL?: string;
  readonly PUBLIC_WHATSAPP?: string;
  readonly PUBLIC_LEGAL_NAME?: string;
  readonly PUBLIC_LEGAL_ID?: string;
  readonly PUBLIC_LEGAL_ADDRESS?: string;
  readonly PUBLIC_LEGAL_EMAIL?: string;
  readonly PUBLIC_LAUNCH_READY?: string;
  readonly PUBLIC_CONTENT_APPROVED?: string;
  readonly PUBLIC_LEGAL_PAGES_APPROVED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
