import { escapeHtml } from '../../../shared/html.js';
import { truncateCellText } from '../../../shared/text.js';

export function renderSheetGrids(sheetGrids, periodLabel = '', append = false, selectedSheetName = 'all') {
	const section = document.getElementById('sheetsSection');
	if (!append) {
		section.style.display = 'block';
		section.replaceChildren();
		const divider = document.createElement('div');
		divider.className = 'section-divider';
		divider.innerHTML = '<h2>📋 گزارش کامل جداول</h2>';
		section.appendChild(divider);
	}

	const entries = Object.values(sheetGrids || {});
	const visibleEntries = entries.filter(sheetData => {
		const name = sheetData.sheet?.name?.value ?? sheetData.sheet?.name_value ?? 'بدون نام';
		return selectedSheetName === 'all' || name === selectedSheetName;
	});

	if (!visibleEntries.length) {
		if (!append || section.querySelectorAll('.sheet-wrapper').length === 0) {
			const empty = document.createElement('div');
			empty.style.cssText = 'text-align:center;color:var(--muted);padding:36px 12px';
			empty.textContent = 'برای این دوره و شیت، داده‌ای ثبت نشده است.';
			section.appendChild(empty);
		}
		return;
	}

	if (periodLabel) {
		const heading = document.createElement('div');
		heading.className = 'period-month-heading';
		heading.textContent = periodLabel;
		section.appendChild(heading);
	}

	visibleEntries.forEach(sheetData => {
		const sheet = sheetData.sheet;
		const grid = sheetData.grid;
		const totalRows = parseInt(sheetData.totalRows, 10) || 0;
		const totalCols = parseInt(sheetData.totalCols, 10) || 0;
		if (!totalRows || !totalCols) return;

		const covered = {};
		let tableHTML = '<table class="excel-grid"><tbody>';
		for (let r = 1; r <= totalRows; r++) {
			tableHTML += '<tr>';
			for (let c = 1; c <= totalCols; c++) {
				if (covered[`${r},${c}`]) continue;
				const cell = grid[r]?.[c] ?? null;
				const rowspan = Math.max(1, parseInt(cell?.row_span ?? 1, 10));
				const colspan = Math.max(1, parseInt(cell?.col_span ?? 1, 10));
				for (let dr = 0; dr < rowspan; dr++) {
					for (let dc = 0; dc < colspan; dc++) {
						if (dr === 0 && dc === 0) continue;
						covered[`${r + dr},${c + dc}`] = true;
					}
				}
				const val = cell?.dictionary?.value ?? '';
				tableHTML += `<td rowspan="${rowspan}" colspan="${colspan}">${escapeHtml(truncateCellText(val))}</td>`;
			}
			tableHTML += '</tr>';
		}
		tableHTML += '</tbody></table>';

		const sheetName = sheet?.name?.value ?? sheet?.name_value ?? 'بدون نام';
		const wrapper = document.createElement('div');
		wrapper.className = 'sheet-wrapper';
		wrapper.innerHTML = `
			<div class="sheet-top">
				<span class="sheet-name">${escapeHtml(sheetName)}</span>
				<span class="sheet-index">شیت ${escapeHtml(sheet?.index ?? '')}</span>
			</div>
			<div class="table-scroll">${tableHTML}</div>
			<div class="sheet-footer">${totalRows.toLocaleString('fa-IR')} سطر &bull; ${totalCols.toLocaleString('fa-IR')} ستون</div>`;
		section.appendChild(wrapper);
	});
}
