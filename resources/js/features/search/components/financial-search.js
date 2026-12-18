import { reportApi } from '../../reports/services/report-api.js';
import { renderCharts } from '../../charts/components/chart-renderer.js';

export class FinancialSearch {
	constructor(chartRegistry) {
		this.chartRegistry = chartRegistry;
		this.requestVersion = 0;
	}

	async search(query) {
		const normalizedQuery = String(query || '').trim();
		if (!normalizedQuery) {
			window.alert('لطفاً عنوان شاخص را وارد کنید.');
			return;
		}

		const requestVersion = ++this.requestVersion;
		const status = document.getElementById('statusBar');
		const titleElement = document.getElementById('resultTitle');
		const chartsElement = document.getElementById('chartsContainer');
		const sheetsElement = document.getElementById('sheetsSection');

		this.chartRegistry.forEach(chart => chart.destroy());
		this.chartRegistry.length = 0;
		chartsElement.replaceChildren();
		chartsElement.style.display = 'none';
		sheetsElement.style.display = 'none';
		titleElement.style.display = 'none';
		status.style.display = 'flex';
		status.textContent = 'در حال جستجو و تحلیل شاخص...';

		try {
			const data = await reportApi.searchFinancial(normalizedQuery);
			if (requestVersion !== this.requestVersion) return;

			status.style.display = 'none';
			titleElement.replaceChildren();
			const heading = document.createElement('div');
			heading.textContent = data.title || 'نتیجه جستجو';
			const metadata = document.createElement('small');
			metadata.textContent = `${(data.labels?.length || 0).toLocaleString('fa-IR')} دوره زمانی`;
			titleElement.append(heading, metadata);

			if (data.search?.matched_title) {
				const match = document.createElement('small');
				match.textContent = `نتیجه منتخب موتور جستجو · امتیاز ${data.search.score}`;
				titleElement.appendChild(match);
			}
			titleElement.style.display = 'block';
			renderCharts(data, this.chartRegistry);
		} catch (error) {
			if (requestVersion !== this.requestVersion) return;
			status.textContent = error.message || 'خطا در جستجوی شاخص';
		}
	}
}
