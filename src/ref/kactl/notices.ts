import bsl from "./licenses/BSL-1.0.txt?raw";
import gfdl from "./licenses/GFDL-1.2.txt?raw";
import mitDelaunay from "./licenses/MIT-delaunay-triangulation.txt?raw";
import type { NoticeId } from "./model";

/** The licence texts the pages must show, unchanged (ADR-T63-1). */
export const NOTICE_TEXTS: Readonly<Record<NoticeId, string>> = {
  "BSL-1.0": bsl,
  "GFDL-1.2": gfdl,
  "MIT-delaunay-triangulation": mitDelaunay,
};
