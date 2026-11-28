import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import type {
  StrategicObjective,
  StrategicObjectiveSubject,
} from "../data/models";
import { BasicChart, seriesAnimationConfig } from "./common";

export default function createGoalsBulletChart(
  rootIds: { [key in StrategicObjectiveSubject]: string },
  objectives: StrategicObjective[],
): void {
  objectives.forEach((objective) => {
    new BulletChart(rootIds[objective.objective], objective);
  });
}

class BulletChart extends BasicChart<StrategicObjective> {
  constructor(rootId: string, objective: StrategicObjective) {
    super(rootId, objective, "", "");
  }

  protected createxAxis(): am5xy.ValueAxis<am5xy.AxisRendererX> {
    const xAxis = am5xy.ValueAxis.new(this.root, {
      min: 0,
      renderer: am5xy.AxisRendererX.new(this.root, {}),
    }) as am5xy.ValueAxis<am5xy.AxisRendererX>;

    for (const { start, end, color, label } of this.ranges) {
      const rangeDataItem = xAxis.makeDataItem({
        value: start,
        endValue: end,
      });

      xAxis.createAxisRange(rangeDataItem);

      rangeDataItem.get("axisFill")!.setAll({
        fill: am5.color(color),
        fillOpacity: 0.4,
        visible: true,
      });
    }

    return xAxis;
  }

  protected createyAxis(): am5xy.CategoryAxis<am5xy.AxisRendererY> {
    const axis = am5xy.CategoryAxis.new(this.root, {
      categoryField: "objective",
      renderer: am5xy.AxisRendererY.new(this.root, {}),
    }) as am5xy.CategoryAxis<am5xy.AxisRendererY>;

    axis.data.setAll([this.data]);
    axis.get("renderer")!.labels.template.set("visible", false);

    return axis;
  }

  private get ranges() {
    return [
      { start: 0, end: this.data.bad, color: 0x555555, label: "Bad" },
      {
        start: this.data.bad,
        end: this.data.satisfactory,
        color: 0x9ca3af,
        label: "Satisfactory",
      },
      {
        start: this.data.satisfactory,
        end: this.data.excellent,
        color: 0xd1d5db,
        label: "Excellent",
      },
      {
        start: this.data.excellent,
        end: 1000000, // very large number
        color: 0xf3f4f6,
        label: "Outstanding",
      },
    ];
  }

  protected createSeries(): void {
    const bar = this.chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        xAxis: this.xAxis,
        yAxis: this.yAxis,
        valueXField: "current",
        categoryYField: "objective",
        ...seriesAnimationConfig,
        tooltip: am5.Tooltip.new(this.root, {
          labelText: "{valueX}",
        }),
      }),
    );

    bar.columns.template.setAll({
      height: am5.percent(35),
      fill: am5.color(0x1e3a8a),
    });

    bar.data.setAll([this.data]);

    this.drawTargetLine();
  }

  private drawTargetLine() {
    const target = this.chart.series.push(
      am5xy.StepLineSeries.new(this.root, {
        xAxis: this.xAxis,
        yAxis: this.yAxis,
        valueXField: "goal",
        categoryYField: "objective",
        noRisers: true,
        stepWidth: am5.percent(65),
        ...seriesAnimationConfig,
        tooltip: am5.Tooltip.new(this.root, {
          labelText: "Goal: {valueX}",
        }),
      }),
    );

    target.strokes.template.setAll({
      stroke: am5.color(0xdc2626),
      strokeWidth: 4,
    });

    target.data.setAll([this.data]);
  }

  protected filters() {
    return null;
  }

  protected updateSeries(): void {}

  protected addLegened() {}
}
