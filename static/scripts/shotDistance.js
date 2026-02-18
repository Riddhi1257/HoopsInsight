let shotDistanceData = [{}, {}, {}];
let xScale, yScale;
let gameData = [[], [], []];
const resetShotDistanceData = (ind) => {
    shotDistanceData[ind] = {};
    gameData[ind] = [];
    d3.selectAll(`.bg-circle${ind}`).remove();
    d3.selectAll(`.image-point${ind}`).remove();
    d3.selectAll(`.shotDistance-legend${ind}`).remove();
}

const generateDistinctColors = (n) => {
    let colors = [];
    for (let i = 0; i < n; i++) {
        const hue = i * 360 / n;
        colors.push(d3.hcl(hue, 60, 70));
    }
    return colors;
}

// Function to draw hyperbolic line
const drawHyperbolicLine = (currentData, hoveredData, ind) => {
    const g = d3.select(`#shotDistance_chart_g${ind}`);
    // Remove previous lines
    g.selectAll(`.hyper-line${ind}`).remove();
    const otherData = currentData.filter(d => d.action_type === hoveredData.action_type && (d.shot_distance !== hoveredData.shot_distance || d.time !== hoveredData.time));

    g.selectAll(`.hyper-line${ind}`)
        .data(otherData)
        .enter().append("path")
        .attr("class", `hyper-line${ind}`)
        .attr("d", target => {
            // Calculate control points for hyperbolic effect
            const x = xScale(hoveredData.time);
            const y = yScale(hoveredData.shot_distance);
            const targetX = xScale(target.time);
            const targetY = yScale(target.shot_distance);
            const cx1 = x + (targetX - x) / 4;
            const cy1 = y - 50;
            const cx2 = targetX - (targetX - x) / 4;
            const cy2 = targetY - 50;
            return `M${x},${y} C${cx1},${cy1} ${cx2},${cy2} ${targetX},${targetY}`
        })
        .attr("stroke", "white")
        .attr("stroke-width", 1)
        .attr("fill", "none");
}

// const drawLines = (currentData, hoveredData) => {
//     const g = d3.select(`#shotDistance_chart_g${shotDistancePlotIdx}`);
//     g.selectAll(".hover-line").remove();
    
//     const otherData = currentData.filter(d => d.action_type === hoveredData.action_type);
//     g.selectAll(".hover-line")
//         .data(otherData)
//         .enter().append("line")
//         .attr("class", "hover-line")
//         .attr("x1", xScale(hoveredData.time))
//         .attr("y1", yScale(hoveredData.shot_distance))
//         .attr("x2", d => xScale(d.time))
//         .attr("y2", d => yScale(d.shot_distance));
// }

