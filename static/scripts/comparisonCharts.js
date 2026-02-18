let shotComparisonStats = {};
let shotComparisonStatsUtil = {};
let shotComparisonStats2 = {};
let shotComparisonStatsUtil2 = {};
let combinedMap = {};

const clearCVCharts = () => {
	Object.keys(combinedMap).forEach(key => {
		// console.log({ key });
		if (key == '') {
			return;
		}
		d3.select(`#${key}_polygon1`).attr('points', '').remove();
		d3.select(`#${key}_polygon2`).attr('points', '').remove();
		d3.select(`#${key}_1`).attr('fill', 'transparent').remove();
		d3.select(`#${key}_2`).attr('fill', 'transparent').remove();
		d3.select(`#${key}`).attr('fill', 'transparent').remove();
	});
};

const resetComparisonData = () => {
	shotComparisonStats = {};
	shotComparisonStatsUtil = {};
	headerDict = {};
	shotComparisonStats2 = {};
	shotComparisonStatsUtil2 = {};
};

const createComparisonPolygons = () => {
	const numberOfRows = 16;
	const numberOfColumns = 17;
	// const comparisonChartWidth = 500;
	// const comparisonChartHeight = 500;

	const cellWidth = comparisonChartWidth / numberOfColumns;
	const cellHeight = (comparisonChartHeight - 40) / numberOfRows; // -40 since court image has less height

	const regionChart = d3.select('#comparisonChart1-chart');
	const regionGroupCircles = regionChart
		.append('g')
		.attr('id', 'region-group-circles')
		.attr('width', comparisonChartWidth)
		.attr('height', comparisonChartHeight)
		.style('transform', 'translate(25px, 45px)');

	const regionChart2 = d3.select('#comparisonChart2-chart');
	const regionGroupCircles2 = regionChart2
		.append('g')
		.attr('id', 'region-group-circles2')
		.attr('width', comparisonChartWidth)
		.attr('height', comparisonChartHeight)
		.style('transform', 'translate(25px, 45px)');

	const tooltip = d3.select('.tooltip').node()
		? d3.select('.tooltip')
		: d3
				.select('#courtChart-parent')
				.append('div')
				.attr('class', 'tooltip');
	tooltip.style('opacity', 0).style('font-size', '16px');

	for (let r = 0; r < numberOfRows; r++) {
		for (let c = 0; c < numberOfColumns; c++) {
			regionGroupCircles
				.append('rect')
				.attr('id', `cell_row_${r}_col_${c}_rect1`)
				.attr('width', cellWidth - 6)
				.attr('height', cellHeight)
				.attr('fill', 'transparent')
				.attr('x', c * cellWidth - 40 + cellWidth / 2)
				.attr('y', r * cellHeight - 40 + cellHeight / 2)
				.style('opacity', '1');

			regionGroupCircles
				.append('g')
				.attr('id', `cell_row_${r}_col_${c}_1`)
				.attr('class', 'cell')
				.attr('x', c * cellWidth - 40 + cellWidth / 2)
				.attr('y', r * cellHeight - 40 + cellHeight / 2)
				.attr('width', cellWidth - 6)
				.attr('height', cellHeight)
				.style('opacity', 1)
				.append('polygon')
				.attr('id', () => {
					return `cell_row_${r}_col_${c}_polygon1`;
				});
			regionGroupCircles2
				.append('rect')
				.attr('id', `cell_row_${r}_col_${c}_rect2`)
				.attr('width', cellWidth - 6)
				.attr('height', cellHeight)
				.attr('fill', 'transparent')
				.attr('x', c * cellWidth - 40 + cellWidth / 2)
				.attr('y', r * cellHeight - 40 + cellHeight / 2)
				.style('opacity', '1');

			regionGroupCircles2
				.append('g')
				.attr('id', `cell_row_${r}_col_${c}_2`)
				.attr('class', 'cell')
				.attr('x', c * cellWidth - 40 + cellWidth / 2)
				.attr('y', r * cellHeight - 40 + cellHeight / 2)
				.attr('width', cellWidth - 6)
				.attr('height', cellHeight)
				.style('opacity', 1)
				.append('polygon')
				.attr('id', () => {
					return `cell_row_${r}_col_${c}_polygon2`;
				});
		}
	}
};
const drawCVLegend = () => {
	const arrowCharts = [
		d3.select('#comparisonChart-arrow-up'),
		d3.select('#comparisonChart-arrow-down')
	];
	const needleCharts = [
		d3.select('#comparisonChart-needle-right'),
		d3.select('#comparisonChart-needle-left')
	];

	if (
		document.querySelector('input[name="cvType"]:checked')?.value ===
		'arrowhead'
	) {
		arrowCharts.forEach(chart => {
			chart.style('display', 'block');
		});
		needleCharts.forEach(chart => {
			chart.style('display', 'none');
		});
	} else {
		arrowCharts.forEach(chart => {
			chart.style('display', 'none');
		});
		needleCharts.forEach(chart => {
			chart.style('display', 'block');
		});
	}
};
const drawCVCharts = (data, player2Data) => {
	console.log('inside drawCVCharts');
	drawCVLegend();
	resetComparisonData();
	clearCVCharts();
	// const regionChart = d3.select('comparisonChart1-chart');
	const width = 500;
	const height = 500;
	const xScale = d3.scaleLinear().domain([-250, 250]).range([0, width]);
	const yScale = d3.scaleLinear().domain([-52, 418]).range([0, height]);
	let { headers, rowSet: playerDetails } = data.resultSets[0];
	let { rowSet: playerDetails2 } = player2Data.resultSets[0];
	let maxRegionFrequency = 0;
	let minRegionFrequency = Infinity;
	headers.forEach((key, idx) => {
		headerDict[key] = idx;
	});
	createComparisonPolygons();
	// if (
	// 	!regionChart.select('#region-group').node() &&
	// 	!regionChart.select('#region-group2').node()
	// ) {
	// 	createComparisonPolygons();
	// }

	// console.log(headerDict);
	// calculate stats
	playerDetails.forEach(detail => {
		let x_location = xScale(detail[headerDict.LOC_X]);
		let y_location = yScale(detail[headerDict.LOC_Y]);

		let zoneId = findZoneId(x_location, y_location);
		let regionId = findComparisonRegionId(x_location, y_location);

		if (!(zoneId in shotComparisonStatsUtil)) {
			shotComparisonStatsUtil[zoneId] = {
				total: 0,
				success: 0
			};
		}
		if (!(regionId in shotComparisonStats)) {
			shotComparisonStats[regionId] = {
				regionId,
				total: 1
			};
		} else {
			shotComparisonStats[regionId].total += 1;
		}

		if (detail[headerDict.SHOT_MADE_FLAG]) {
			if (shotComparisonStats[regionId].success) {
				shotComparisonStats[regionId].success += 1;
			} else {
				shotComparisonStats[regionId].success = 1;
			}
		}

		maxRegionFrequency = Math.max(
			maxRegionFrequency,
			shotComparisonStats[regionId].total
		);
		minRegionFrequency = Math.min(
			minRegionFrequency,
			shotComparisonStats[regionId].total
		);

		shotComparisonStatsUtil[zoneId].total += 1;
		if (detail[headerDict.EVENT_TYPE] !== 'Missed Shot') {
			shotComparisonStatsUtil[zoneId].success += 1;
		}
	});
	playerDetails2.forEach(detail => {
		let x_location = xScale(detail[headerDict.LOC_X]);
		let y_location = yScale(detail[headerDict.LOC_Y]);
		// let zoneId = findZoneId(x_location, y_location);
		let regionId = findComparisonRegionId(x_location, y_location);
		// console.log(zoneId, regionId, 'zoneId, regionId');
		// if (!(zoneId in shotComparisonStatsUtil2)) {
		// 	shotComparisonStatsUtil2[zoneId] = {
		// 		total: 0,
		// 		success: 0
		// 	};
		// }
		if (!(regionId in shotComparisonStats2)) {
			shotComparisonStats2[regionId] = {
				regionId,
				total: 1
			};
		} else {
			// console.log('here', regionId, shotComparisonStats2[regionId].total);
			shotComparisonStats2[regionId].total += 1;
		}
		if (detail[headerDict.SHOT_MADE_FLAG]) {
			if (shotComparisonStats2[regionId].success) {
				shotComparisonStats2[regionId].success += 1;
			} else {
				shotComparisonStats2[regionId].success = 1;
			}
		}
		maxRegionFrequency = Math.max(
			maxRegionFrequency,
			shotComparisonStats2[regionId].total
		);
		minRegionFrequency = Math.min(
			minRegionFrequency,
			shotComparisonStats2[regionId].total
		);

		// shotComparisonStatsUtil2[zoneId].total += 1;
		// if (detail[headerDict.EVENT_TYPE] !== 'Missed Shot') {
		// 	shotComparisonStatsUtil2[zoneId].success += 1;
		// }
	});
	// console.log(shotComparisonStatsUtil2, shotComparisonStats2, maxRegionFrequency);

	// const freqScale = d3
	// 	.scaleQuantile()
	// 	.domain([0, maxRegionFrequency])
	// 	.range([4, 8, 12, 16]);
	// const freqScaleGrid = d3
	// 	.scaleLinear()
	// 	.domain([0, maxRegionFrequency])
	// 	.range([0, 10]);

	Object.keys(shotComparisonStats).forEach(key => {
		combinedMap[key] = {
			total: shotComparisonStats[key].total,
			total2: 0,
			success: shotComparisonStats[key].success || 0,
			success2: 0,
			fg:
				(shotComparisonStats[key].success || 0) /
				shotComparisonStats[key].total,
			fg2: 0
		};
		// console.log(combinedMap[key]);
	});

	Object.keys(shotComparisonStats2).forEach(key => {
		if (key in combinedMap) {
			combinedMap[key].total2 = shotComparisonStats2[key].total;
			combinedMap[key].success2 = shotComparisonStats2[key].success || 0;
			combinedMap[key].fg2 =
				(shotComparisonStats2[key].success || 0) /
				shotComparisonStats2[key].total;
		} else {
			combinedMap[key] = {
				total: 0,
				total2: shotComparisonStats2[key].total,
				success: 0,
				success2: shotComparisonStats2[key].success || 0,
				fg: 0,
				fg2:
					(shotComparisonStats2[key].success || 0) /
					shotComparisonStats2[key].total
			};
		}
	});
	// console.log({ combinedMap });
	// max and min difference in fg between player1 and player2
	let maxDifferenceInFG = -Infinity;
	let minDifferenceInFG = Infinity;
	Object.keys(combinedMap).forEach(key => {
		if (key == '') {
			return;
		}
		let diff = combinedMap[key].fg2 - combinedMap[key].fg;
		maxDifferenceInFG = Math.max(maxDifferenceInFG, diff);
		minDifferenceInFG = Math.min(minDifferenceInFG, diff);
	});

	Object.keys(combinedMap).forEach(key => {
		if (key == '') {
			return;
		}
		if (
			document.querySelector('input[name="cvType"]:checked')?.value ===
			'arrowhead'
		) {
			drawTriangle(
				`#${key}_polygon${
					combinedMap[key].total < combinedMap[key].total2 ? 1 : 2
				}`,
				combinedMap[key].total,
				combinedMap[key].total2,
				combinedMap[key].fg,
				combinedMap[key].fg2,
				maxRegionFrequency,
				minRegionFrequency,
				maxDifferenceInFG,
				minDifferenceInFG,
				combinedMap[key].total > combinedMap[key].total2
			);
		} else
			drawNeedle(
				`#${key}`,
				combinedMap[key].total,
				combinedMap[key].total2,
				combinedMap[key].fg,
				combinedMap[key].fg2,
				maxRegionFrequency,
				minRegionFrequency,
				maxDifferenceInFG,
				minDifferenceInFG,
				combinedMap[key].total > combinedMap[key].total2
			);
	});
};
// const clearCourtChart = keepChartType => {
// 	if (keepChartType !== 'Zone') {
// 		clearZoneChart();
// 	}
// 	if (keepChartType !== 'Region') {
// 		clearRegionChart();
// 	}
// };

const findComparisonRegionId = (x_location, y_location) => {
	const numberOfRows = 16;
	const numberOfColumns = 17;
	const width = 500;
	const height = 500;
	const cellWidth = width / numberOfColumns;
	const cellHeight = (height - 40) / numberOfRows;
	const r = Math.min(Math.floor(y_location / cellHeight), numberOfRows);
	const c = Math.min(Math.floor(x_location / cellWidth), numberOfColumns);
	return `cell_row_${r}_col_${c}`;
};
