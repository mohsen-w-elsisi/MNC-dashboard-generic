import {
  COMPANIES,
  type MarketShare,
  type Sales,
  type DatelessSales,
} from "./models";

export default function toGlobalMarketShare(
  data: MarketShare[],
): GlobalMarketShare[] {
  return getUniqueDates(data).map((date) => {
    const sharesForYear = data.filter((share) => share.date === date);
    const totals: GlobalMarketShare = {
      date,
      ourCompany: 0,
      competitor1: 0,
      competitor2: 0,
      others: 0,
    };

    for (const share of sharesForYear) {
      for (const company of COMPANIES) {
        totals[company] += share[company];
      }
    }

    if (sharesForYear.length > 0) {
      for (const company of COMPANIES) {
        totals[company] /= sharesForYear.length;
      }
    }

    return totals;
  });
}

type GlobalMarketShare = Omit<MarketShare, "country">;
type GlobalSales = Omit<Sales, "country">;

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
        productA: 0,
        productB: 0,
        productC: 0,
      } as DatelessSales),
  );
}

function sumIndividualProductSales<
  T extends { productA: number; productB: number; productC: number },
>(acc: T, sale: Sales): T {
  return {
    ...acc,
    productA: acc.productA + sale.productA,
    productB: acc.productB + sale.productB,
    productC: acc.productC + sale.productC,
  };
}

export function totalSales(sales: {
  productA: number;
  productB: number;
  productC: number;
}): number {
  return sales.productA + sales.productB + sales.productC;
}

function getUniqueDates(data: { date: number }[]) {
  const uniqueYears = new Set(data.map((share) => share.date));
  return [...uniqueYears].sort((left, right) => left - right);
}

function datesOf(data: { date: Sales["date"] }[]) {
  const uniqueDates = new Set(data.map((sale) => sale.date));
  return [...uniqueDates].sort((left, right) => left - right);
}

export function countriesOf(data: Sales[]): string[] {
  const countries = new Set<string>();
  data.forEach(({ country }) => countries.add(country));
  return Array.from(countries);
}
