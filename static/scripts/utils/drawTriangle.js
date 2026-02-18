// const numberOfRows = 16;
// const numberOfColumns = 17;
// const width = 500;
// const height = 500;
// const cellWidth = width / numberOfColumns;
// const cellHeight = (height - 40) / numberOfRows;
function drawTriangle(
	svgSelector,
	frequencyA,
	frequencyB,
	fg,
	fg2,
	maxRegionFrequency,
	minRegionFrequency,
	maxDifferenceInFG,
	minDifferenceInFG,
	isReversed = false
) {
	const avgOfTwoFrequencies = (frequencyA + frequencyB) / 2;
	let changeInFrequency = Math.abs(frequencyA - frequencyB);
	const polygon = d3.select(svgSelector);
	const c = +svgSelector.split('_')[4] - 1;
	const r = +svgSelector.split('_')[2] - 1;

	let scaleForFrequency = d3
		.scaleLinear()
		.domain([0, Math.max(frequencyA, frequencyB) * 2])
		.range([0, cellWidth - 6]);

	const baseWidth = +scaleForFrequency(avgOfTwoFrequencies);
	let scaledChangeInFrequency = +scaleForFrequency(changeInFrequency);
	// const xCenter = triangle.node().getBoundingClientRect().x / 2;
	// const yCenter = triangle.node().getBoundingClientRect().y / 2;
	const freeSpaceHorizontal = cellWidth - baseWidth;
	const freeSpaceVertical = cellHeight - scaledChangeInFrequency;
	let points = '';

	if (isReversed) {
		points = `${
			c * cellWidth +
			(cellWidth - baseWidth + freeSpaceHorizontal / 2) / 2
		},${r * cellHeight + freeSpaceVertical / 2} ${
			c * cellWidth +
			(cellWidth + baseWidth + freeSpaceHorizontal / 2) / 2
		},${r * cellHeight + freeSpaceVertical / 2} ${
			c * cellWidth + (cellWidth + freeSpaceHorizontal / 2) / 2
		},${r * cellHeight + scaledChangeInFrequency + freeSpaceVertical / 2}`;
	} else
		points = `${
			c * cellWidth +
			(cellWidth - baseWidth + freeSpaceHorizontal / 2) / 2
		},${r * cellHeight + cellHeight - freeSpaceVertical / 2} ${
			c * cellWidth +
			(cellWidth + baseWidth + freeSpaceHorizontal / 2) / 2
		},${r * cellHeight + cellHeight - freeSpaceVertical / 2} ${
			c * cellWidth + (cellWidth + freeSpaceHorizontal / 2) / 2
		},${
			r * cellHeight +
			cellHeight -
			scaledChangeInFrequency -
			freeSpaceVertical / 2
		}`;

	const colorScale = d3
		.scaleLinear()
		.domain([minDifferenceInFG, 0, maxDifferenceInFG])
		.range(['green', 'white', 'red']);

	polygon
		.attr('points', points)
		.attr('fill', colorScale(fg - fg2))
		.attr('opacity', 1)
		.attr('z-index', 1000);

	// polygon
	// 	.append('title')
	// 	.text(
	// 		`Row ${r + 1} col ${
	// 			c + 1
	// 		}\nFrequency A: ${frequencyA}\nFrequency B: ${frequencyB}\nChange in Frequency: ${changeInFrequency}`
	// 	);
	//   <div id="tooltip"
	// style="position: absolute; display: none; text-align: center; background: black; border: 1px solid black; border-radius: 5px; padding: 10px; pointer-events: none; z-index: 10;">
	// </div>
	polygon.on('mouseover', function (event) {
		console.log('here', event.pageX, event.pageY);
		// d3.select(`#cell_row_${r + 1}_col_${c + 1}_rect1`).style(
		// 	'stroke',
		// 	'yellow'
		// );
		// d3.select(`#cell_row_${r + 1}_col_${c + 1}_rect2`).style(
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

	polygon.on('mouseout', function () {
		d3.select('#cv_tooltip')
			.transition()
			.duration(500)
			.style('opacity', 0)
			.style('display', 'none');

		d3.select(`#cell_row_${r + 1}_col_${c + 1}_rect1`).style(
			'stroke',
			'none'
		);
		d3.select(`#cell_row_${r + 1}_col_${c + 1}_rect2`).style(
			'stroke',
			'none'
		);
	});
}
// drawTriangle('#courtChart-chart', 'cornflowerblue', 10, 20);
