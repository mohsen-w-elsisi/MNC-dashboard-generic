export type ProductSalesListing = Record<Product, number>;

export interface Sales extends ProductSalesListing {
  date: number;
  country: Country;
}

export type GlobalSales = Omit<Sales, "country">;

export type DatelessSales = Omit<Sales, "date">;

export interface SharePrice {
  date: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketShare {
  date: number;
  country: Country;
  [company: Company]: number;
}

export type GlobalMarketShare = Omit<MarketShare, "country">;

export interface StrategicObjective {
  objective: StrategicObjectiveSubject;
  bad: number;
  satisfactory: number;
  excellent: number;
  goal: number;
  current: number;
}

export type StrategicObjectiveSubject =
  | "sharePrice"
  | "globalMarketShare"
  | "revenue";

export interface KPI {
  revenueThisYear: number;
  salesThisYear: number;
  globalMarketShare: number;
  operatingCountries: number;
}

export type Country = string;
export type Company = string;
export type Product = string;
