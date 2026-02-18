let shotRegionStats = [{}, {}, {}];
let shotZoneStatsUtil = [{}, {}, {}];

const clearRegionChart = (idx) => {
    Object.entries(shotRegionStats[idx]).forEach(([key, value], _) => {
        if (key == '') {
            return
        }
        d3.select(`#${key}_circle_${idx}`)
            .transition()
            .duration(1000)
            .style('fill', 'transparent')
            .remove()
    })
    d3.select(`#region-group_${idx}`)
        .transition()
        .delay(1000)    
        .remove()
    d3.select(`#region-group-circles_${idx}`)
        .transition()
        .delay(1000)    
        .remove()
}

const clearRegionData = () => {

}

const resetRegionData = (idx) => {
    // Object.entries(shotRegionStats).forEach(([key, value], _) => {
    //     if (key == '') {
    //         return
    //     }
    //     d3.select(`#${key}`)
    //         .transition()
    //         .duration(1000)
    //         .style('fill', 'transparent')
    // })
    shotRegionStats[idx] = {};
    shotZoneStatsUtil[idx] = {};
    // headerDict = {};
}

const createRegions = (idx) => {
    const numberOfRows = 16;
    const numberOfColumns = 17;
    const width = courtChartWidth;
    const height = courtChartHeight;
    const cellWidth = width / numberOfColumns;
    const cellHeight = (height - 40) / numberOfRows; // -40 since court image has less height
    const regionChart = d3.select(`#courtChart-chart${idx}`);
    const regionGroupCircles = regionChart.append('g')
                        .attr('id', `region-group-circles_${idx}`)
                        .attr('width', width)
                        .attr('height', height)
                        .attr('transform', `translate(${25}, ${40})`);
    const regionGroup = regionChart.append('g')
                        .attr('id', `region-group_${idx}`)
                        .attr('width', width)
                        .attr('height', height)
                        .attr('transform', `translate(${25}, ${40})`);
    const tooltip = d3.select(".tooltip").node() ?
        d3.select(".tooltip") :
        d3.select(`#courtChart-parent${idx}`).append("div").attr("class", "tooltip")
    tooltip
        .style("opacity", 0)
        .style("font-size", "16px")
    const mouseover = function (event, d) {
        let shotRegionId = event.target.id;
        let tempArr = shotRegionId.split('_');
        tempArr.pop();
        shotRegionId = tempArr.join('_');
        tooltip
            .transition()
            .duration(200)
            .style("opacity", 1)
        tooltip
            .html(`<span style='color:grey'>${shotRegionStats[idx][shotRegionId]?.total || 0}</span>`) // + d.Prior_disorder + "<br>" + "HR: " +  d.HR)
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 60) + "px")
        // d3.selectAll('.zone-plot').style('opacity', 0.3)
        d3.select(`#${d?.id || event.target.id}`)
            .style('stroke', 'white')
            .style('stroke-width', '2px')
            .style('opacity', '0.7')
            .style('fill', 'transparent')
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
            .style("opacity", 0);
        // d3.selectAll('.zone-plot').style('opacity', 0.7);
        d3.select(`#${d?.id || event.target.id}`)
            .style('stroke', 'none')
            .style('opacity', '0')
    }

    for (let r=0;r<numberOfRows;r++) {
        for (let c=0;c<numberOfColumns;c++) {
            regionGroupCircles.append('circle')
                .attr('id', `cell_row_${r}_col_${c}_circle_${idx}`)
                .attr('class', 'region-circles')
                .attr('r', '0')
                .attr("cx", c*cellWidth - 25 + cellWidth/2)
                .attr("cy", r*cellHeight - 20 + cellHeight/2)
                // .style('fill', 'whitesmoke')
                .style('opacity', '0');
                // .on("mouseover", mouseover)
                // .on("mousemove", mousemove)
                // .on("mouseleave", mouseleave);

            regionGroup.append('rect')
                .attr('id', `cell_row_${r}_col_${c}_${idx}`)
                .attr('class', 'cell')
                .attr("x", c*cellWidth - 25)
                .attr("y", r*cellHeight - 20)
                .attr("width", cellWidth)
                .attr("height", cellHeight)
                // .style("fill", "whitesmoke")
                // .style('border', '1px solid white')
                .style("opacity", 0)
                .on("mouseover", mouseover)
                .on("mousemove", mousemove)
                .on("mouseleave", mouseleave);
        }
    }
}

const drawShotRegions = (data, idx) => {
    resetRegionData(idx);
    const regionChart = d3.select(`#courtChart-chart${idx}`);
    const width = courtChartWidth;
    const height = courtChartHeight;
    const xScale = d3.scaleLinear().domain([-240, 240]).range([0, width]);
    const yScale = d3.scaleLinear().domain([-30, 440]).range([20, height-20]);
    let { rowSet: playerDetails } = data.resultSets[0];
    let maxRegionFrequency = 0;
    // headers.forEach((key, idx) => {
    //     headerDict[key] = idx
    // });
    const startX = regionChart.node().getBoundingClientRect().x;
    const startY = regionChart.node().getBoundingClientRect().y;
    if (!regionChart.select(`#region-group_${idx}`).node()) {
        createRegions(idx)
    }

    // calculate stats
    playerDetails.forEach(detail => {
        let x_location = xScale(detail[headerDict.LOC_X]);
        let y_location = yScale(detail[headerDict.LOC_Y]);
        let zoneId = findZoneId(x_location, y_location);
        let regionId = findRegionId(x_location, y_location);

        if (!(zoneId in shotZoneStatsUtil[idx])) {
            shotZoneStatsUtil[idx][zoneId] = {
                total: 0,
                success: 0
            };
        }
        if (!(regionId in shotRegionStats[idx])) {
            shotRegionStats[idx][regionId] = {
                zoneId,
                total: 1,
            };
        } else {
            shotRegionStats[idx][regionId].total += 1;
        }

        maxRegionFrequency = Math.max(maxRegionFrequency, shotRegionStats[idx][regionId].total);

        shotZoneStatsUtil[idx][zoneId].total += 1;
        if (detail[headerDict.EVENT_TYPE] !== "Missed Shot") {
            shotZoneStatsUtil[idx][zoneId].success += 1;
        }
    })
    // Change color based on efficiency
    // const mean = d3.mean(Object.values(shotRegionStats).map(value => value.total))
    // console.log(mean)
    // const freqScale = d3.scaleQuantize().domain([mean - 10, Math.max(mean + 10, maxRegionFrequency)]).range([2, 4, 6, 8, 12, 14, 16])
    // const freqScale = d3.scaleThreshold().domain([mean-35, mean-10, mean-5, mean, mean+5, mean+10, mean+15]).range([2, 4, 6, 8, 10, 12, 14, 16]);
    const freqScale = d3.scaleQuantile().domain([0, maxRegionFrequency]).range([4, 8, 12, 16]);
    Object.entries(shotRegionStats[idx]).forEach(([key, value], _) => {
        if (key == '') {
            return
        }
        // console.log(value.total, freqScale(value.total))

        d3.select(`#${key}_circle_${idx}`)
            .transition()
            .duration(1000)
            .delay(2000)
            .attr('r', freqScale(value.total))
            .style('fill', newColorScale(getColorBand((shotZoneStatsUtil[idx][value.zoneId].success / shotZoneStatsUtil[idx][value.zoneId].total) * 100)))
            .style('opacity', 0.7)
    })
}