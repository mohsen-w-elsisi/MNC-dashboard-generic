import type { MarketShare } from "../data/models";
import * as am5 from "@amcharts/amcharts5";
import * as am5map from "@amcharts/amcharts5/map";
import am5geodata_worldLow from "@amcharts/amcharts5-geodata/worldLow";
import {
  companiesOf,
  countryNameToCode,
  datesOf,
} from "../data/transformations";
import { countryFilter } from "../filter";

const worldCounriesWithPalastine = {
  ...am5geodata_worldLow,
  features: am5geodata_worldLow.features.map((feature) =>
    feature.properties?.name === "Israel"
      ? {
          ...feature,
          properties: { ...feature.properties, name: "Palestine" },
        }
      : feature,
  ),
};

const ourCompanyName = "Apple";

export default function createMarketShareChloropleth(
  data: MarketShare[],
  rootId: string,
) {
  new MarketShareChloropleth(data, rootId).init();
}

class MarketShareChloropleth {
  root: am5.Root;
  chart!: am5map.MapChart;

  allWorldSeries!: am5map.MapPolygonSeries;
  relavantCountriesSeries!: am5map.MapPolygonSeries;

  legend!: am5.HeatLegend;

  data: (MarketShare & { id: string })[];

  constructor(data: MarketShare[], rootId: string) {
    this.root = am5.Root.new(rootId);
    this.data = getLatestDataWithCountryCodes(data);
  }

  public init() {
    this.createChart();
    this.createAllWorldSeries();
    this.createRelavantCountriesSeries();
    this.createLegend();
    this.addInteractivity();

    this.relavantCountriesSeries.data.setAll(this.data);
  }

  private createChart() {
    this.chart = this.root.container.children.push(
      am5map.MapChart.new(this.root, {
        projection: am5map.geoMercator(),
        wheelY: "zoom",
        animationDuration: 500,
        layout: this.root.horizontalLayout,
      }),
    );
  }

  private createAllWorldSeries() {
    this.allWorldSeries = this.chart.series.push(
      am5map.MapPolygonSeries.new(this.root, {
        fill: am5.color(0xe2e8f0),
        geoJSON: worldCounriesWithPalastine,
        exclude: ["AQ"],
      }),
    );
  }

  private createRelavantCountriesSeries() {
    this.relavantCountriesSeries = this.chart.series.push(
      am5map.MapPolygonSeries.new(this.root, {
        valueField: ourCompanyName,
        calculateAggregates: true,
        interactive: true,
        geoJSON: worldCounriesWithPalastine,
        include: this.data.map(({ id }) => id),
      }),
    );

    this.relavantCountriesSeries.set("heatRules", [
      {
        target: this.relavantCountriesSeries.mapPolygons.template,
        dataField: "value",
        minValue: this.minHeatValue,
        maxValue: this.maxHeatValue,
        min: am5.color(0xf0f5ff),
        max: am5.color(0x1122ff),
        key: "fill",
      },
    ]);
  }

  private addInteractivity() {
    this.addTooltipToCountries();
    this.addCountryClickInteractivity();
    this.respondToCountryFilterChange();
  }

  private respondToCountryFilterChange() {
    countryFilter.subscribe((country) => {
      if (country == null) this.chart.goHome();
      else {
        const dataItem = this.relavantCountriesSeries.dataItems.find(
          (item) => (item.dataContext as MarketShare).country === country,
        );
        if (dataItem) this.relavantCountriesSeries.zoomToDataItem(dataItem);
      }
    });
  }

  private addCountryClickInteractivity() {
    this.relavantCountriesSeries.mapPolygons.template.events.on(
      "click",
      (event) => {
        const dataItem = event.target.dataItem!;
        const { country } = dataItem.dataContext as MarketShare;
        countryFilter.next(country);
      },
    );
  }

  private addTooltipToCountries() {
    this.relavantCountriesSeries.mapPolygons.template.setAll({
      tooltipText: this.countryTooltipText,
      interactive: true,
    });
  }

  private createLegend() {
    this.legend = this.chart.children.push(
      am5.HeatLegend.new(this.root, {
        orientation: "vertical",
        startColor: am5.color(0xf0f5ff),
        endColor: am5.color(0x1122ff),
        startText: `${this.minHeatValue}%`,
        endText: `${this.maxHeatValue}%`,
        stepCount: 5,
        x: am5.percent(100),
        centerX: am5.percent(100),
        y: am5.percent(50),
        centerY: am5.percent(50),
        height: am5.percent(80),
        paddingRight: 16,
      }),
    );

    this.relavantCountriesSeries.events.on("datavalidated", () => {
      this.legend.set("startValue", this.minHeatValue);
      this.legend.set("endValue", this.maxHeatValue);
    });
  }

  private get countryTooltipText() {
    return `[bold]{name}[/]\n\n${companiesOf(this.data)
      .map((company) => `${company}: {${company}}%`)
      .join("\n")}
  `;
  }

  private get maxHeatValue() {
    const ourCompanyData = this.data.map((share) => share[ourCompanyName]);
    const maxMarketShare = Math.max(...ourCompanyData);
    const maxHeatValue = Math.ceil(maxMarketShare / 10) * 10;
    return maxHeatValue;
  }

  private get minHeatValue() {
    const ourCompanyData = this.data.map((share) => share[ourCompanyName]);
    const minMarketShare = Math.min(...ourCompanyData);
    const minHeatValue = Math.floor(minMarketShare / 10) * 10;
    return minHeatValue;
  }
}

function getLatestDataWithCountryCodes(data: MarketShare[]) {
  const mostRecentDate = datesOf(data).at(-1);
  return data
    .filter(({ date }) => date === mostRecentDate)
    .map((share) => ({
      ...share,
      id: countryNameToCode(share.country),
    })) as (MarketShare & { id: string })[];
}
