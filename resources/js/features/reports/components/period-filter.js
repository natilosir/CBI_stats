import { monthNames } from '../../../shared/periods.js';

function replaceOptions(select, options, emptyLabel = 'موردی موجود نیست') {
	select.replaceChildren();
	if (!options.length) {
		const option = document.createElement('option');
		option.value = '';
		option.textContent = emptyLabel;
		select.appendChild(option);
		select.disabled = true;
		return;
	}

	options.forEach(({ value, label }) => {
		const option = document.createElement('option');
		option.value = String(value);
		option.textContent = label;
		select.appendChild(option);
	});
	select.disabled = false;
}

export class PeriodFilter {
	constructor(catalogService, onApply) {
		this.catalog = catalogService;
		this.onApply = onApply;
		this.selectedSheetName = 'all';
		this.elements = {
			year: document.getElementById('yearSelect'),
			month: document.getElementById('monthSelect'),
			sheet: document.getElementById('sheetSelect'),
			apply: document.getElementById('applyPeriodBtn'),
			summary: document.getElementById('periodSummary'),
		};
	}

	initialize() {
		const years = this.catalog.getYears();
		replaceOptions(this.elements.year, years.map(year => ({ value: year, label: year })));
		const latestReport = this.catalog.getLatestReport();

		if (!latestReport) {
			this.elements.summary.textContent = 'گزارش پردازش‌شده‌ای موجود نیست';
			this.elements.apply.disabled = true;
			return false;
		}

		this.elements.year.value = String(latestReport.year);
		this.updateMonths(String(latestReport.month_number).padStart(2, '0'));
		this.elements.apply.disabled = false;
		this.elements.summary.textContent = `${this.catalog.getAvailableReports().length.toLocaleString('fa-IR')} گزارش ماهانه در دسترس`;

		this.elements.year.addEventListener('change', () => {
			this.selectedSheetName = 'all';
			const latestForYear = this.catalog.getLatestReport(this.elements.year.value);
			this.updateMonths(latestForYear ? String(latestForYear.month_number).padStart(2, '0') : 'all');
		});
		this.elements.month.addEventListener('change', () => {
			this.selectedSheetName = 'all';
			this.updateSheets();
		});
		this.elements.sheet.addEventListener('change', event => {
			this.selectedSheetName = event.target.value;
		});
		this.elements.apply.addEventListener('click', () => this.onApply(this.getSelection()));

		return true;
	}

	updateMonths(preferredMonth = 'all') {
		const reports = this.catalog.getAvailableReports(this.elements.year.value);
		const availableMonths = [...new Set(reports.map(report => String(report.month_number).padStart(2, '0')))]
			.sort((left, right) => left.localeCompare(right));
		const options = [{ value: 'all', label: 'کل سال' }, ...availableMonths.map(month => ({
			value: month,
			label: monthNames[month] || month,
		}))];
		replaceOptions(this.elements.month, options);
		this.elements.month.value = options.some(option => option.value === preferredMonth)
			? preferredMonth
			: (availableMonths.at(-1) || 'all');
		this.updateSheets();
	}

	updateSheets() {
		const names = this.catalog.getSheetNames(this.elements.year.value, this.elements.month.value);
		const options = [{ value: 'all', label: 'تمام شیت‌ها' }, ...names.map(name => ({ value: name, label: name }))];
		replaceOptions(this.elements.sheet, options);
		this.elements.sheet.value = options.some(option => option.value === this.selectedSheetName)
			? this.selectedSheetName
			: 'all';
		this.selectedSheetName = this.elements.sheet.value;
	}

	getSelection() {
		return {
			year: this.elements.year.value,
			month: this.elements.month.value,
			sheetName: this.elements.sheet.value,
		};
	}
}
