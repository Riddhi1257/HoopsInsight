let shotRegionStatsCell = [{}, {}, {}];
let shotZoneStatsUtilCell = [{}, {}, {}];

const clearRegionChartCell = idx => {
	Object.entries(shotRegionStatsCell[idx]).forEach(([key, value], _) => {
		if (key == '') {
			return;
		}
		d3.select(`#${key}_ccircle_${idx}`)
			.transition()
			.duration(1000)
			.style('fill', 'transparent')
			.remove();
	});
	d3.select(`#cregion-group_${idx}`).transition().delay(1000).remove();
	d3.select(`#cregion-group-circles_${idx}`)
		.transition()
		.delay(1000)
		.remove();
};

const clearRegionDataCell = () => {};

const resetRegionDataCell = idx => {
	// Object.entries(shotRegionStatsCell[idx]).forEach(([key, value], _) => {
	// 	if (key == '') {
	// 		return;
	// 	}
	// 	// console.log({key})
	// 	d3.select(`#${key}.cell`)
	// 		.transition()
	// 		.duration(1000)
	// 		.style('fill', 'transparent');
	// });
	shotRegionStatsCell[idx] = {};
	shotZoneStatsUtilCell[idx] = {};
	// headerDict = {};
};

const createRegionsCell = idx => {
	const numberOfRows = 16;
	const numberOfColumns = 17;
	const width = courtChartWidth;
	const height = courtChartHeight;
	const cellWidth = width / numberOfColumns;
	const cellHeight = (height - 40) / numberOfRows; // -40 since court image has less height
	const regionChart = d3.select(`#courtChart-chart${idx}`);
	const regionGroupCircles = regionChart
		.append('g')
		.attr('id', `cregion-group-circles_${idx}`)
		.attr('width', width)
		.attr('height', height)
		.attr('transform', `translate(${25}, ${40})`);
	const regionGroup = regionChart
		.append('g')
		.attr('id', `cregion-group_${idx}`)
		.attr('width', width)
		.attr('height', height)
		.attr('transform', `translate(${25}, ${40})`);
	const tooltip = d3.select('.tooltip').node()
		? d3.select('.tooltip')
		: d3
				.select(`#courtChart-parent${idx}`)
				.append('div')
				.attr('class', 'tooltip');
	tooltip.style('opacity', 0).style('font-size', '16px');
	const mouseover = function (event, d) {
		// console.log(event.x, event.y, 'document')
		// console.log(event.screenX, event.screenY, 'screen')
		// console.log(event.pageX, event.pageY, 'page')
		// console.log(event.target.id)
		let shotRegionId = event.target.id;
        let tempArr = shotRegionId.split('_');
        tempArr.pop();
        shotRegionId = tempArr.join('_').slice(1);
		tooltip.transition().duration(200).style('opacity', 1);
		tooltip
			.html(
				`<span style='color:grey'>${
					shotRegionStatsCell[idx][shotRegionId]?.total || 0
				}</span>`
			)
			.style('left', event.pageX + 10 + 'px')
			.style('top', event.pageY - 60 + 'px');
		// d3.selectAll('.zone-plot').style('opacity', 0.3)
		d3.select(`#${d?.id || event.target.id}`)
			.style('stroke', 'white')
			.style('stroke-width', '2px')
			.style('opacity', '0.7')
			.style('fill', 'transparent');
	};

	const mousemove = function (event, d) {
		// console.log(event.pageX, event.pageY, 'move')
		tooltip
			.style('left', event.pageX + 10 + 'px')
			.style('top', event.pageY - 60 + 'px');
	};

	const mouseleave = function (event, d) {
		tooltip.transition().duration(200).style('opacity', 0);
		// d3.selectAll('.zone-plot').style('opacity', 0.7);
		d3.select(`#${d?.id || event.target.id}`)
			.style('stroke', 'none')
			.style('opacity', '0');
	};

	for (let r = 0; r < numberOfRows; r++) {
		for (let c = 0; c < numberOfColumns; c++) {
			regionGroupCircles
				.append('circle')
				.attr('id', `cell_row_${r}_col_${c}_ccircle_${idx}`)
				.attr('class', 'region-circles')
				.attr('r', '0')
				.attr('cx', c * cellWidth - 25 + cellWidth / 2)
				.attr('cy', r * cellHeight - 20 + cellHeight / 2)
				.style('fill', 'red');
			// .style('opacity', '0');
			// .on("mouseover", mouseover)
			// .on("mousemove", mousemove)
			// .on("mouseleave", mouseleave);

			regionGroup
				.append('rect')
				.attr('id', `ccell_row_${r}_col_${c}_${idx}`)
				.attr('class', 'cell')
				.attr('x', c * cellWidth - 25)
				.attr('y', r * cellHeight - 20)
				.attr('width', cellWidth)
				.attr('height', cellHeight)
				// .style("fill", "whitesmoke")
				// .style('border', '1px solid white')
				.style('opacity', 0)
				.on('mouseover', mouseover)
				.on('mousemove', mousemove)
				.on('mouseleave', mouseleave);
		}
	}
};

