/** The pinned commit of KACTL and its links (T63, ADR-T63-1). */

export const KACTL_COMMIT = "a699a7a26a2e61d0fdac07fc3f062c7661420009";
export const KACTL_REPO = "https://github.com/kth-competitive-programming/kactl";

export function fileUrl(commit: string, path: string): string {
  return `${KACTL_REPO}/blob/${commit}/content/${path}`;
}

export function treeUrl(commit: string): string {
  return `${KACTL_REPO}/tree/${commit}`;
}
