export interface OcpRecipient {
  name: string;
  address?: {
    street: string;
    houseNumber: string;
    zip: string;
    city: string;
    country: string;
  };
  phone?: string;
  mail?: string;
  website?: string;
  registrationNumber?: string;
  storeType?: string;
  merchantCategory?: string;
  goodsType?: string;
  goodsCategory?: string;
}

export interface OcpTransferAsset {
  asset: string;
  amount: string;
}

export interface OcpTransferMethod {
  method: string;
  minFee: number;
  assets: OcpTransferAsset[];
  available: boolean;
}

export interface OcpQuote {
  id: string;
  expiration: string;
  payment: string;
}

export interface OcpPaymentDetails {
  id: string;
  externalId?: string;
  mode?: string;
  tag?: string;
  callback: string;
  minSendable?: number;
  maxSendable?: number;
  metadata?: string;
  displayName: string;
  standard: string;
  possibleStandards?: string[];
  displayQr?: boolean;
  recipient: OcpRecipient;
  route?: string;
  quote: OcpQuote;
  requestedAmount: {
    asset: string;
    amount: number;
  };
  transferAmounts: OcpTransferMethod[];
}

export interface OcpTransactionDetails {
  expiryDate?: string;
  blockchain?: string;
  uri?: string;
  pr?: string;
  hint?: string;
}

export interface OcpSubmitResult {
  txId?: string;
}

export type OcpStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'paying'
  | 'submitting'
  | 'success'
  | 'error';

export interface OcpDetection {
  apiUrl: string;
  raw: string;
}
