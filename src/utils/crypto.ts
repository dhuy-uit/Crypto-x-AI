/**
 * Custom Cryptography Module
 * Pure TypeScript implementation of Playfair and RSA Ciphers.
 */

// ==========================================
// 1. PLAYFAIR CIPHER IMPLEMENTATION
// ==========================================

export interface PlayfairMatrix {
  grid: string[][];
  positions: Record<string, { r: number; c: number }>;
}

/**
 * Generates a 5x5 Playfair key matrix.
 * Merges 'J' into 'I'.
 */
export function generatePlayfairMatrix(key: string): PlayfairMatrix {
  const normalizedKey = key
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/J/g, "I") // Merge J key into I
    .replace(/[^A-Z]/g, ""); // Keep only A-Z

  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"; // No J
  const used = new Set<string>();
  const elements: string[] = [];

  // Add keys characters
  for (const char of normalizedKey) {
    if (!used.has(char)) {
      used.add(char);
      elements.push(char);
    }
  }

  // Fill up with missing characters
  for (const char of alphabet) {
    if (!used.has(char)) {
      used.add(char);
      elements.push(char);
    }
  }

  // Create 5x5 grid
  const grid: string[][] = [];
  const positions: Record<string, { r: number; c: number }> = {};

  for (let r = 0; r < 5; r++) {
    const row: string[] = [];
    for (let c = 0; c < 5; c++) {
      const char = elements[r * 5 + c];
      row.push(char);
      positions[char] = { r, c };
    }
    grid.push(row);
  }

  return { grid, positions };
}

/**
 * Formats a plain text into valid digestion digraph pairs
 */
export function preparePlayfairText(text: string): string[] {
  const clean = text
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");

  const digraphs: string[] = [];
  let i = 0;

  while (i < clean.length) {
    const char1 = clean[i];
    if (i + 1 < clean.length) {
      const char2 = clean[i + 1];
      if (char1 === char2) {
        digraphs.push(char1 + "X");
        i += 1; // Repeat check on next
      } else {
        digraphs.push(char1 + char2);
        i += 2;
      }
    } else {
      digraphs.push(char1 + "X");
      i += 1;
    }
  }

  return digraphs;
}

/**
 * Encrypt using Playfair Algorithm
 */
export function encryptPlayfair(text: string, key: string): string {
  if (!text) return "";
  const { grid, positions } = generatePlayfairMatrix(key || "KEYWORD");
  const digraphs = preparePlayfairText(text);
  
  const cipherPairs = digraphs.map((pair) => {
    const a = pair[0];
    const b = pair[1];
    const posA = positions[a] || { r: 0, c: 0 };
    const posB = positions[b] || { r: 0, c: 0 };

    let codeA = "";
    let codeB = "";

    if (posA.r === posB.r) {
      // Same row: shift right
      codeA = grid[posA.r][(posA.c + 1) % 5];
      codeB = grid[posB.r][(posB.c + 1) % 5];
    } else if (posA.c === posB.c) {
      // Same col: shift down
      codeA = grid[(posA.r + 1) % 5][posA.c];
      codeB = grid[(posB.r + 1) % 5][posB.c];
    } else {
      // Rectangle swap diagonals
      codeA = grid[posA.r][posB.c];
      codeB = grid[posB.r][posA.c];
    }
    return codeA + codeB;
  });

  return cipherPairs.join(" ");
}

/**
 * Decrypt using Playfair Algorithm
 */
export function decryptPlayfair(ciphertext: string, key: string): string {
  if (!ciphertext) return "";
  const { grid, positions } = generatePlayfairMatrix(key || "KEYWORD");
  
  const cleanCipher = ciphertext
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

  if (cleanCipher.length % 2 !== 0) {
    throw new Error("Ciphertext length must be an even number of characters");
  }

  const digraphs: string[] = [];
  for (let i = 0; i < cleanCipher.length; i += 2) {
    digraphs.push(cleanCipher[i] + cleanCipher[i + 1]);
  }

  const plainPairs = digraphs.map((pair) => {
    const a = pair[0];
    const b = pair[1];
    const posA = positions[a] || { r: 0, c: 0 };
    const posB = positions[b] || { r: 0, c: 0 };

    let pA = "";
    let pB = "";

    if (posA.r === posB.r) {
      // Same row: shift left
      pA = grid[posA.r][(posA.c + 4) % 5];
      pB = grid[posB.r][(posB.c + 4) % 5];
    } else if (posA.c === posB.c) {
      // Same col: shift up
      pA = grid[(posA.r + 4) % 5][posA.c];
      pB = grid[(posB.r + 4) % 5][posB.c];
    } else {
      // Rectangle swap diagonals
      pA = grid[posA.r][posB.c];
      pB = grid[posB.r][posA.c];
    }
    return pA + pB;
  });

  return plainPairs.join("");
}


// ==========================================
// 2. RSA CIPHER IMPLEMENTATION
// ==========================================

