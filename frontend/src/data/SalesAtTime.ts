import type { Sales } from "./models";

export type SalesAtTime = Omit<Sales, "country">;
