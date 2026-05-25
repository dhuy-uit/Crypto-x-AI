/**
 * Custom Cryptography Module with PEM parsing/formatting
 * Pure TypeScript implementation of RSA PEM (PKCS#1 / X.509) encoding & decoding.
 */

import { 
  encryptRSA as baseEncryptRSA, 
  decryptRSA as baseDecryptRSA,
  generateRSAKeys as baseGenerateRSAKeys,
  isPrimeBigInt as baseIsPrimeBigInt,
  getSamplePrimes as baseGetSamplePrimes,
  modInverseBigInt as baseModInverseBigInt
} from "./crypto";

// Export standard helper primitives
export const isPrimeBigInt = baseIsPrimeBigInt;
export const getSamplePrimes = baseGetSamplePrimes;
export const generateRSAKeys = baseGenerateRSAKeys;
export const encryptRSA = baseEncryptRSA;
export const decryptRSA = baseDecryptRSA;

/**
 * Encodes Integer helper for BER/DER encoding
 */
function encodeLength(len: number): number[] {
  if (len < 128) {
    return [len];
  }
  const bytes: number[] = [];
  let temp = len;
  while (temp > 0) {
    bytes.unshift(temp & 0xFF);
    temp = temp >> 8;
  }
  return [0x80 | bytes.length, ...bytes];
}

function encodeInteger(hexStr: string): number[] {
  let cleanHex = hexStr;
  if (cleanHex.length % 2 !== 0) {
    cleanHex = "0" + cleanHex;
  }
  let bytes: number[] = [];
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes.push(parseInt(cleanHex.substring(i, i + 2), 16));
  }
  if (bytes[0] & 0x80) {
    bytes.unshift(0x00);
  }
  return [0x02, ...encodeLength(bytes.length), ...bytes];
}

function encodeSequence(contents: number[]): number[] {
  return [0x30, ...encodeLength(contents.length), ...contents];
}

/**
 * Generates standard PKCS#1 RSAPublicKey PEM structure
 * SEQUENCE { INTEGER(n), INTEGER(e) }
 */
export function generatePublicKeyPEM(nStr: string, eStr: string): string {
  try {
    const nHex = BigInt(nStr).toString(16);
    const eHex = BigInt(eStr).toString(16);

    const nEncoded = encodeInteger(nHex);
    const eEncoded = encodeInteger(eHex);
    const seqEncoded = encodeSequence([...nEncoded, ...eEncoded]);

    // Construct base64 encoded binary string
    let binary = "";
    for (const b of seqEncoded) {
      binary += String.fromCharCode(b);
    }
    const base64 = btoa(binary);
    // Line wrap at 64 characters
    const chunked = base64.match(/.{1,64}/g)?.join("\n") || base64;

    return `-----BEGIN RSA PUBLIC KEY-----\n${chunked}\n-----END RSA PUBLIC KEY-----`;
  } catch (err) {
    console.error("Lỗi khi tạo PEM công khai:", err);
    return "";
  }
}

/**
 * Generates standard PKCS#1 RSAPrivateKey PEM structure
 * SEQUENCE { version(0), n, e, d, p, q, dP, dQ, qInv }
 */
export function generatePrivateKeyPEM(nStr: string, eStr: string, dStr: string, pStr: string = "1009", qStr: string = "1223"): string {
  try {
    const nHex = BigInt(nStr).toString(16);
    const eHex = BigInt(eStr).toString(16);
    const dHex = BigInt(dStr).toString(16);
    
    // Fallbacks if P, Q not supplied correctly
    let pVal = BigInt(pStr);
    let qVal = BigInt(qStr);
    if (pVal <= 1n || qVal <= 1n) {
      pVal = 1009n;
      qVal = 1223n;
    }
    const dVal = BigInt(dStr);

    let dP = dVal % (pVal - 1n);
    let dQ = dVal % (qVal - 1n);
    let qInv = 0n;
    try {
      qInv = baseModInverseBigInt(qVal, pVal);
    } catch {
      qInv = 1n; // Mock fallback for incomplete elements
    }

    const ver = [0x02, 0x01, 0x00]; // version INTEGER 0
    const nEnc = encodeInteger(nHex);
    const eEnc = encodeInteger(eHex);
    const dEnc = encodeInteger(dHex);
    const pEnc = encodeInteger(pVal.toString(16));
    const qEnc = encodeInteger(qVal.toString(16));
    const dPEnc = encodeInteger(dP.toString(16));
    const dQEnc = encodeInteger(dQ.toString(16));
    const qInvEnc = encodeInteger(qInv.toString(16));

    const seqRaw = [
      ...ver, ...nEnc, ...eEnc, ...dEnc, ...pEnc, ...qEnc, ...dPEnc, ...dQEnc, ...qInvEnc
    ];
    const seqEncoded = encodeSequence(seqRaw);

    let binary = "";
    for (const b of seqEncoded) {
      binary += String.fromCharCode(b);
    }
    const base64 = btoa(binary);
    const chunked = base64.match(/.{1,64}/g)?.join("\n") || base64;

    return `-----BEGIN RSA PRIVATE KEY-----\n${chunked}\n-----END RSA PRIVATE KEY-----`;
  } catch (err) {
    console.error("Lỗi khi tạo PEM cá nhân:", err);
    return "";
  }
}

/**
 * Decodes RSAPublicKey PEM structure into Modulus (n) and Exponent (e)
 */
