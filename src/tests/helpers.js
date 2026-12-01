// Builds an unsigned JWT-shaped string; the UI only reads the payload.
export function makeToken(payload) {
  const encode = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

// Seconds since epoch, offset from now.
export const secondsFromNow = (offset) => Math.floor(Date.now() / 1000) + offset;
