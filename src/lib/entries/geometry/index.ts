import type { LibraryDraft } from "../../model";
import { angleSort } from "./angle-sort";
import { circlePolygonArea } from "./circle-polygon-area";
import { closestPair } from "./closest-pair";
import { convexHull } from "./convex-hull";
import { delaunayEntry } from "./delaunay";
import { hullDiameter } from "./hull-diameter";
import { lineDistance } from "./line-distance";
import { lineIntersection } from "./line-intersection";
import { lineProjection } from "./line-projection";
import { linearTransformation } from "./linear-transformation";
import { point } from "./point";
import { pointInConvex } from "./point-in-convex";
import { pointInPolygon } from "./point-in-polygon";
import { polygonArea } from "./polygon-area";
import { polygonCenter } from "./polygon-center";
import { polygonCut } from "./polygon-cut";
import { segmentIntersection } from "./segment-intersection";
import { circumcircle } from "./circumcircle";
import { enclosingCircle } from "./enclosing-circle";
import { circleLine } from "./circle-line";
import { circleCircle } from "./circle-circle";
import { circleTangents } from "./circle-tangents";
import { halfplaneIntersection } from "./halfplane-intersection";
import { minkowskiSum } from "./minkowski-sum";
import { lineHullIntersection } from "./line-hull-intersection";
import { polygonUnion } from "./polygon-union";
import { rectangleUnion } from "./rectangle-union";
import { manhattanMstEntry } from "./manhattan-mst";
import { kdTree } from "./kd-tree";
import { planarFacesEntry } from "./planar-faces";
import { point3dEntry } from "./point-3d";
import { polyhedronVolumeEntry } from "./polyhedron-volume";
import { hull3dEntry } from "./hull-3d";
import { sphericalDistanceEntry } from "./spherical-distance";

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
  lineDistance,
  lineIntersection,
  lineProjection,
  linearTransformation,
  angleSort,
  circumcircle,
  enclosingCircle,
  circleLine,
  circleCircle,
  circleTangents,
  halfplaneIntersection,
  minkowskiSum,
  lineHullIntersection,
  polygonUnion,
  rectangleUnion,
  manhattanMstEntry,
  kdTree,
  planarFacesEntry,
  delaunayEntry,
  point3dEntry,
  polyhedronVolumeEntry,
  hull3dEntry,
  sphericalDistanceEntry,
];
