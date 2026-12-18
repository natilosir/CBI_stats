/**
 * Shared Vite entry point.
 *
 * The financial dashboard is a page feature, not a global layout feature.
 * Load its module only when its root element exists on the current page.
 */
if (document.getElementById('chartsContainer')) {
	import('./pages/chart-dashboard.js')
		.then(({ initializeChartDashboard }) => initializeChartDashboard())
		.catch(error => {
			console.error('[Chart Dashboard] Startup failed:', error);
			const status = document.getElementById('statusBar');
			if (status) {
				status.style.display = 'flex';
				status.textContent = `خطا در راه‌اندازی داشبورد: ${error.message || 'خطای نامشخص'}`;
			}
		});
}
