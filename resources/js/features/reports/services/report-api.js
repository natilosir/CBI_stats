/**
 * HTTP boundary for report and financial-chart endpoints.
 *
 * Blade route metadata is preferred. The known Laravel route paths are used
 * as a safe fallback because older cached Blade views may not contain the
 * metadata tags yet.
 */
const API_ENDPOINTS = Object.freeze({
	reports: '/api/chart/reports',
	sheets: '/api/chart/data-by-id',
	search: '/api/chart/data',
});

function getMetaUrl(name, fallback) {
	const element = document.querySelector(`meta[name="${name}"]`);
	const configuredUrl = element?.content?.trim();

	if (configuredUrl) return configuredUrl;

	console.warn(
		`[Chart API] Missing meta[name="${name}"]; using fallback endpoint ${fallback}.`
	);

	return new URL(fallback, document.baseURI).toString();
}

function buildEndpoint(base, suffix = '') {
	const normalizedBase = String(base || '').trim();
	if (!normalizedBase) {
		throw new Error('آدرس API تنظیم نشده است؛ مسیرهای Laravel را بررسی کنید.');
	}

	return `${normalizedBase.replace(/\/$/, '')}${suffix}`;
}

async function requestJson(url) {
	console.info(`[Chart API] GET ${url}`);

	const response = await fetch(url, {
		method: 'GET',
		credentials: 'same-origin',
		headers: {
			Accept: 'application/json',
			'X-Requested-With': 'XMLHttpRequest',
		},
	});

	const contentType = response.headers.get('content-type') || '';
	const responseText = await response.text();
	let payload = null;

	if (contentType.toLowerCase().includes('application/json')) {
		try {
			payload = responseText ? JSON.parse(responseText) : {};
		} catch {
			throw new Error(`پاسخ JSON نامعتبر از ${response.url || url}`);
		}
	}

	if (!response.ok) {
		const serverMessage = payload?.message || payload?.error;
		throw new Error(serverMessage || `خطای سرور ${response.status} در ${response.url || url}`);
	}

	if (!payload || typeof payload !== 'object') {
		const preview = responseText.slice(0, 180).replace(/\s+/g, ' ');
		throw new Error(
			`پاسخ API از نوع JSON نیست (${response.status}). آدرس: ${response.url || url}. پاسخ: ${preview}`
		);
	}

	return payload;
}

export const reportApi = Object.freeze({
	getCatalog: () => requestJson(
		getMetaUrl('chart-api-reports', API_ENDPOINTS.reports)
	),

	getSheets: reportId => requestJson(buildEndpoint(
		getMetaUrl('chart-api-sheets-base', API_ENDPOINTS.sheets),
		`/${encodeURIComponent(reportId)}`
	)),

	searchFinancial: query => requestJson(buildEndpoint(
		getMetaUrl('chart-api-search-base', API_ENDPOINTS.search),
		`/${encodeURIComponent(query)}`
	)),
});
