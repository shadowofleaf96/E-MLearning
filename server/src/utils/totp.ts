import {
  Base32EncodeOptions,
  Base32Plugin,
  HashAlgorithm,
  generateSecret as coreGenerateSecret,
} from '@otplib/core';
import { crypto as nodeCrypto } from '@otplib/plugin-crypto-node';
import { generate as totpGenerate, verify as totpVerify } from '@otplib/totp';
import { generateTOTP as generateTOTPUri } from '@otplib/uri';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * Pure CommonJS RFC 4648 Base32 plugin for @otplib/core to avoid ESM-only @scure/base.
 */
const base32Plugin: Base32Plugin = {
  name: 'rfc4648',
  encode(data: Uint8Array, options: Base32EncodeOptions = {}): string {
    const { padding = false } = options;
    let output = '';
    let buffer = 0;
    let bitsLeft = 0;

    for (let i = 0; i < data.length; i++) {
      buffer = (buffer << 8) | data[i];
      bitsLeft += 8;
      while (bitsLeft >= 5) {
        output += BASE32_ALPHABET[(buffer >>> (bitsLeft - 5)) & 0x1f];
        bitsLeft -= 5;
      }
    }

    if (bitsLeft > 0) {
      output += BASE32_ALPHABET[(buffer << (5 - bitsLeft)) & 0x1f];
    }

    if (padding) {
      const remainder = output.length % 8;
      if (remainder !== 0) {
        output += '='.repeat(8 - remainder);
      }
    }

    return output;
  },
  decode(str: string): Uint8Array {
    const cleaned = str.toUpperCase().replace(/=+$/, '');
    const bytes: number[] = [];
    let buffer = 0;
    let bitsLeft = 0;

    for (let i = 0; i < cleaned.length; i++) {
      const value = BASE32_ALPHABET.indexOf(cleaned[i]);
      if (value === -1) {
        throw new Error(`Invalid Base32 character: ${cleaned[i]}`);
      }
      buffer = (buffer << 5) | value;
      bitsLeft += 5;
      if (bitsLeft >= 8) {
        bytes.push((buffer >>> (bitsLeft - 8)) & 0xff);
        bitsLeft -= 8;
      }
    }

    return new Uint8Array(bytes);
  },
};

export function generateSecret(options?: { length?: number }): string {
  return coreGenerateSecret({
    crypto: nodeCrypto,
    base32: base32Plugin,
    length: options?.length ?? 20,
  });
}

export function generateURI(options: {
  issuer?: string;
  label: string;
  secret: string;
  algorithm?: HashAlgorithm;
  digits?: number;
  period?: number;
}): string {
  return generateTOTPUri(options);
}

export function generate(options: {
  secret: string;
  algorithm?: HashAlgorithm;
  digits?: number;
  period?: number;
  epoch?: number;
}): Promise<string> {
  return totpGenerate({
    ...options,
    crypto: nodeCrypto,
    base32: base32Plugin,
  });
}

export function verify(options: {
  token: string;
  secret: string;
  algorithm?: HashAlgorithm;
  digits?: number;
  period?: number;
  epoch?: number;
  epochTolerance?: number | [number, number];
}) {
  return totpVerify({
    ...options,
    crypto: nodeCrypto,
    base32: base32Plugin,
  });
}
