const CIRCLE_RADIUS = 3;
const numberOfRows = 16;
const numberOfColumns = 17;
const comparisonChartWidth = 425;
const comparisonChartHeight = 400;
const cellWidth = comparisonChartWidth / numberOfColumns;
const cellHeight = (comparisonChartHeight - 40) / numberOfRows;

function drawNeedle(
	svgSelector,
	frequencyA,
	frequencyB,
	fg,
	fg2,
	maxRegionFrequency,
	minRegionFrequency,
	maxDifferenceInFG,
	minDifferenceInFG,
	reverse
) {
	if (reverse) svgSelector += '_2';
	else svgSelector += '_1';
	console.log({ svgSelector });
	const gElement = d3.select(svgSelector);
	// const needle = svg.append('g');

	const r = +svgSelector.split('_')[2] - 1;
	const c = +svgSelector.split('_')[4] - 1;

	const changeInFrequency = Math.abs(frequencyA - frequencyB);
	const avgOfTwoFrequencies = (frequencyA + frequencyB) / 2;

	const scaleForFrequency = d3
		.scaleLinear()
		.domain([0, Math.max(frequencyA, frequencyB) * 2])
		.range([0, 8]);
	const scaleForLength = d3
		.scaleLinear()
		.domain([minDifferenceInFG, maxDifferenceInFG])
		.range([0, 3]);
	const scaledAvgOfTwoFrequencies = +scaleForFrequency(avgOfTwoFrequencies);
	const scaledChangeInFrequency = +scaleForLength(changeInFrequency);
	// console.log({ scaledAvgOfTwoFrequencies, scaledChangeInFrequency });
	// console.log({ minDifferenceInFG, maxDifferenceInFG });
	const xPosition =
		c * cellWidth +
		cellWidth / 2 -
		CIRCLE_RADIUS / 2 +
		scaledAvgOfTwoFrequencies / 2 / Math.sqrt(2);
	const yPosition =
		r * cellHeight +
		cellHeight / 2 -
		CIRCLE_RADIUS / 2 +
		scaledAvgOfTwoFrequencies / 2 / Math.sqrt(2);
	const colorScale = d3
		.scaleLinear()
		.domain([minDifferenceInFG, 0, maxDifferenceInFG])
		.range(['green', 'white', 'red']);
	if (
		Math.floor(scaledAvgOfTwoFrequencies) &&
		Math.floor(scaledChangeInFrequency) >= 3
	) {
		if (!reverse) {
			console.log('haisjhdklahshgdk');
			gElement
				.append('circle')
				.attr('cx', c * cellWidth + cellWidth / 2 - CIRCLE_RADIUS / 2)
				.attr('cy', r * cellHeight + cellHeight / 2 - CIRCLE_RADIUS / 2)
				.attr('r', CIRCLE_RADIUS)
				.attr('fill', colorScale(fg - fg2));
			gElement
				.append('rect')
				.attr('x', xPosition)
				.attr('y', yPosition)
				.attr('width', scaledAvgOfTwoFrequencies)
				.attr('height', scaledChangeInFrequency)
				.attr('fill', colorScale(fg - fg2))
				.attr('transform', `rotate(-135, ${xPosition}, ${yPosition})`);
		} else {
			gElement
				.append('circle')
				.attr('cx', c * cellWidth + cellWidth / 2 + CIRCLE_RADIUS)
				.attr('cy', r * cellHeight + cellHeight / 2 + CIRCLE_RADIUS / 2)
				.attr('r', CIRCLE_RADIUS)
				.attr('fill', colorScale(fg - fg2));
			gElement
				.append('rect')
				.attr('x', xPosition + CIRCLE_RADIUS * 1.5)
				.attr('y', yPosition + CIRCLE_RADIUS / 2)
				.attr('width', scaledAvgOfTwoFrequencies)
				.attr('height', scaledChangeInFrequency)
				.attr('fill', colorScale(fg - fg2))
				.attr(
					'transform',
					`rotate(-225, ${xPosition + CIRCLE_RADIUS * 1.5}, ${
						yPosition + CIRCLE_RADIUS / 2
					})`
				);
		}
		gElement.on('mouseover', function (event) {
			// d3.select(`#cell_row_${r - 1}_col_${c - 1}_rect1`).style(
			// 	'stroke',
			// 	'yellow'
			// );
			// d3.select(`#cell_row_${r - 1}_col_${c - 1}_rect2`).style(
			// 	'stroke',
			// 	'yellow'
			// );

			d3.select('#cv_tooltip')
				.transition()
				.duration(200)
				.style('opacity', 0.9)
				.style('display', 'block');
			d3.select('#cv_tooltip')
				.html(
					`<div>Frequency A: ${frequencyA}</div><div>Frequency B: ${frequencyB}</div><div>FG% A: ${fg.toLocaleString(
						'en-GB'
					)}</div><div>FG% B: ${fg2.toLocaleString('en-GB')}</div>`
				)
				.style('left', event.pageX + 10 + 'px')
				.style('top', event.pageY - 60 + 'px');

			d3.select(this).style('opacity', 0.7);

			// d3.select(this).style('stroke', 'black');
		});

		gElement.on('mouseout', function () {
			d3.select('#cv_tooltip')
				.transition()
				.duration(500)
				.style('opacity', 0)
				.style('display', 'none');

			d3.select(`#cell_row_${r}_col_${c}_rect1`).style('stroke', 'none');
			d3.select(`#cell_row_${r}_col_${c}_rect2`).style('stroke', 'none');
		});
	}
}
