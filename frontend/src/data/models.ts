export type Sales = SalesAtTime & SalesAtCountry;

export type SalesAtTime = Record<Product, number> & {
  date: number;
};

export type SalesAtCountry = Record<Product, number> & {
  country: Country;
};

export interface SharePrice {
  date: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type MarketShare = MarketShareAtDate & MarketShareAtCountry;

export type MarketShareAtDate = Record<Company, number> & {
  date: number;
};
export type MarketShareAtCountry = Record<Company, number> & {
  country: Country;
};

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
