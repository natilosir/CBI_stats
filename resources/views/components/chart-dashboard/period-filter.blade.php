	<section class="period-panel" aria-label="فیلتر گزارش">
		<div class="period-heading">
			<div>
				<h3>انتخاب دوره و شیت</h3>
				<p>سال، ماه و جدول موردنظر را انتخاب کنید تا گزارش کامل همان دوره نمایش داده شود.</p>
			</div>
			<span id="periodSummary" class="period-summary">در حال دریافت دوره‌ها...</span>
		</div>
		<div class="period-controls">
			<label>سال گزارش
				<select id="yearSelect" disabled><option value="">در حال بارگذاری...</option></select>
			</label>
			<label>ماه گزارش
				<select id="monthSelect" disabled><option value="all">کل سال</option></select>
			</label>
			<label>شیت / جدول
				<select id="sheetSelect" disabled><option value="all">تمام شیت‌ها</option></select>
			</label>
			<button class="btn period-apply" id="applyPeriodBtn" type="button" disabled>نمایش گزارش</button>
		</div>
	</section>
