import type {
  KPI,
  MarketShare,
  SharePrice,
  Sales,
  StrategicObjective,
  StrategicObjectiveSubject,
} from "../data/models.ts";

import createGoalsBulletChart from "./goalsBulletChart.ts";
import createMarketShareChloropleth from "./marketShareChloropleth.ts";
import createMarketShareTimeseriesChart from "./marketShareTimeSeries.ts";
import createSalesBarChart from "./salesBarChart.ts";
import createSalesTimeseriesChart from "./salesTimeSeries.ts";
import updateKPIs from "./kpis.ts";
import createSharePriceChart from "./shareValueCandleStick.ts";

export default function createCharts(
  data: {
    marketShare: MarketShare[];
    sharePrice: SharePrice[];
    sales: Sales[];
    kpi: KPI;
    strategicObjectives: StrategicObjective[];
  },
  rootIds: {
    marketShareTimeseriesChart: string;
    sharePriceChart: string;
    salesBarChart: string;
    salesTimeseriesChart: string;
    marketShareChloropleth: string;
    kpi: {
      [key in keyof KPI]: string;
    };
    strategicObjectives: {
      [key in StrategicObjectiveSubject]: string;
    };
  },
) {
  updateKPIs(data.kpi, rootIds.kpi);

  createGoalsBulletChart(rootIds.strategicObjectives, data.strategicObjectives);

  createMarketShareTimeseriesChart(
    data.marketShare,
    rootIds.marketShareTimeseriesChart,
  );

  createSharePriceChart(data.sharePrice, rootIds.sharePriceChart);

  createSalesBarChart(data.sales, rootIds.salesBarChart);

  createSalesTimeseriesChart(data.sales, rootIds.salesTimeseriesChart);

  createMarketShareChloropleth(
    data.marketShare,
    rootIds.marketShareChloropleth,
  );
}
