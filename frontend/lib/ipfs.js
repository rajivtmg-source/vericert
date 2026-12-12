/**
 * Optional IPFS upload helper (Pinata).
 * If NEXT_PUBLIC_PINATA_JWT is set, `uploadJson` pins a JSON metadata blob and
 * returns an ipfs:// URI. Otherwise it returns null and the UI falls back to
 * storing a plain text note as the certificate's metadataURI.
 *
 * The course brief keeps MEDIA off-chain (IPFS) and only the HASH on-chain —
 * this module is that off-chain half.
 */
export const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT || "";

export async function uploadJson(obj) {
  if (!PINATA_JWT) return null;
  try {
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pinataContent: obj,
        pinataMetadata: { name: obj.name || "vericert-metadata" },
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return `ipfs://${data.IpfsHash}`;
  } catch {
    return null;
  }
}
