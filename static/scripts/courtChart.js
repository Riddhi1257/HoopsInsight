const blueToOrangeInterpolator = t => {
    // t is a value between 0 and 1
    return t < 0.5
        ? d3.interpolateBlues((0.45 - t) * 1.2) // Scale t to [0, 1] for the blue half
        : d3.interpolateOranges((t - 0.45) * 1.1); // Scale t to [0, 1] for the orange half
};

// Create a scale that uses the custom interpolator
const colorScale = d3.scaleSequential(blueToOrangeInterpolator)
    .domain([0, 8]); // 10 different values

const newColorScale = d3.scaleLinear()
    // .exponent(0.5) // Adjust the exponent as needed
    .domain(d3.range(0, 9))
    .range(['#00BBFF', '#76CCFF', '#ABDDFF', '#D7EEFF', '#FDFCFC', '#FFE1CA', '#FFC394', '#FFA15A', '#FF7B00'])

const createEfficiencyLegends = (ind) => {
    // Generate the 10 colors
    const colors = ['#00BBFF', '#76CCFF', '#ABDDFF', '#D7EEFF', '#FDFCFC', '#FFE1CA', '#FFC394', '#FFA15A', '#FF7B00']

    // Create a group for the color legend
    const colorLegend = d3.select(`#courtChart-legend${ind}`).append('g')
        .attr('id', 'efficiency-legend')
        .attr('class', 'color-legend')
        .attr('transform', 'translate(10, 80)'); // Position the legend

    d3.select(`#courtChart-legend${ind}`).append("text")
        .attr('class', 'legend_title')
        // .transition(transition_type)
        .attr("x", function (d) { return 50; })
        .attr("y", function (d, i) { return 20 + i * 25; })
        .attr("transform", "translate(10, 40)")
        .text('Efficiency')
        .attr("text-anchor", "left")
        .style("alignment-baseline", "middle")
        .transition()
        .duration(1000)
        .style("fill", 'white')

    d3.select(`#courtChart-legend${ind}`).append("text")
        .attr('class', 'legend_label')
        // .transition(transition_type)
        .attr("x", function (d) { return 85; })
        .attr("y", function (d, i) { return 20 + i * 25; })
        .attr("transform", "translate(-80, 100)")
        .text('Below Avg')
        .attr("text-anchor", "left")
        .style("alignment-baseline", "middle")
        .transition()
        .duration(1000)
        .delay(1000)
        .style("fill", colorScale(0))

    d3.select(`#courtChart-legend${ind}`).append("text")
        .attr('class', 'legend_label')
        // .transition(transition_type)
        .attr("x", function (d) { return 50; })
        .attr("y", function (d, i) { return 20 + i * 25; })
        .attr("transform", "translate(60, 100)")
        .text('Above Avg')
        .attr("text-anchor", "left")
        .style("alignment-baseline", "middle")
        .transition()
        .duration(1000)
        .delay(1000)
        .style("fill", colorScale(8))

    // Create colored circles for the legend
    colorLegend.selectAll('circle')
        .data(colors)
        .enter()
        .append('circle')
        .attr('cx', (d, i) => i * 20) // Position circles with 25px spacing
        .attr('cy', 10)
        .attr('r', 7.5)
        .transition()
        .duration(1000)
        .delay((d, i) => i * 100)
        .style('fill', d => d);
}

const createFrequencyLegends = (ind) => {
    const frequencies = [
        {id: 1, x: 5, r: 2}, 
        {id: 2, x: 20, r: 6}, 
        {id: 3, x: 40, r: 8}, 
        {id: 4, x: 65, r: 10}
    ]

    // Create a group for the color legend
    const colorLegend = d3.select(`#courtChart-legend${ind}`).append('g')
        .attr('id', 'frequency-legend')
        .attr('class', 'color-legend')
        .attr('transform', 'translate(390, 80)'); // Position the legend

    d3.select(`#courtChart-legend${ind}`).append("text")
        .attr('class', 'legend_title')
        // .transition(transition_type)
        .attr("x", function (d) { return 35; })
        .attr("y", function (d, i) { return 20 + i * 25; })
        .attr("transform", "translate(280, 40)")
        .text('Frequency')
        .attr("text-anchor", "left")
        .style("alignment-baseline", "middle")
        .transition()
        .duration(1000)
        .style("fill", 'white')

    // Create colored circles for the legend
    colorLegend.selectAll('circle')
        .data(frequencies)
        .enter()
        .append('circle')
        .attr('cx', (d) => d.x - 75) // Position circles with 25px spacing
        .attr('cy', 10)
        .attr('r', (d) => d.r)
        .transition()
        .duration(1000)
        .delay((d, i) => i * 100)
        .style('fill', 'white')
        .style("opacity", 0.8);
}