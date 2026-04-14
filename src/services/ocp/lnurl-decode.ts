import { bech32 } from '@scure/base';

// Decodes an LNURL bech32 string to the original URL (LUD-01).
// Validates that the decoded URL is https:// or an .onion http:// link.
export function decodeLnurl(lnurl: string): string {
  const decoded = bech32.decodeToBytes(lnurl.toLowerCase());
  const url = Buffer.from(decoded.bytes).toString('utf8');

  // LUD-01: only https:// clearnet or http:// .onion links are valid
  const isHttps = url.startsWith('https://');
  const isOnion = url.startsWith('http://') && url.includes('.onion');
  if (!isHttps && !isOnion) {
    throw new Error(`Invalid LNURL: must be https or onion, got ${url.substring(0, 30)}`);
  }

  return url;
}