export function parsePEMToRSA(pemString: string): { e: string; n: string } {
  const cleanPEM = pemString.trim();
  if (!cleanPEM.includes("BEGIN") || !cleanPEM.includes("END")) {
    throw new Error("Không tìm thấy dòng tiêu đề -----BEGIN ...---");
  }

  const base64 = cleanPEM
    .replace(/-----BEGIN[^-]*-----/, "")
    .replace(/-----END[^-]*-----/, "")
    .replace(/\s+/g, "");
  
  let binaryString: string;
  try {
    binaryString = atob(base64);
  } catch {
    throw new Error("Không phải định dạng Base64 hợp lệ!");
  }

  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  let offset = 0;

  function readTagAndLength(): { tag: number; length: number } {
    if (offset >= bytes.length) {
      throw new Error("Độ dài tệp PEM không hợp lệ hoặc thiếu dữ liệu.");
    }
    const tag = bytes[offset++];
    let length = bytes[offset++];
    if (length & 0x80) {
      const numBytes = length & 0x7F;
      length = 0;
      for (let i = 0; i < numBytes; i++) {
        length = (length << 8) | bytes[offset++];
      }
    }
    return { tag, length };
  }

  // Parse root SEQUENCE
  const root = readTagAndLength();
  if (root.tag !== 0x30) {
    throw new Error("Không đúng định dạng SEQUENCE gốc của mã hóa khóa RSA.");
  }

  let next = readTagAndLength();
  
  if (next.tag === 0x30) {
    // This is likely X.509. Skip this algorithm identifier sequence.
    offset += next.length;
    // Next tag should be BIT STRING
    const bitString = readTagAndLength();
    if (bitString.tag !== 0x03) {
      throw new Error("Định dạng X.509 không hợp lệ, thiếu BIT STRING.");
    }
    // BIT STRING has unused-bits count at first byte
    offset++;
    // Inside BIT STRING should be our sub-SEQUENCE { INTEGER, INTEGER }
    const subSeq = readTagAndLength();
    if (subSeq.tag !== 0x30) {
      throw new Error("Không tìm thấy SEQUENCE RSA con bên trong BIT STRING.");
    }
    next = readTagAndLength();
  }

  if (next.tag !== 0x02) {
    throw new Error("Không tìm thấy thuộc tính Modulus (INTEGER).");
  }

  let nHex = "";
  for (let i = 0; i < next.length; i++) {
    const val = bytes[offset++];
    if (i === 0 && val === 0) continue; // Skip leading signed bit padding
    nHex += val.toString(16).padStart(2, "0");
  }
  const nVal = BigInt("0x" + nHex);

  const tagE = readTagAndLength();
  if (tagE.tag !== 0x02) {
    throw new Error("Không tìm thấy thuộc tính Public Exponent e (INTEGER).");
  }

  let eHex = "";
  for (let i = 0; i < tagE.length; i++) {
    const val = bytes[offset++];
    if (i === 0 && val === 0) continue;
    eHex += val.toString(16).padStart(2, "0");
  }
  const eVal = BigInt("0x" + eHex);

  return {
    n: nVal.toString(),
    e: eVal.toString(),
  };
}

/**
 * Decodes RSAPrivateKey PEM structure into Modulus (n) and Exponent (d)
 */
export function parsePrivatePEMToRSA(pemString: string): { d: string; n: string } {
  const cleanPEM = pemString.trim();
  if (!cleanPEM.includes("BEGIN") || !cleanPEM.includes("END")) {
    throw new Error("Khóa PEM không hợp lệ: Không tìm thấy tiêu đề.");
  }

  const base64 = cleanPEM
    .replace(/-----BEGIN[^-]*-----/, "")
    .replace(/-----END[^-]*-----/, "")
    .replace(/\s+/g, "");
  
  let binaryString: string;
  try {
    binaryString = atob(base64);
  } catch {
    throw new Error("Mật mã Base64 không hợp lý.");
  }

  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  let offset = 0;

  function readTagAndLength(): { tag: number; length: number } {
    if (offset >= bytes.length) {
      throw new Error("Hết byte kiểm tra: PEM bị cắt khúc.");
    }
    const tag = bytes[offset++];
    let length = bytes[offset++];
    if (length & 0x80) {
      const numBytes = length & 0x7F;
      length = 0;
      for (let i = 0; i < numBytes; i++) {
        length = (length << 8) | bytes[offset++];
      }
    }
    return { tag, length };
  }

  // Root SEQUENCE
  const root = readTagAndLength();
  if (root.tag !== 0x30) {
    throw new Error("Không phải định dạng SEQUENCE gốc PKCS#1.");
  }

  // Version INTEGER
  const version = readTagAndLength();
  if (version.tag !== 0x02) {
    throw new Error("Không tìm thấy phiên bản INTEGER.");
  }
  offset += version.length; // Skip version bytes

  // Modulus
  const modulus = readTagAndLength();
  if (modulus.tag !== 0x02) {
    throw new Error("Lỗi đọc Modulus.");
  }
  let nHex = "";
  for (let i = 0; i < modulus.length; i++) {
    const val = bytes[offset++];
    if (i === 0 && val === 0) continue;
    nHex += val.toString(16).padStart(2, "0");
  }
  const nVal = BigInt("0x" + nHex);

  // Public Exponent (e)
  const pubExp = readTagAndLength();
  if (pubExp.tag !== 0x02) {
    throw new Error("Lỗi đọc Public Exponent.");
  }
  offset += pubExp.length; // Skip e

  // Private Exponent (d)
  const privExp = readTagAndLength();
  if (privExp.tag !== 0x02) {
    throw new Error("Lỗi đọc Private Exponent d.");
  }
  let dHex = "";
  for (let i = 0; i < privExp.length; i++) {
    const val = bytes[offset++];
    if (i === 0 && val === 0) continue;
    dHex += val.toString(16).padStart(2, "0");
  }
  const dVal = BigInt("0x" + dHex);

  return {
    n: nVal.toString(),
    d: dVal.toString(),
  };
}
