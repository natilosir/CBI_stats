/**
 * Owns chart plot-area sizing and responsive measurement.
 *
 * The actual plot viewport (canvas parent content box) height is exactly
 * 50% of its available content width. Card header and body padding are
 * excluded from the ratio. Body outer height includes vertical padding.
 */
import { calculateChartPlotHeight } from './chart-layout.utils.mjs';

export function syncChartPlotHeights(container, chartInstances = []) {
	if (!container) return;

	container.querySelectorAll(':scope > .chart-card').forEach(card => {
		const body = card.querySelector('.chart-body');
		if (!body) return;

		const style = getComputedStyle(body);
		const horizontalPadding =
			(parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
		const verticalPadding =
			(parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
		const plotWidth = body.clientWidth - horizontalPadding;
		const plotHeight = calculateChartPlotHeight(plotWidth);
		if (plotHeight <= 0) return;

		const outerHeight = plotHeight + verticalPadding;
		body.style.setProperty('--chart-plot-height', `${plotHeight}px`);
		body.style.setProperty('--chart-body-height', `${outerHeight}px`);
		body.style.setProperty('height', `${outerHeight}px`, 'important');
		body.style.setProperty('min-height', `${outerHeight}px`, 'important');
		body.style.setProperty('max-height', `${outerHeight}px`, 'important');
		body.style.setProperty('flex', '0 0 auto', 'important');

		const chart = chartInstances.find(instance =>
			instance.canvas?.closest('.chart-card') === card
		);
		if (chart) chart.resize();
	});
}

export function observeChartLayout(container, chartInstances = []) {
	if (!container || typeof ResizeObserver === 'undefined') return () => {};

	const observer = new ResizeObserver(() => {
		requestAnimationFrame(() => syncChartPlotHeights(container, chartInstances));
	});
	observer.observe(container);
	return () => observer.disconnect();
}
