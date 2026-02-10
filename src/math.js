function isIntegerLike(value) {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
}

function parseToBigInt(value) {
  if (!isIntegerLike(value)) {
    return null;
  }
  return BigInt(value);
}

function toSafeNumberOrString(bigIntValue) {
  if (
    bigIntValue <= BigInt(Number.MAX_SAFE_INTEGER) &&
    bigIntValue >= BigInt(Number.MIN_SAFE_INTEGER)
  ) {
    return Number(bigIntValue);
  }
  return bigIntValue.toString();
}

function gcdBigInt(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;

  while (y !== 0n) {
    const temp = y;
    y = x % y;
    x = temp;
  }

  return x;
}

function lcmBigInt(a, b) {
  if (a === 0n || b === 0n) {
    return 0n;
  }

  const raw = (a / gcdBigInt(a, b)) * b;
  return raw < 0n ? -raw : raw;
}

function isPrimeNumber(value) {
  if (!isIntegerLike(value) || value < 2) {
    return false;
  }
  if (value === 2) {
    return true;
  }
  if (value % 2 === 0) {
    return false;
  }

  const limit = Math.floor(Math.sqrt(value));
  for (let i = 3; i <= limit; i += 2) {
    if (value % i === 0) {
      return false;
    }
  }

  return true;
}

function fibonacci(n, maxFibonacciN) {
  if (!isIntegerLike(n) || n < 0) {
    return { error: 'fibonacci must be a non-negative integer.' };
  }

  if (n > maxFibonacciN) {
    return { error: `fibonacci exceeds maximum allowed value of ${maxFibonacciN}.` };
  }

  if (n === 0) {
    return { data: [] };
  }

  if (n === 1) {
    return { data: [0] };
  }

  const result = [0n, 1n];
  for (let i = 2; i < n; i += 1) {
    result.push(result[i - 1] + result[i - 2]);
  }

  return { data: result.map(toSafeNumberOrString) };
}

function filterPrimes(input, maxArrayLength) {
  if (!Array.isArray(input)) {
    return { error: 'prime must be an array of integers.' };
  }

  if (input.length > maxArrayLength) {
    return { error: `prime array exceeds maximum allowed length of ${maxArrayLength}.` };
  }

  for (const value of input) {
    if (!isIntegerLike(value)) {
      return { error: 'prime must contain only integers.' };
    }
  }

  return { data: input.filter(isPrimeNumber) };
}

function computeLcm(input, maxArrayLength) {
  if (!Array.isArray(input) || input.length === 0) {
    return { error: 'lcm must be a non-empty array of integers.' };
  }

  if (input.length > maxArrayLength) {
    return { error: `lcm array exceeds maximum allowed length of ${maxArrayLength}.` };
  }

  const bigintValues = [];
  for (const value of input) {
    const parsed = parseToBigInt(value);
    if (parsed === null) {
      return { error: 'lcm must contain only integers.' };
    }
    bigintValues.push(parsed);
  }

  let answer = bigintValues[0];
  for (let i = 1; i < bigintValues.length; i += 1) {
    answer = lcmBigInt(answer, bigintValues[i]);
  }

  return { data: toSafeNumberOrString(answer < 0n ? -answer : answer) };
}

function computeHcf(input, maxArrayLength) {
  if (!Array.isArray(input) || input.length === 0) {
    return { error: 'hcf must be a non-empty array of integers.' };
  }

  if (input.length > maxArrayLength) {
    return { error: `hcf array exceeds maximum allowed length of ${maxArrayLength}.` };
  }

  const bigintValues = [];
  for (const value of input) {
    const parsed = parseToBigInt(value);
    if (parsed === null) {
      return { error: 'hcf must contain only integers.' };
    }
    bigintValues.push(parsed);
  }

  let answer = bigintValues[0];
  for (let i = 1; i < bigintValues.length; i += 1) {
    answer = gcdBigInt(answer, bigintValues[i]);
  }

  return { data: toSafeNumberOrString(answer < 0n ? -answer : answer) };
}

module.exports = {
  fibonacci,
  filterPrimes,
  computeLcm,
  computeHcf,
};