const handleGameChange = (e, ind) => {
    const tooltip = d3.select('.tooltip');
    const mouseover = function (event, d) {
        tooltip
            .transition()
            .duration(200)
            .style("opacity", 1)
        tooltip
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 60) + "px")
        tooltip.html(`
        <ul>
            <li><span class='fw-semibold' style='color:black'>Action type: </span> ${d.action_type}</li>
            <li><span class='fw-semibold' style='color:black'>Shot status: </span> ${d.shot_made ? 'Success' : 'Failure'}</li>
            <li><span class='fw-semibold' style='color:black'>Shot distance: </span> ${d.shot_distance}</li>
            <li><span class='fw-semibold' style='color:black'>Shot time: </span> ${parseInt(d.time / 60)} Min ${d.time % 60} Sec</li>
        </ul>
        `)

        d3.selectAll(`.image-point${ind} .bg-circle${ind}`).style('opacity', '0.2');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_bg${ind}`).style('opacity', '0.7');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_bg${ind}`).attr('r', '15');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_img${ind}`).attr('r', '15');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_img${ind}`).attr('stroke-width', '2');
        // d3.selectAll(`.${d.action_type.split(' ').join('_')}_img image`).attr('width', '30');
        // d3.selectAll(`.${d.action_type.split(' ').join('_')}_img image`).attr('height', '30');
        d3.selectAll(`.legend_text${ind}`).style('opacity', 0.3);
        d3.selectAll(`.legend_rect${ind}`).style('opacity', 0.3);
        d3.selectAll(`#${d.action_type.split(' ').join('_')}_rect${ind}`).style('opacity', 1);
        d3.selectAll(`#${d.action_type.split(' ').join('_')}_text${ind}`).style('opacity', 1);
        // drawLines(gameData, d);
        drawHyperbolicLine(gameData[ind], d, ind);
    }
    const mousemove = function (event, d) {
        tooltip
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 60) + "px")
    }
    const mouseleave = function (event, d) {
        tooltip
            .transition()
            .duration(200)
            .style("opacity", 0)
        d3.selectAll(`.bg-circle${ind}`).style('opacity', '0.5');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_bg${ind}`).attr('r', '10');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_img${ind}`).attr('r', '10');
        d3.selectAll(`.${d.action_type.split(' ').join('_')}_img${ind}`).attr('stroke-width', '1');
        // d3.selectAll('image').attr('width', '20');
        // d3.selectAll('image').attr('height', '20');
        d3.selectAll(`.legend_text${ind}`).style('opacity', 0.7);
        d3.selectAll(`.legend_rect${ind}`).style('opacity', 0.7);
        d3.selectAll(`.hyper-line${ind}`).remove();
    }

    gameData[ind] = [];
    const actionTypes = [];
    let maxDistance = 0;
    // calculate stats
    shotDistanceData[ind][e.target.value].forEach(detail => {
        if (!(actionTypes.find(val => val === detail[headerDict.ACTION_TYPE]))) {
            actionTypes.push(detail[headerDict.ACTION_TYPE])
        }
        maxDistance = Math.max(maxDistance, detail[headerDict.SHOT_DISTANCE]);
        gameData[ind].push({
            time: (detail[headerDict.PERIOD]-1)*12*60 + (11 - detail[headerDict.MINUTES_REMAINING])*60 + (60 - detail[headerDict.SECONDS_REMAINING]),
            shot_distance: detail[headerDict.SHOT_DISTANCE],
            action_type: detail[headerDict.ACTION_TYPE],
            shot_made: detail[headerDict.SHOT_MADE_FLAG]
        })
    })

    const shotDistanceChart = d3.select(`#shotDistance-chart${ind}`);
    const width = shotDistanceChart.style('width').replace('px', '');
    const height = shotDistanceChart.style('height').replace('px', '');
    const margin = { top: 50, bottom: 50, right: 250, left: 50 };
    const innerHeight = height - margin.top - margin.bottom;
    const innerWidth = width - margin.left - margin.right;
    const g = d3.select(`#shotDistance_chart_g${ind}`); 
    xScale = d3.scaleLinear().domain([0, 48*60 + 1]).range([0, innerWidth]);
    yScale = d3.scaleLinear().domain([-1, maxDistance]).range([innerHeight, 0]);
    const yAxis = d3.axisLeft(yScale)
                    .tickValues(d3.range(-1, maxDistance, 5));

    g.select(`.axis--y${ind}`).transition().duration(1000)
        .call(yAxis);
    const colorScale = d3.scaleOrdinal()
        .domain(actionTypes)
        .range(generateDistinctColors(actionTypes.length));

    // reset color legends
    g.selectAll(`.shotDistance-legend${ind}`).remove();

    const legendHeight = 20;
    const legendMargin = 10;
    const legend = g.selectAll(`.shotDistance-legend${ind}`)
        .data(colorScale.domain())
        .enter()
        .append("g")
        .attr("class", `shotDistance-legend${ind}`)
        .attr("transform", (d, i) => `translate(${innerWidth}, ${i * (legendHeight + legendMargin)})`);

    // Draw legend rectangles
    legend.append("rect")
        .attr('class', `legend_rect${ind}`)
        .attr('id', d => {
            return `${d.split(' ').join('_')}_rect${ind}`
        })
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", legendHeight)
        .attr("height", legendHeight)
        .style("fill", colorScale);

    // Draw legend text
    legend.append("text")
        .attr('class', `legend_text${ind}`)
        .attr('id', d => `${d.split(' ').join('_')}_text${ind}`)
        .attr("x", legendHeight + 5)
        .attr("y", legendHeight / 2)
        .attr("dy", ".35em")
        .style("text-anchor", "start")
        .style('fill', 'whitesmoke')
        .text(d => d);
    
    g.selectAll(`.bg-circle${ind}`)
        .data(gameData[ind])
        .join(enter => {
            enter.append("circle")
                .attr("class", d => `bg-circle${ind} ${d.action_type.split(' ').join('_')}_bg${ind}`)
                .attr("cx", d => xScale(d.time))
                .attr("cy", d => yScale(d.shot_distance))
                .attr("r", 10)
                .style("fill", d => {
                    return colorScale(d.action_type)
                })
                .style("opacity", 0.5)
                .on("mouseover", mouseover)
                .on("mousemove", mousemove)
                .on("mouseleave", mouseleave);
        }, update => {
            update.transition()
                .duration(1000)
                .attr("class", d => `bg-circle${ind} ${d.action_type.split(' ').join('_')}_bg${ind}`)
                .attr("cx", d => xScale(d.time))
                .attr("cy", d => yScale(d.shot_distance))
                .attr("r", 10)
                .style("fill", d => {
                    return colorScale(d.action_type)
                })
                .style("opacity", 0.5);
        });

    g.selectAll(`.image-point${ind}`)
        .data(gameData[ind])
        .join(enter => {
            enter.append("circle")
                .attr("class", d => `image-point${ind} ${d.action_type.split(' ').join('_')}_img${ind}`)
                .attr("cx", d => xScale(d.time))
                .attr("cy", d => yScale(d.shot_distance))
                .attr("r", 10) 
                .attr("fill", (d, i) => `url(#basketball-img)`)
                .attr("stroke", d => d.shot_made ? "green" : 'red')
                .attr("stroke-width", 1) 
                .style("opacity", 1)
                .on("mouseover", mouseover)
                .on("mousemove", mousemove)
                .on("mouseleave", mouseleave)
        }, update => {
            update.transition()
                .duration(1000)
                .attr("class", d => `image-point${ind} ${d.action_type.split(' ').join('_')}_img${ind}`)
                .attr("cx", d => xScale(d.time))
                .attr("cy", d => yScale(d.shot_distance))
                .attr("r", 10) 
                .attr("fill", (d, i) => `url(#basketball-img)`)
                .attr("stroke", d => d.shot_made ? "green" : 'red') 
                .attr("stroke-width", 1) 
                .style("opacity", 1)
        })
}

