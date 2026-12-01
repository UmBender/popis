import data from "./data/notebook.json";
import type { NotebookData } from "./types";

export type * from "./types";

/** The templates imported from the gempro-notebook by `npm run notebook:import`. */
export const NOTEBOOK_DATA = data as NotebookData;
