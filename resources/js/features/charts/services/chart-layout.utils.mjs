/**
 * Pure chart sizing rule. Plot height is 50% of plot width.
 */
export const CHART_PLOT_HEIGHT_RATIO = 0.5;

export function calculateChartPlotHeight(width, ratio = CHART_PLOT_HEIGHT_RATIO) {
	if (!Number.isFinite(width) || width <= 0) return 0;
	return width * ratio;
}
