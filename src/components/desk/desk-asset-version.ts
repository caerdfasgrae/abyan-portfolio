export const DESK_ASSET_VERSION = "8.2";

export function withDeskAssetVersion(url: string): string {
  return url.includes("?")
    ? `${url}&v=${DESK_ASSET_VERSION}`
    : `${url}?v=${DESK_ASSET_VERSION}`;
}
