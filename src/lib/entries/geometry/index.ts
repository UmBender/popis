import type { LibraryDraft } from "../../model";
import { convexHull } from "./convex-hull";
import { point } from "./point";
import { polygonArea } from "./polygon-area";

export const entries: readonly LibraryDraft[] = [point, convexHull, polygonArea];
