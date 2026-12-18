/**
 * Persian month labels and chronological period helpers.
 */
export const monthNames = Object.freeze({
	'01': 'فروردین', '02': 'اردیبهشت', '03': 'خرداد', '04': 'تیر',
	'05': 'مرداد', '06': 'شهریور', '07': 'مهر', '08': 'آبان',
	'09': 'آذر', '10': 'دی', '11': 'بهمن', '12': 'اسفند',
});

export function getChronologicalIndexes(periods, labelCount) {
	if (!Array.isArray(periods) || periods.length !== labelCount) {
		return Array.from({ length: labelCount }, (_, index) => index);
	}

	return periods
		.map((period, index) => ({ period: String(period), index }))
		.sort((left, right) =>
			left.period.localeCompare(right.period, 'en', { numeric: true }) ||
			left.index - right.index
		)
		.map(item => item.index);
}

export function getLatestStoredReport(reports, year = null) {
	return reports
		.filter(report =>
			(year === null || String(report.year) === String(year)) &&
			Array.isArray(report.sheets) &&
			report.sheets.length > 0 &&
			/^\d{6}$/.test(String(report.period_key || ''))
		)
		.sort((left, right) => String(right.period_key).localeCompare(String(left.period_key)))[0] ?? null;
}
