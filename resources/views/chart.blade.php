<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>مرکز تحلیل داده‌های مالی</title>
	<meta name="chart-api-reports" content="{{ route('api.chart.reports') }}">
	<meta name="chart-api-sheets-base" content="{{ url('/api/chart/data-by-id') }}">
	<meta name="chart-api-search-base" content="{{ url('/api/chart/data') }}">
	@vite(['resources/js/app.js'])
</head>
<body>
	@include('components.chart-dashboard.header')

	<main class="page-shell">
		@include('components.chart-dashboard.page-intro')
		@include('components.chart-dashboard.period-filter')
		@include('components.chart-dashboard.report-content')
	</main>
</body>
</html>
