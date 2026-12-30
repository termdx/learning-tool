export interface DataPoint {
  x: number;
  y: number;
}
export interface FitLine {
  slope: number;
  intercept: number;
}

export function predict(line: FitLine, x: number) {
  return line.slope * x + line.intercept;
}

export function meanSquaredError(points: DataPoint[], line: FitLine) {
  return points.reduce((sum, p) => sum + (predict(line, p.x) - p.y) ** 2, 0) / points.length;
}

export function fitStep(points: DataPoint[], line: FitLine, learningRate: number): FitLine {
  let slope = 0;
  let intercept = 0;
  for (const p of points) {
    const error = predict(line, p.x) - p.y;
    slope += (2 * error * p.x) / points.length;
    intercept += (2 * error) / points.length;
  }
  return {
    slope: line.slope - learningRate * slope,
    intercept: line.intercept - learningRate * intercept,
  };
}

export function leastSquares(points: DataPoint[]): FitLine {
  const meanX = points.reduce((s, p) => s + p.x, 0) / points.length;
  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  const spread = points.reduce((s, p) => s + (p.x - meanX) ** 2, 0);
  const joint = points.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0);
  const slope = spread === 0 ? 0 : joint / spread;
  return { slope, intercept: meanY - slope * meanX };
}
