import point from "./geometry/point.cpp?raw";

/** Puts Point before an entry's own code, so the template shown compiles alone. */
export function withPoint(own: string): string {
  return `${point}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`;
}
