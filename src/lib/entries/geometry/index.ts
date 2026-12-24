import type { LibraryDraft } from "../../model";
import { closestPair } from "./closest-pair";
import { convexHull } from "./convex-hull";
import { point } from "./point";
import { pointInPolygon } from "./point-in-polygon";
import { polygonArea } from "./polygon-area";
import { segmentIntersection } from "./segment-intersection";

export const entries: readonly LibraryDraft[] = [
  point,
  convexHull,
  polygonArea,
  segmentIntersection,
  pointInPolygon,
  closestPair,
];
