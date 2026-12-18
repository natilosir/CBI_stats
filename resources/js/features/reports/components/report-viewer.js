import { reportApi } from '../services/report-api.js';
import { monthNames } from '../../../shared/periods.js';
import { renderSheetGrids } from '../../sheets/components/sheet-grid-renderer.js';

export class ReportViewer {
	constructor(catalog, chartRegistry) {
		this.catalog = catalog;
		this.chartRegistry = chartRegistry;
		this.requestVersion = 0;
	}

	async showPeriod({ year, month, sheetName = 'all' }) {
		const requestVersion = ++this.requestVersion;
		const status = document.getElementById('statusBar');
		const sheetSection = document.getElementById('sheetsSection');
		const chartsSection = document.getElementById('chartsContainer');
		const resultTitle = document.getElementById('resultTitle');
		this.destroyCharts();

		chartsSection.style.display = 'none';
		chartsSection.replaceChildren();
		sheetSection.style.display = 'none';
		sheetSection.replaceChildren();
		resultTitle.style.display = 'none';
		status.style.display = 'flex';

		const reports = this.catalog.getReportsForPeriod(year, month);
		if (!reports.length) {
			status.textContent = 'برای دوره انتخاب‌شده گزارشی ثبت نشده است.';
			return;
		}

		try {
			let successfulReports = 0;
			let totalSheets = 0;
			let lastRequestError = null;

			for (const [index, report] of reports.entries()) {
				if (requestVersion !== this.requestVersion) return;
				status.textContent = `در حال دریافت ${report.month_label || ''} ${report.year} · ${index + 1} از ${reports.length}`;

				let sheetData;
				try {
					sheetData = await reportApi.getSheets(report.id);
				} catch (error) {
					lastRequestError = error;
					console.error(`[Chart Dashboard] Failed to load report ${report.id}:`, error);
					continue;
				}
				if (!sheetData || Object.keys(sheetData).length === 0) continue;

				successfulReports += 1;
				totalSheets += Object.keys(sheetData).length;
				const monthKey = String(report.month_number).padStart(2, '0');
				const label = `${report.month_label || monthNames[monthKey] || ''} ${report.year}`;
				renderSheetGrids(
					sheetData,
					month === 'all' ? label : '',
					successfulReports > 1,
					sheetName
				);
			}

			if (requestVersion !== this.requestVersion) return;
			if (!successfulReports) {
				status.textContent = lastRequestError
					? `دریافت شیت‌ها ناموفق بود: ${lastRequestError.message}`
					: 'اطلاعات شیت‌های این دوره پردازش نشده یا در دسترس نیست.';
				return;
			}

			status.style.display = 'none';
			const title = month === 'all'
				? `گزارش جامع سال ${year}`
				: `گزارش ${monthNames[month] || ''} ${year}`;
			this.showResultTitle(title, successfulReports, totalSheets);
			sheetSection.style.display = 'block';
			document.getElementById('periodSummary').textContent =
				`${successfulReports.toLocaleString('fa-IR')} از ${reports.length.toLocaleString('fa-IR')} گزارش بارگذاری شد`;
		} catch (error) {
			console.error(error);
			if (requestVersion !== this.requestVersion) return;
			status.textContent = 'بارگذاری گزارش با خطا مواجه شد. دوباره تلاش کنید.';
		}
	}

	destroyCharts() {
		this.chartRegistry.forEach(chart => chart.destroy());
		this.chartRegistry.length = 0;
	}

	showResultTitle(title, reportCount, sheetCount) {
		const element = document.getElementById('resultTitle');
		element.replaceChildren();
		const heading = document.createElement('div');
		heading.textContent = title;
		const metadata = document.createElement('small');
		metadata.textContent = `${reportCount.toLocaleString('fa-IR')} گزارش ماهانه · ${sheetCount.toLocaleString('fa-IR')} شیت`;
		element.append(heading, metadata);
		element.style.display = 'block';
	}
}
