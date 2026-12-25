import point from "./geometry/point-3d.cpp?raw";

/** Puts Point3 before an entry's own code, so the template shown compiles alone. */
export function withPoint3(own: string): string {
  return `${point}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`;
}
