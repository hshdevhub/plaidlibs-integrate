// Workers-bundle replacement for iconv-lite (aliased in wrangler.jsonc).
//
// Why: iconv-lite@0.4 sees `process.versions.node` (which nodejs_compat sets)
// and loads its Node-only extensions with `require("./streams")(iconv)`. Under
// workerd's CJS interop that require resolves to a namespace object rather than
// a function, so merely constructing express.json() throws
// "require_streams(...) is not a function" at startup. Upstream's own `browser`
// field disables those same two modules — this shim is that idea, implemented
// on the platform's TextDecoder.
//
// Surface is deliberately only what raw-body and body-parser actually call:
// getDecoder (streaming .write/.end), decode, encode and encodingExists.

// raw-body matches this exact prefix to turn an unknown charset into a
// 415 "specified encoding unsupported" instead of a 500.
const notRecognized = (enc) => new Error(`Encoding not recognized: '${enc}'`);

const normalize = (enc) => String(enc || 'utf-8').toLowerCase().replace(/^latin1$/, 'iso-8859-1');

const assertSupported = (enc) => {
  const label = normalize(enc);
  try {
    new TextDecoder(label);
  } catch {
    throw notRecognized(enc);
  }
  return label;
};

export function getDecoder(encoding) {
  const decoder = new TextDecoder(assertSupported(encoding));
  return {
    write: (chunk) => decoder.decode(chunk, { stream: true }),
    // Flush whatever a trailing multi-byte sequence left buffered.
    end: () => decoder.decode(),
  };
}

export function decode(buf, encoding) {
  return new TextDecoder(assertSupported(encoding)).decode(buf);
}

export function encode(str, encoding) {
  const label = assertSupported(encoding);
  if (label !== 'utf-8' && label !== 'utf8') {
    throw new Error(`Encoding '${encoding}' is not supported for encoding on Workers`);
  }
  return Buffer.from(new TextEncoder().encode(String(str ?? '')));
}

export function encodingExists(enc) {
  try {
    assertSupported(enc);
    return true;
  } catch {
    return false;
  }
}

export function getEncoder(encoding) {
  const label = assertSupported(encoding);
  return {
    write: (str) => encode(str, label),
    end: () => Buffer.alloc(0),
  };
}

// body-parser and raw-body are CJS and reach for the default export.
export default { getDecoder, getEncoder, decode, encode, encodingExists };
