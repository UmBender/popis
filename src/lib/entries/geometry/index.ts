import type { LibraryDraft } from "../../model";
import { circlePolygonArea } from "./circle-polygon-area";
import { closestPair } from "./closest-pair";
import { convexHull } from "./convex-hull";
import { hullDiameter } from "./hull-diameter";
import { point } from "./point";
import { pointInConvex } from "./point-in-convex";
import { pointInPolygon } from "./point-in-polygon";
import { polygonArea } from "./polygon-area";
import { polygonCenter } from "./polygon-center";
import { polygonCut } from "./polygon-cut";
import { segmentIntersection } from "./segment-intersection";

export const entries: readonly LibraryDraft[] = [
  point,
  convexHull,
  polygonArea,
  segmentIntersection,
  pointInPolygon,
  closestPair,
  polygonCut,
  polygonCenter,
  pointInConvex,
  hullDiameter,
  circlePolygonArea,
];