var drawShotCells = (data, ind) => {
	console.log('called: drawShotCells');

	resetRegionDataCell(ind);
	const regionChart = d3.select(`#courtChart-chart${ind}`);
	const width = courtChartWidth;
	const height = courtChartHeight;
	const xScale = d3.scaleLinear().domain([-240, 240]).range([0, width]);
	const yScale = d3
		.scaleLinear()
		.domain([-30, 440])
		.range([20, height - 20]);
	let { headers, rowSet: playerDetails } = data.resultSets[0];
	headers.forEach((key, idx) => {
		headerDict[key] = idx;
	});

	let maxRegionFrequency = 0;

	const startX = regionChart.node().getBoundingClientRect().x;
	const startY = regionChart.node().getBoundingClientRect().y;
	console.log(startX, startY, 'start');
	if (!regionChart.select(`#cregion-group_${ind}`).node()) {
		createRegionsCell(ind);
	}

	// calculate stats
	playerDetails.forEach(detail => {
		let x_location = xScale(detail[headerDict.LOC_X]);
		let y_location = yScale(detail[headerDict.LOC_Y]);
		let zoneId = findZoneId(x_location, y_location);
		let regionId = findRegionId(x_location, y_location);
		// console.log({ x_location, y_location, zoneId, regionId });
		// if (!(zoneId in shotZoneStatsUtilCell)) {
		// 	shotZoneStatsUtilCell[zoneId] = {
		// 		total: 0,
		// 		success: 0
		// 	};
		// }
		if (!(regionId in shotRegionStatsCell[ind])) {
			shotRegionStatsCell[ind][regionId] = {
				regionId,
				total: 1,
				success: 0
			};
		} else {
			shotRegionStatsCell[ind][regionId].total += 1;
		}

		maxRegionFrequency = Math.max(
			maxRegionFrequency,
			shotRegionStatsCell[ind][regionId].total
		);
		// console.log(detail[headerDict.SHOT_MADE_FLAG]);
		if (detail[headerDict.SHOT_MADE_FLAG]) {
			shotRegionStatsCell[ind][regionId].success += 1;
		}
	});

	const freqScale = d3
		.scaleQuantile()
		.domain([0, maxRegionFrequency])
		.range([4, 8, 12, 16]);

	Object.entries(shotRegionStatsCell[ind]).forEach(([key, value], _) => {
		if (key == '') {
			return;
		}
		// console.log(value.total, freqScale(value.total))
		// console.log(value.total, freqScale(value.total));
		// console.log('here')
		const blueToOrangeInterpolator = t => {
			return t < 0.5
				? d3.interpolateBlues((0.5 - t) * 2) // Scale t to [0, 1] for the blue half
				: d3.interpolateOranges((t - 0.5) * 2); // Scale t to [0, 1] for the orange half
		};
		const cellColorScale = d3
			.scaleSequential(blueToOrangeInterpolator)
			.domain([0, 9]);
		// console.log({ value });
		d3.select(`#${key}_ccircle_${ind}`)
			.transition()
			.duration(1000)
			.delay(2000)
			.attr('r', freqScale(value.total))
			.style(
				'fill',
				newColorScale(getColorBand(((value.success || 0) / value.total) * 100))
				// cellColorScale(
				// 	Math.round(((value.success || 0) / value.total) * 10)
				// )
			)
			.style('opacity', 0.8);
	});
};
