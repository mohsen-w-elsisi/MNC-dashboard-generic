import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import type { Observable } from "rxjs";
import { type SalesAtCountry, type Product, type Sales } from "../data/models";
import { BasicChart, seriesAnimationConfig } from "./common";
import type { AxisRendererY } from "@amcharts/amcharts5/xy";
import { productFilter } from "../filter";
import {
  productsOf,
  totalSales,
  totalSalesByCountry,
} from "../data/transformations";

export default function createSalesBarChart(data: Sales[], rootId: string) {
  new SalesBarChart(rootId, data);
}

class SalesBarChart extends BasicChart<Sales[]> {
  constructor(rootId: string, data: Sales[]) {
    super(rootId, data, "Sales", "Country");
  }

  protected createxAxis(): am5xy.ValueAxis<am5xy.AxisRendererX> {
    return am5xy.ValueAxis.new(this.root, {
      interpolationDuration: 500,
      renderer: am5xy.AxisRendererX.new(this.root, {}),
    });
  }

  protected createyAxis(): am5xy.CategoryAxis<am5xy.AxisRendererY> {
    const axis = am5xy.CategoryAxis.new(this.root, {
      categoryField: "country",
      renderer: am5xy.AxisRendererY.new(this.root, {}),
    }) as am5xy.CategoryAxis<AxisRendererY>;
    axis.data.setAll(this.sortedSalesBy(null));
    return axis;
  }

  protected filters(): Observable<Product | null> {
    return productFilter;
  }

  protected createSeries(): void {
    for (const product of productsOf(this.data)) {
      const series = this.chart.series.push(
        am5xy.ColumnSeries.new(this.root, {
          xAxis: this.xAxis,
          yAxis: this.yAxis,
          name: product,
          valueXField: product,
          categoryYField: "country",
          stacked: true,
          width: am5.percent(90),
          ...seriesAnimationConfig,
          tooltip: am5.Tooltip.new(this.root, {
            labelText: `${product}: \${${product}}`,
          }),
        }),
      );
      series.columns.template.set("cursorOverStyle", "pointer");
      series.columns.template.events.on("click", () =>
        productFilter.next(product),
      );
      const data = totalSalesByCountry(this.data);
      series.data.setAll(data);
    }
  }

  protected updateSeries(product: Product | null): void {
    if (product) {
      this.chart.series.each((series) => {
        if (series.get("name") == product) series.show();
        else series.hide();
      });
    } else {
      this.chart.series.each((series) => series.show());
    }
    this.yAxis.data.setAll(this.sortedSalesBy(product));
  }

  private sortedSalesBy(product: Product | null): SalesAtCountry[] {
    if (product) {
      return totalSalesByCountry(this.data).toSorted(
        (l, r) => l[product] - r[product],
      );
    } else {
      return totalSalesByCountry(this.data).toSorted(
        (l, r) => totalSales(l) - totalSales(r),
      );
    }
  }
}
