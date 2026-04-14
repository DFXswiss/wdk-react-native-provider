import { decodeLnurl } from './lnurl-decode';
import type { OcpDetection } from './types';

// Detects whether a scanned QR string contains an LNURL that could be
// an OpenCryptoPay payment link. Follows LUD-01 detection rules.
//
// Supported formats:
// - Direct LNURL string: LNURL1...
// - Any URL with a 'lightning' query parameter containing an LNURL
//
// Returns the decoded API URL for further verification via getPaymentDetails().
// The actual OCP check happens when the API response contains standard: "OpenCryptoPay".
export function detectOcp(raw: string): OcpDetection | null {
  const trimmed = raw.trim();

  // Direct LNURL string (LUD-01: can be uppercase or lowercase, not mixed)
  if (/^lnurl1/i.test(trimmed)) {
    try {
      const apiUrl = decodeLnurl(trimmed);
      return { apiUrl, raw: trimmed };
    } catch {
      return null;
    }
  }

  // URL with lightning query parameter (standard LNURL embedding)
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const lightning = url.searchParams.get('lightning');
  if (!lightning) {
    return null;
  }

  try {
    const apiUrl = decodeLnurl(lightning);
    return { apiUrl, raw: trimmed };
  } catch {
    return null;
  }
}
