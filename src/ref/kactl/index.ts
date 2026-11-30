import data from "./data.json";
import type { KactlData } from "./model";

/** The generated data: `npm run kactl:import -- <clone>`, never edited by hand. */
export const KACTL_DATA = data as unknown as KactlData;
