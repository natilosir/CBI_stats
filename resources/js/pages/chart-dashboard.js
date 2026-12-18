import '../../css/pages/chart-dashboard.css';
import { ReportCatalogService } from '../features/reports/services/report-catalog.service.js';
import { PeriodFilter } from '../features/reports/components/period-filter.js';
import { ReportViewer } from '../features/reports/components/report-viewer.js';
import { FinancialSearch } from '../features/search/components/financial-search.js';
import { SearchInput } from '../features/search/components/search-input.js';

export function initializeChartDashboard() {
	if (!document.getElementById('chartsContainer')) return false;

	const chartRegistry = [];
	const catalog = new ReportCatalogService();
	const viewer = new ReportViewer(catalog, chartRegistry);
	const search = new FinancialSearch(chartRegistry);
	const searchInput = document.getElementById('titleInput');
	const searchButton = document.getElementById('searchButton');

	const requiredElements = ['yearSelect', 'monthSelect', 'sheetSelect', 'applyPeriodBtn', 'periodSummary', 'statusBar'];
	const missingElements = requiredElements.filter(id => !document.getElementById(id));
	if (missingElements.length) {
		throw new Error(`اجزای فیلتر گزارش در Blade وجود ندارند: ${missingElements.join(', ')}`);
	}

	console.info('[Chart Dashboard] Initializing…');
	const periodFilter = new PeriodFilter(catalog, selection => viewer.showPeriod(selection));

	window.fetchChart = async (idOrTitle = null) => {
		if (idOrTitle === null) return search.search(searchInput.value);
		if (idOrTitle === 'latest') {
			const latest = catalog.getLatestReport();
			if (latest) return viewer.showPeriod({
				year: String(latest.year),
				month: String(latest.month_number).padStart(2, '0'),
				sheetName: 'all',
			});
			return;
		}
		const report = catalog.reports.find(item => String(item.id) === String(idOrTitle));
		if (report) return viewer.showPeriod({
			year: String(report.year),
			month: String(report.month_number).padStart(2, '0'),
			sheetName: 'all',
		});
	};

	if (searchInput) {
		const searchInputController = new SearchInput(
			searchInput,
			searchButton,
			query => search.search(query),
			1000
		);
		searchInputController.initialize();
	} else {
		console.warn('[Chart Dashboard] Search input is missing; report catalog will still load.');
	}

	catalog.load()
		.then(() => {
			console.info(`[Chart Dashboard] Catalog loaded: ${catalog.reports.length} reports.`);
			if (periodFilter.initialize()) {
				return viewer.showPeriod(periodFilter.getSelection());
			}
			const status = document.getElementById('statusBar');
			status.textContent = 'گزارش پردازش‌شده‌ای برای نمایش وجود ندارد.';
		})
		.catch(error => {
			console.error('[Chart Dashboard] Catalog request failed:', error);
			const status = document.getElementById('statusBar');
			status.style.display = 'flex';
			status.textContent = `خطا در دریافت فهرست گزارش‌ها: ${error.message}`;
		});
}
