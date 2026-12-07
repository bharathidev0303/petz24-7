/**
 * GuavaSure partner embed (OTP flow — no backend JWT).
 * Partner link: https://chat.guavasure.com?partner=...
 */
export const GUAVASURE_CONFIG = {
  PARTNER_ID: '6ae3057e90c789e4884d7e82',
  EMBED_ORIGIN: 'https://embed.guavasure.com',
  /** Use 'sandbox' for testing; null / omit for production. */
  ENVIRONMENT: null,
};

export const getGuavaSurePartnerId = () => String(GUAVASURE_CONFIG.PARTNER_ID || '').trim();

export const isGuavaSureConfigured = () => Boolean(getGuavaSurePartnerId());

export const getGuavaSureEmbedUrl = () => {
  const partnerId = getGuavaSurePartnerId();
  if (!partnerId) return '';

  const params = new URLSearchParams({
    partner: partnerId,
    platform: 'app-webview',
  });

  const env = GUAVASURE_CONFIG.ENVIRONMENT;
  if (env) {
    params.set('env', env);
  }

  return `${GUAVASURE_CONFIG.EMBED_ORIGIN}?${params.toString()}`;
};

export const isGuavaSureEmbedUrl = url => {
  try {
    const { hostname } = new URL(String(url || ''));
    return hostname === 'embed.guavasure.com' || hostname.endsWith('.guavasure.com');
  } catch {
    return false;
  }
};

/** Razorpay hosts allowed for open-payment URL fallback (GuavaSure bridge security). */
export const isRazorpayPaymentUrl = url => {
  try {
    const parsed = new URL(String(url || ''));
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'rzp.io' ||
      host.endsWith('.rzp.io') ||
      host === 'razorpay.me' ||
      host.endsWith('.razorpay.me') ||
      host === 'razorpay.com' ||
      host.endsWith('.razorpay.com')
    );
  } catch {
    return false;
  }
};
