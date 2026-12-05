import {
  type MarketShare,
  type Sales,
  type SalesAtCountry,
  type Country,
  type Product,
  type Company,
  type MarketShareAtDate,
  type SalesAtTime,
} from "./models";

export default function toGlobalMarketShare(
  data: MarketShare[],
): MarketShareAtDate[] {
  return datesOf(data).map((date) => {
    const sharesForYear = data.filter((share) => share.date === date);
    const totals: MarketShareAtDate = sharesForYear.reduce(sumMarketShare);

    if (sharesForYear.length > 0) {
      for (const company of companiesOf(data)) {
        totals[company] /= sharesForYear.length;
      }
    }

    return totals;
  });
}

function sumMarketShare(a: MarketShare, b: MarketShare): MarketShare {
  const summedMarketShare: Record<Company, number> = {};
  for (const company of companiesOf(b)) {
    summedMarketShare[company] = (a[company] ?? 0) + b[company];
  }
  return {
    ...a,
    ...summedMarketShare,
  };
}

export function toGlobalSales(data: Sales[]): SalesAtTime[] {
  return datesOf(data).map((date) =>
    data
      .filter((sale) => sale.date === date)
      .reduce(sumIndividualProductSales, {
        date,
        productA: 0,
        productB: 0,
        productC: 0,
      } as SalesAtTime),
  );
}

export function totalSalesByCountry(data: Sales[]): SalesAtCountry[] {
  return countriesOf(data).map((country) =>
    data
      .filter((sale) => sale.country === country)
      .reduce(sumIndividualProductSales, {
        country,
      } as SalesAtCountry),
  );
}

function sumIndividualProductSales<T extends Record<Product, number>>(
  acc: T,
  sale: Sales,
): T {
  const newListings: Record<Product, number> = {};
  for (const product of productsOf(sale)) {
    newListings[product] = (acc[product] ?? 0) + sale[product];
  }
  return {
    ...acc,
    ...newListings,
  };
}

export function totalSales(sales: Record<Product, number>): number {
  return productsOf(sales)
    .map((product) => sales[product])
    .reduce((a, b) => a + b, 0);
}

export function datesOf(data: { date: number }[]) {
  const uniqueYears = new Set(data.map((share) => share.date));
  return [...uniqueYears].sort((left, right) => left - right);
}

export function countriesOf(data: Sales[]): Country[] {
  const countries = new Set<string>();
  data.forEach(({ country }) => countries.add(country));
  return Array.from(countries);
}

export function productsOf(
  sales: Record<Product, number> | Record<Product, number>[],
): Product[] {
  if (Array.isArray(sales))
    return productsOf((sales as Record<Product, number>[])[0]);
  const specialKeys = ["date", "country", "month", "year"];
  return Object.keys(sales).filter((e) => !specialKeys.includes(e));
}

export function companiesOf(
  marketShare: MarketShare | MarketShare[],
): Company[] {
  if (Array.isArray(marketShare))
    return companiesOf((marketShare as MarketShare[])[0]);
  const specialKeys = ["date", "country", "month", "year", "id"];
  return Object.keys(marketShare).filter((e) => !specialKeys.includes(e));
}

export function countryNameToCode(countryName: string): string {
  const countryCodes: Record<string, string> = {
    Australia: "AU",
    Austria: "AT",
    Canada: "CA",
    China: "CN",
    Colombia: "CO",
    France: "FR",
    Germany: "DE",
    Italy: "IT",
    Japan: "JP",
    Mexico: "MX",
    Netherlands: "NL",
    Singapore: "SG",
    "South Korea": "KR",
    Spain: "ES",
    Taiwan: "TW",
    Thailand: "TH",
    UAE: "AE",
    "United Kingdom": "GB",
    "United States": "US",
  };

  return countryCodes[countryName] ?? countryName;
}
