import type { Visual } from "@/lib/schemas/visual";
import { FunctionPlot } from "./FunctionPlot";
import { GradientDescent } from "./GradientDescent";
import { RegressionFit } from "./RegressionFit";
import { StepThrough } from "./StepThrough";
import { TangentExplorer } from "./TangentExplorer";

export function VisualRenderer({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case "functionPlot":
      return <FunctionPlot visual={visual} />;
    case "tangentExplorer":
      return <TangentExplorer visual={visual} />;
    case "gradientDescent":
      return <GradientDescent visual={visual} />;
    case "regressionFit":
      return <RegressionFit visual={visual} />;
    case "stepThrough":
      return <StepThrough visual={visual} />;
  }
}