const drawShotDistancePlot = (data, ind) => {
    const generateShotDistanceData = (playerDetails) => {
        playerDetails.forEach(detail => {
            let dateString = detail[headerDict.GAME_DATE];
            let year = dateString.substring(0,4);
            let month = dateString.substring(4,6);
            let day = dateString.substring(6,8);
            let date = new Date(year, month-1, day);
            let gameName = `${detail[headerDict.HTM]} vs ${detail[headerDict.VTM]}, ${date.toDateString()}`;
            if (!(gameName in shotDistanceData[ind])) {
                shotDistanceData[ind][gameName] = [];
            }
            shotDistanceData[ind][gameName].push(detail);
        })
    }
    
    resetShotDistanceData(ind);

    const shotDistanceChart = d3.select(`#shotDistance-chart${ind}`);
    const width = shotDistanceChart.style('width').replace('px', '');
    const height = shotDistanceChart.style('height').replace('px', '');
    const margin = { top: 50, bottom: 50, right: 250, left: 50 };
    const innerHeight = height - margin.top - margin.bottom;
    const innerWidth = width - margin.left - margin.right;
    const g = shotDistanceChart.append("g").attr('id', `shotDistance_chart_g${ind}`).attr("transform", "translate(" + margin.left + "," + margin.top + ")");
    let { rowSet: playerDetails } = data.resultSets[0];

    // Generate Shot distance data based on game
    generateShotDistanceData(playerDetails);

    // Add options in select
    d3.select(`#gameSelect${ind}`)
        .selectAll('option')
        .data(['Select Game', ...Object.keys(shotDistanceData[ind])])
        .join(
            enter => enter.append('option')
                .text(function (d) { return d })
                .attr("value", function (d) { return d }),
            update => update
                .text(function (d) { return d })
                .attr("value", function (d) { return d })
        );
    
    // create a tooltip
    const tooltip = d3.select('.tooltip').node() ? d3.select('.tooltip') : d3.select(`#shotDistance${ind}`).append("div").attr("class", "tooltip");
    tooltip
        .style("opacity", 0)
        .style("font-size", "16px")

    xScale = d3.scaleLinear().domain([0, 48*60 + 1]).range([0, innerWidth]);
    yScale = d3.scaleLinear().domain([0, 30]).range([innerHeight, 0]);

    // Define the axes
    const xAxis = d3.axisBottom(xScale)
                    .tickValues(d3.range(0, 48*60 + 1, 360))
                    .tickFormat(d => {
                        if (d && d % 720 === 0) { // Major ticks every 12 minutes
                            return `${d / 720}Q`;
                        }
                        return (d%720)/60;
                    });
    const yAxis = d3.axisLeft(yScale)
                    .tickValues(d3.range(0, 30, 5));

    if (!d3.select(`.axis${ind}`).node()) {

        // Append the axes
        g.append("g")
            .attr("class", `axis${ind} axis--x${ind}`)
            .attr("transform", "translate(0," + innerHeight + ")")
            .call(xAxis)
            .selectAll("text")
            .style("font-size", d => {
                if (d && d % 720 === 0) {
                    return '20px';
                } 
                return "12px"
            });
    
        g.append("g")
            .attr("class", `axis${ind} axis--y${ind}`)
            .call(yAxis);
            
        const defs = shotDistanceChart.append("defs");
        defs.append("pattern")
            .attr("id", `basketball-img`)
            .attr("width", 1)
            .attr("height", 1)
            .append("image")
            .attr("xlink:href", 'static/assets/basketball.png')
            .attr("width", 20)
            .attr("height", 20)
            .attr("preserveAspectRatio", "xMidYMid slice");
        
        shotDistanceChart.append('text')
            .attr('id', `x-label${ind}`)
            .attr('x', innerWidth / 2 + 80)
            .attr('y', innerHeight + 90)
            .attr('text-anchor', 'middle')
            .style('font-family', 'Helvetica')
            .style('font-size', 15)
            .text('Time')
            .attr('fill', 'white');
    
        shotDistanceChart.append('text')
            .attr('id', `y-label${ind}`)
            .attr('text-anchor', 'middle')
            .attr('x', innerHeight / 2)
            .attr('y', -40)
            .attr('transform', 'translate(60,' + innerHeight + ')rotate(-90)')
            .style('font-family', 'Helvetica')
            .style('font-size', 15)
            .text('Distance')
            .attr('fill', 'white');
    }

}