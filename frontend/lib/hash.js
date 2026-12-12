import { keccak256, stringToBytes, isHex, size } from "viem";

/** keccak256 of a browser File/Blob — exactly what the contract stores. */
export async function hashFile(file) {
  const buf = await file.arrayBuffer();
  return keccak256(new Uint8Array(buf));
}

/** keccak256 of a plain string (used by demo fixtures + seed script). */
export function hashLabel(label) {
  return keccak256(stringToBytes(label));
}

export function isBytes32Hex(value) {
  return isHex(value) && size(value) === 32;
}

export function shorten(hex, head = 6, tail = 4) {
  if (!hex || hex.length <= head + tail + 2) return hex || "";
  return `${hex.slice(0, head + 2)}…${hex.slice(-tail)}`;
}
