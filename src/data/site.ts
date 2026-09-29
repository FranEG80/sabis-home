const env = import.meta.env;

const phone = (env.PUBLIC_PHONE ?? '').trim();
const email = (env.PUBLIC_EMAIL ?? '').trim();
const whatsapp = (env.PUBLIC_WHATSAPP ?? '').replace(/\D/g, '');
const legalName = (env.PUBLIC_LEGAL_NAME ?? '').trim();
const legalId = (env.PUBLIC_LEGAL_ID ?? '').trim();
const legalAddress = (env.PUBLIC_LEGAL_ADDRESS ?? '').trim();
const legalEmail = (env.PUBLIC_LEGAL_EMAIL ?? '').trim();

const hasContactChannel = Boolean(phone || email || whatsapp);
const hasLegalIdentity = Boolean(legalName && legalId && legalAddress && legalEmail);

export const site = {
  name: 'Sabis Home',
  url: 'https://sabis.pro',
  launchReady:
    env.PUBLIC_LAUNCH_READY === 'true' &&
    env.PUBLIC_CONTENT_APPROVED === 'true' &&
    env.PUBLIC_LEGAL_PAGES_APPROVED === 'true' &&
    hasContactChannel &&
    hasLegalIdentity,
  phone,
  email,
  whatsapp,
  legalName,
  legalId,
  legalAddress,
  legalEmail,
};

export function phoneHref(value = site.phone): string | undefined {
  const digits = value.replace(/[^\d+]/g, '');
  return digits ? 'tel:' + digits : undefined;
}

export function whatsappHref(): string | undefined {
  return site.whatsapp ? 'https://wa.me/' + site.whatsapp : undefined;
}