export interface RSAKeyPair {
  n: string; // Modulus p*q
  e: string; // Public exponent
  d: string; // Private exponent
}

/**
 * Computes Greatest Common Divisor
 */
export function gcdBigInt(a: bigint, b: bigint): bigint {
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Computes Modular Multiplication Inverse via Extended Euclidean Algorithm
 * a * x = 1 (mod m)
 */
export function modInverseBigInt(a: bigint, m: bigint): bigint {
  let m0 = m;
  let y = 0n;
  let x = 1n;

  if (m === 1n) return 0n;

  let currentA = a;
  while (currentA > 1n) {
    const q = currentA / m;
    let t = m;

    m = currentA % m;
    currentA = t;
    t = y;

    y = x - q * y;
    x = t;
  }

  if (x < 0n) {
    x += m0;
  }

  return x;
}

/**
 * Fast modular exponentiation
 * (base^exp) % mod
 */
export function powModBigInt(base: bigint, exp: bigint, mod: bigint): bigint {
  let res = 1n;
  let b = base % mod;
  let e = exp;

  if (b < 0n) b += mod;

  while (e > 0n) {
    if (e % 2n === 1n) {
      res = (res * b) % mod;
    }
    b = (b * b) % mod;
    e = e / 2n;
  }

  return res;
}

/**
 * Checks if a number is prime using Miller-Rabin test (simple)
 */
export function isPrimeBigInt(n: bigint): boolean {
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;

  // Let d = n - 1, write it as 2^s * d
  let d = n - 1n;
  let s = 0n;
  while (d % 2n === 0n) {
    d /= 2n;
    s += 1n;
  }

  // Set number of rounds
  const k = 5;
  const bases = [2n, 3n, 5n, 7n, 11n];
  
  for (let i = 0; i < k; i++) {
    const a = bases[i % bases.length];
    if (a >= n) continue;
    
    let x = powModBigInt(a, d, n);
    if (x === 1n || x === n - 1n) continue;

    let composite = true;
    for (let r = 0n; r < s - 1n; r++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

/**
 * Helper to generate simple random prime numbers in a safe range
 */
export function getSamplePrimes(): bigint[] {
  // Return some prime numbers between 1000 and 10000 to keep it easily testable and extremely fast
  return [1009n, 1223n, 1549n, 1999n, 2333n, 2741n, 3181n, 3571n, 4001n, 4409n, 4801n, 5147n, 5557n, 6007n, 6421n, 6907n, 7307n, 8009n, 8527n, 9007n];
}

/**
 * Generates RSA Pair given custom or default primes
 */
export function generateRSAKeys(pVal: string, qVal: string): RSAKeyPair {
  const p = BigInt(pVal.trim());
  const q = BigInt(qVal.trim());

  if (p === q) {
    throw new Error("P and Q must be distinct prime numbers");
  }
  if (!isPrimeBigInt(p)) {
    throw new Error(`P (${p}) is not prime. Please select a valid prime number.`);
  }
  if (!isPrimeBigInt(q)) {
    throw new Error(`Q (${q}) is not prime. Please select a valid prime number.`);
  }

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);

  // Normal choice of e
  let e = 65537n;
  if (gcdBigInt(e, phi) !== 1n) {
    e = 3n;
    while (gcdBigInt(e, phi) !== 1n && e < phi) {
      e += 2n;
    }
  }

  if (e >= phi) {
    throw new Error("Could not find a valid public exponent e");
  }

  const d = modInverseBigInt(e, phi);

  return {
    n: n.toString(),
    e: e.toString(),
    d: d.toString(),
  };
}

/**
 * Encrypt string into safe Hex tokens representing unicode blocks
 */
export function encryptRSA(plaintext: string, eStr: string, nStr: string): string {
  if (!plaintext) return "";
  const e = BigInt(eStr);
  const n = BigInt(nStr);

  const codes: string[] = [];
  for (let i = 0; i < plaintext.length; i++) {
    const charCode = BigInt(plaintext.charCodeAt(i));
    
    // Check if block value is smaller than modulus
    if (charCode >= n) {
      throw new Error(`The character code (${charCode}) exceeds the RSA Modulus n (${n}). Choose larger primes!`);
    }
    
    const encrypted = powModBigInt(charCode, e, n);
    codes.push(encrypted.toString(16)); // Keep as hex
  }

  return codes.join("-");
}

/**
 * Decrypt Hex tokens back into plaintext
 */
export function decryptRSA(ciphertext: string, dStr: string, nStr: string): string {
  if (!ciphertext) return "";
  const d = BigInt(dStr);
  const n = BigInt(nStr);

  const tokens = ciphertext.trim().split(/[-,\s]+/);
  let decryptedText = "";

  for (const token of tokens) {
    if (!token) continue;
    try {
      const code = BigInt("0x" + token);
      const decrypted = powModBigInt(code, d, n);
      decryptedText += String.fromCharCode(Number(decrypted));
    } catch {
      throw new Error("Invalid cipher token values: hex decryption failed");
    }
  }

  return decryptedText;
}
