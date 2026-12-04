import {
  type MarketShare,
  type Sales,
  type DatelessSales,
  type Country,
  type ProductSalesListing,
  type Product,
  type Company,
  type GlobalMarketShare,
  type GlobalSales,
} from "./models";

export default function toGlobalMarketShare(
  data: MarketShare[],
): GlobalMarketShare[] {
  return datesOf(data).map((date) => {
    const sharesForYear = data.filter((share) => share.date === date);
    const totals: GlobalMarketShare = sharesForYear.reduce(sumMarketShare);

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

export function toGlobalSales(data: Sales[]): GlobalSales[] {
  return datesOf(data).map((date) =>
    data
      .filter((sale) => sale.date === date)
      .reduce(sumIndividualProductSales, {
        date,
        productA: 0,
        productB: 0,
        productC: 0,
      } as GlobalSales),
  );
}

export function totalSalesByCountry(data: Sales[]): DatelessSales[] {
  return countriesOf(data).map((country) =>
    data
      .filter((sale) => sale.country === country)
      .reduce(sumIndividualProductSales, {
        country,
      } as DatelessSales),
  );
}

function sumIndividualProductSales<T extends ProductSalesListing>(
  acc: T,
  sale: Sales,
): T {
  const newListings: ProductSalesListing = {};
  for (const product of productsOf(sale)) {
    newListings[product] = (acc[product] ?? 0) + sale[product];
  }
  return {
    ...acc,
    ...newListings,
  };
}

export function totalSales(sales: ProductSalesListing): number {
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
  sales: ProductSalesListing | ProductSalesListing[],
): Product[] {
  if (Array.isArray(sales))
    return productsOf((sales as ProductSalesListing[])[0]);
  const specialKeys = ["date", "country", "year"];
  return Object.keys(sales).filter((e) => !specialKeys.includes(e));
}

export function companiesOf(
  marketShare: MarketShare | MarketShare[],
): Company[] {
  if (Array.isArray(marketShare))
    return companiesOf((marketShare as MarketShare[])[0]);
  const specialKeys = ["date", "country", "year", "id"];
  return Object.keys(marketShare).filter((e) => !specialKeys.includes(e));
}

export function countryNameToCode(countryName: string): string {
  const countryCodes: Record<string, string> = {
    "United States": "US",
    USA: "US",
    Canada: "CA",
    Germany: "DE",
    Egypt: "EG",
    France: "FR",
    Japan: "JP",
    China: "CN",
    India: "IN",
    Brazil: "BR",
    UK: "GB",
    "South Korea": "KR",
    Australia: "AU",
    UAE: "AE",
    "Saudi Arabia": "SA",
    Spain: "ES",
    Italy: "IT",
    Mexico: "MX",
    Qatar: "QA",
  };

  return countryCodes[countryName] || countryName;
}
