import Chart from 'chart.js/auto';
import { chartPalette } from '../config/chart-palette.js';
import { crosshairPlugin } from '../plugins/crosshair.plugin.js';
import { getChronologicalIndexes } from '../../../shared/periods.js';
import { observeChartLayout, syncChartPlotHeights } from '../services/chart-layout.service.js';

Chart.register(crosshairPlugin);

let stopObservingChartLayout = () => {};

export function renderCharts(data, chartInstances) {
	const container = document.getElementById('chartsContainer');
	container.replaceChildren();
	container.style.display = 'flex';
	container.style.flexDirection = 'column';
	container.style.flexWrap = 'nowrap';
	stopObservingChartLayout();
	stopObservingChartLayout = observeChartLayout(container, chartInstances);
	const sourceLabels = Array.isArray(data.labels) ? data.labels : [];
	const sourceDatasets = data.datasets || {};
	const chronologicalIndexes = getChronologicalIndexes(data.periods, sourceLabels.length);
	const chronologicalLabels = chronologicalIndexes.map(index => sourceLabels[index]);
	const datasets = Object.fromEntries(
		Object.entries(sourceDatasets).map(([key, values]) => [
			key,
			chronologicalIndexes.map(index => Array.isArray(values) ? values[index] ?? null : null)
		])
	);
	const labels = chronologicalLabels;

	Object.keys( datasets ).forEach( key => {
		const values = datasets[key];
		const p      = chartPalette[key] || {
			border: '#94A3B8',
			bg: 'rgba(148,163,184,0.08)',
			dot: '#94A3B8',
			label: key,
			badge: key
		};
		const isLog  = ( key === 'value' && values.filter( value => value !== null && value !== undefined ).every( value => Number(value) > 0 ) );

		// ساخت کارت
		const card               = document.createElement( 'div' );
		card.className           = 'chart-card';
		card.style.display       = 'flex';
		card.style.flexDirection = 'column';
		card.style.flex = '0 0 100%';
		card.style.width = '100%';
		card.style.maxWidth = '100%';
		card.style.boxSizing = 'border-box';
		card.style.setProperty('height', 'auto', 'important');
		card.style.setProperty('min-height', '0', 'important');

		// هدر
		const header            = document.createElement( 'div' );
		header.className        = 'chart-header';
		header.style.flexShrink = '0';
		header.innerHTML        = `
            <span class="chart-dot" style="background:${p.dot}"></span>
            <h3>${p.label}</h3>
            <span class="chart-badge">${p.badge}${isLog ? ' · Log Scale' : ''}</span>
        `;
		card.appendChild( header );

		// بدنه (ظرف canvas)
		const body           = document.createElement( 'div' );
		body.className       = 'chart-body';
		body.style.flex      = '1';
		body.style.position  = 'relative';
		body.style.minHeight = '0';           // برای flex

		// المان canvas با ارتفاع ۱۰۰٪ بدنه
		const canvas         = document.createElement( 'canvas' );
		canvas.id            = `canvas-${key}`;
		canvas.setAttribute( 'dir', 'ltr' );
		canvas.style.direction = 'ltr';
		canvas.style.unicodeBidi = 'isolate';
		canvas.style.width   = '100%';
		canvas.style.height  = '100%';
		canvas.style.display = 'block';

		body.appendChild( canvas );
		card.appendChild( body );
		container.appendChild( card );

		// ─── ایجاد نمودار ───
		const ctx  = canvas.getContext( '2d' );
		const grad = ctx.createLinearGradient( 0, 0, 0, 420 );
		grad.addColorStop( 0, p.bg.replace( '0.08)', '0.30)' ) );
		grad.addColorStop( 1, p.bg.replace( '0.08)', '0)' ) );

		const chart = new Chart( ctx, {
			type: 'line',
			data: {
				labels,
				datasets: [
					{
						label: p.label,
						data: values,
						borderColor: p.border,
						backgroundColor: grad,
						borderWidth: 2.5,
						pointRadius: labels.length > 60 ? 0 : 3,
						pointHoverRadius: 8,
						pointBackgroundColor: p.border,
						pointBorderColor: '#161B22',
						pointBorderWidth: 2,
						pointHoverBorderWidth: 3,
						tension: 0.35,
						fill: true,
					}
				]
			},
			options: {
				responsive: true,
				rtl: false,
				textDirection: 'ltr',
				locale: 'fa-IR',
				// Keep chronological time flowing left-to-right even inside the RTL Persian UI.
				indexAxis: 'x',
				maintainAspectRatio: false,    // اجازه می‌دهد ارتفاع توسط CSS کنترل شود
				layout: {
					padding: {
						left: 20,
						right: 20,
						top: 10,
						bottom: 10
					}
				},
				interaction: {
					mode: 'index',
					intersect: false
				},
				plugins: {
					legend: { display: false },
					tooltip: {
						enabled: true,
						rtl: true,
						backgroundColor: 'rgba(22, 27, 34, 0.98)',
						borderColor: p.border,
						borderWidth: 2,
						titleColor: '#E6EDF3',
						bodyColor: '#E6EDF3',
						padding: {
							top: 20,
							bottom: 20,
							left: 24,
							right: 24
						},
						cornerRadius: 12,
						titleFont: {
							family: 'IRANSans, Tahoma',
							size: 18,
							weight: 'bold'
						},
						bodyFont: {
							family: 'IRANSans, Tahoma',
							size: 16,
							weight: '600'
						},
						titleMarginBottom: 14,
						bodySpacing: 12,
						displayColors: true,
						boxWidth: 18,
						boxHeight: 18,
						boxPadding: 10,
						usePointStyle: true,
						caretSize: 12,
						caretPadding: 16,
						callbacks: {
							title: function(context) {
								return `📅 ${context[0].label}`;
							},
							label: function(context) {
								const value = context.parsed.y;
								if ( value === null || value === undefined ) return '';
								return `  ${p.label}: ${value.toLocaleString( 'fa-IR', { maximumFractionDigits: 2 } )}`;
							},
							labelColor: function(context) {
								return {
									borderColor: p.border,
									backgroundColor: p.border,
									borderWidth: 2,
									borderRadius: 8,
								};
							}
						}
					}
				},
				scales: {
					x: {
						type: 'category',
						position: 'bottom',
						reverse: false,
						 grid: { color: 'rgba(255,255,255,0.04)' },
						ticks: {
							reverse: false,
							textDirection: 'ltr',
							color: '#7D8590',
							font: {
								family: 'IRANSans, Tahoma',
								size: 11
							},
							maxTicksLimit: 14,
							maxRotation: 35,
						}
					},
					y: {
						type: isLog ? 'logarithmic' : 'linear',
						grid: { color: 'rgba(255,255,255,0.05)' },
						ticks: {
							color: '#7D8590',
							font: {
								family: 'IRANSans, Tahoma',
								size: 11
							},
							callback(v) {
								if ( isLog && v <= 0 ) return '';
								if ( Math.abs( v ) >= 1e12 ) return ( v / 1e12 ).toLocaleString( 'fa-IR' ) + 'T';
								if ( Math.abs( v ) >= 1e9 ) return ( v / 1e9 ).toLocaleString( 'fa-IR' ) + 'B';
								if ( Math.abs( v ) >= 1e6 ) return ( v / 1e6 ).toLocaleString( 'fa-IR' ) + 'M';
								return v.toLocaleString( 'fa-IR' );
							}
						}
					}
				},
				animation: {
					duration: 600,
					easing: 'easeOutQuart'
				}
			}
		} );

		chartInstances.push(chart);
		requestAnimationFrame(() => syncChartPlotHeights(container, chartInstances));
	} );

	// پس از رسم همه، یکبار resize اجباری برای تطابق با اندازه‌های واقعی
	requestAnimationFrame(() => syncChartPlotHeights(container, chartInstances));
}