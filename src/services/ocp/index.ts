import { detectOcp } from './uri-parser';
import type {
  OcpDetection,
  OcpPaymentDetails,
  OcpSubmitResult,
  OcpTransactionDetails,
} from './types';

class OcpService {
  private static instance: OcpService;

  private constructor() {}

  static getInstance(): OcpService {
    if (!OcpService.instance) {
      OcpService.instance = new OcpService();
    }
    return OcpService.instance;
  }

  detect(qrData: string): OcpDetection | null {
    return detectOcp(qrData);
  }

  // Step 2: Fetch payment details from decoded LNURL.
  // Per LUD-01: HTTP status codes have no meaning — always parse body as JSON.
  async getPaymentDetails(
    apiUrl: string,
    timeout?: number
  ): Promise<OcpPaymentDetails> {
    const url = new URL(apiUrl);
    if (timeout !== undefined) {
      url.searchParams.set('timeout', timeout.toString());
    }

    const body = await this.fetchJson(url.toString());

    // Not an OpenCryptoPay response
    if (body.standard !== 'OpenCryptoPay') {
      throw new OcpError(
        'not_ocp',
        `Unsupported LNURL standard: ${body.standard ?? body.tag ?? 'unknown'}`
      );
    }

    // No pending payment (404 body still parsed as JSON per LUD-01)
    if (body.error || body.statusCode === 404) {
      throw new OcpError(
        'no_pending_payment',
        body.message ?? 'No pending payment found'
      );
    }

    return body as OcpPaymentDetails;
  }

  // Step 3: Fetch transaction details for selected method + asset
  async getTransactionDetails(
    callbackUrl: string,
    quoteId: string,
    method: string,
    asset: string
  ): Promise<OcpTransactionDetails> {
    const url = new URL(callbackUrl);
    url.searchParams.set('quote', quoteId);
    url.searchParams.set('method', method);
    url.searchParams.set('asset', asset);

    const body = await this.fetchJson(url.toString());
    return body as OcpTransactionDetails;
  }

  // Steps 2+3 combined (simplified flow)
  async getTransactionDetailsDirect(
    apiUrl: string,
    method: string,
    asset: string
  ): Promise<OcpTransactionDetails> {
    const url = new URL(apiUrl);
    url.searchParams.set('method', method);
    url.searchParams.set('asset', asset);

    const body = await this.fetchJson(url.toString());
    return body as OcpTransactionDetails;
  }

  // Step 4: Submit tx hash after wallet has broadcast the transaction
  async submitTxHash(
    callbackUrl: string,
    quoteId: string,
    paymentId: string,
    method: string,
    txHash: string
  ): Promise<OcpSubmitResult> {
    // TX URL uses quote.payment as path ID, not the payment link ID
    const txUrl = callbackUrl.replace(/\/cb\/.*$/, `/tx/${paymentId}`);
    const url = new URL(txUrl);
    url.searchParams.set('quote', quoteId);
    url.searchParams.set('method', method);
    url.searchParams.set('tx', txHash);

    const body = await this.fetchJson(url.toString());
    return body as OcpSubmitResult;
  }

  // Per LUD-01: always parse response body as JSON, ignore HTTP status codes.
  // Checks for LNURL error responses ({ status: "ERROR", reason: "..." }).
  private async fetchJson(url: string): Promise<any> {
    const response = await fetch(url);

    let body: any;
    try {
      body = await response.json();
    } catch {
      throw new OcpError('invalid_response', 'Failed to parse response as JSON');
    }

    if (body.status === 'ERROR') {
      throw new OcpError('lnurl_error', body.reason ?? 'LNURL service error');
    }

    return body;
  }
}

export class OcpError extends Error {
  public code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'OcpError';
    this.code = code;
  }
}

export const ocpService = OcpService.getInstance();

export { OcpService };
