import { reportApi } from './report-api.js';
import { getLatestStoredReport } from '../../../shared/periods.js';

export class ReportCatalogService {
	constructor(api = reportApi) {
		this.api = api;
		this.reports = [];
	}

	async load() {
		const payload = await this.api.getCatalog();
		this.reports = Array.isArray(payload.reports) ? payload.reports : [];
		return this.reports;
	}

	getAvailableReports(year = null) {
		return this.reports.filter(report =>
			(year === null || String(report.year) === String(year)) &&
			Array.isArray(report.sheets) &&
			report.sheets.length > 0 &&
			/^\d{6}$/.test(String(report.period_key || ''))
		);
	}

	getYears() {
		return [...new Set(this.getAvailableReports().map(report => String(report.year)))]
			.sort((left, right) => right.localeCompare(left));
	}

	getLatestReport(year = null) {
		return getLatestStoredReport(this.getAvailableReports(), year);
	}

	getReportsForPeriod(year, month) {
		return this.getAvailableReports(year)
			.filter(report => month === 'all' || String(report.month_number).padStart(2, '0') === month)
			.sort((left, right) => String(left.period_key).localeCompare(String(right.period_key)));
	}

	getSheetNames(year, month) {
		const reports = this.getReportsForPeriod(year, month);
		const names = new Set();
		reports.forEach(report => (report.sheets || []).forEach(sheet => names.add(sheet.name)));
		return [...names].sort((left, right) => left.localeCompare(right, 'fa'));
	}
}
