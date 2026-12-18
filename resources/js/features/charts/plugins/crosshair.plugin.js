export const crosshairPlugin = {
	id: 'customCrosshair',
	afterEvent(chart, args) {
		const { event } = args;
		if ( event.type === 'mousemove' ) {
			chart._crosshairX      = event.x;
			chart._crosshairActive = true;

			const elements = chart.getElementsAtEventForMode( event, 'index', { intersect: false }, false );
			if ( elements.length > 0 ) {
				const firstElement = elements[0];
				const datasetIndex = firstElement.datasetIndex;
				const index        = firstElement.index;
				const meta         = chart.getDatasetMeta( datasetIndex );
				const element      = meta.data[index];

				chart._crosshairDataY     = element.y;
				chart._crosshairDataValue = chart.data.datasets[datasetIndex].data[index];
				chart._crosshairDataColor = chart.data.datasets[datasetIndex].borderColor;
			}
		} else if ( event.type === 'mouseout' ) {
			chart._crosshairActive = false;
		}
		chart.draw();
	},
	afterDraw(chart) {
		if ( !chart._crosshairActive ) return;

		const {
			      ctx,
			      chartArea: {
				      left,
				      right,
				      top,
				      bottom
			      }
		      } = chart;
		const x = chart._crosshairX;
		const y = chart._crosshairDataY;

		if ( x < left || x > right ) return;

		ctx.save();

		// ─── خط عمودی ───
		ctx.setLineDash( [ 5, 5 ] );
		ctx.lineWidth   = 1;
		ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
		ctx.beginPath();
		ctx.moveTo( x, top );
		ctx.lineTo( x, bottom );
		ctx.stroke();

		// ─── خط افقی (روی نقطه داده) ───
		if ( y >= top && y <= bottom ) {
			ctx.beginPath();
			ctx.moveTo( left, y );
			ctx.lineTo( right, y );
			ctx.stroke();

			ctx.setLineDash( [] );
			ctx.fillStyle   = chart._crosshairDataColor || '#58A6FF';
			ctx.strokeStyle = '#161B22';
			ctx.lineWidth   = 2;
			ctx.beginPath();
			ctx.arc( x, y, 6, 0, Math.PI * 2 );
			ctx.fill();
			ctx.stroke();
		}

		ctx.setLineDash( [] );

		// ─── برچسب محور X (پایین) ───
		const xScale = chart.scales.x;
		const xValue = xScale.getValueForPixel( x );
		const xLabel = chart.data.labels[Math.round( xValue )] || '';

		if ( xLabel ) {
			ctx.font        = 'bold 14px IRANSans, Tahoma';
			const textWidth = ctx.measureText( xLabel ).width;
			const labelX    = Math.max( left, Math.min( x - textWidth / 2 - 12, right - textWidth - 24 ) );

			ctx.fillStyle   = '#30363D';
			ctx.strokeStyle = 'rgba(255,255,255,0.3)';
			ctx.lineWidth   = 1.5;
			ctx.beginPath();
			ctx.roundRect( labelX, bottom + 8, textWidth + 24, 32, 8 );
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle    = '#E6EDF3';
			ctx.textAlign    = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText( xLabel, labelX + textWidth / 2 + 12, bottom + 24 );
		}

		// ─── برچسب محور Y (چپ) ───
		if ( y >= top && y <= bottom && chart._crosshairDataValue !== null && chart._crosshairDataValue !== undefined ) {
			const dataValue = chart._crosshairDataValue;
			let formattedValue;

			if ( Math.abs( dataValue ) >= 1e12 ) {
				formattedValue = ( dataValue / 1e12 ).toLocaleString( 'fa-IR', { maximumFractionDigits: 2 } ) + ' T';
			} else if ( Math.abs( dataValue ) >= 1e9 ) {
				formattedValue = ( dataValue / 1e9 ).toLocaleString( 'fa-IR', { maximumFractionDigits: 2 } ) + ' B';
			} else if ( Math.abs( dataValue ) >= 1e6 ) {
				formattedValue = ( dataValue / 1e6 ).toLocaleString( 'fa-IR', { maximumFractionDigits: 2 } ) + ' M';
			} else {
				formattedValue = dataValue.toLocaleString( 'fa-IR', { maximumFractionDigits: 2 } );
			}

			ctx.font        = 'bold 16px IRANSans, Tahoma';
			const textWidth = ctx.measureText( formattedValue ).width;
			const labelY    = Math.max( top, Math.min( y - 20, bottom - 40 ) );

			const pointColor = chart._crosshairDataColor || '#58A6FF';
			ctx.fillStyle    = pointColor;
			ctx.strokeStyle  = 'rgba(255,255,255,0.4)';
			ctx.lineWidth    = 2;

			const labelWidth  = textWidth + 32;
			const labelHeight = 40;
			const labelX      = left + 15;

			ctx.beginPath();
			ctx.roundRect( labelX, labelY, labelWidth, labelHeight, 10 );
			ctx.fill();
			ctx.stroke();

			ctx.shadowColor   = 'rgba(0,0,0,0.3)';
			ctx.shadowBlur    = 8;
			ctx.shadowOffsetX = 2;
			ctx.shadowOffsetY = 2;

			ctx.fillStyle    = '#FFFFFF';
			ctx.textAlign    = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText( formattedValue, labelX + labelWidth / 2, labelY + labelHeight / 2 );

			ctx.shadowColor   = 'transparent';
			ctx.shadowBlur    = 0;
			ctx.shadowOffsetX = 0;
			ctx.shadowOffsetY = 0;
		}

		ctx.restore();
	}
};
