let shotZoneStats = [{}, {}, {}];
// let headerDict = {};

const clearZoneChart = (idx) => {
    Object.entries(shotZoneStats[idx]).forEach(([key, value], _) => {
        if (key == '') {
            return
        }
        d3.select(`#courtChart-chart${idx} #${key}`)
            .transition()
            .duration(1000)
            .style('fill', 'transparent')
            .remove()
    })
    d3.select(`#zone-group${idx}`)
        .transition()
        .delay(1000)
        .remove()
}

const resetZoneData = (idx) => {
    Object.entries(shotZoneStats[idx]).forEach(([key, value], _) => {
        if (key == '') {
            return
        }
        d3.select(`#courtChart-chart${idx} #${key}`)
            .transition()
            .duration(1000)
            .style('fill', 'transparent')
    })
    shotZoneStats[idx] = {};
    // headerDict = {};
}

const createZones = (ind) => {
    // const centerX = 225;
    // const centerY = 25;
    // TODO: Need to change size
    const width = courtChartWidth;
    const height = courtChartHeight;
    const zoneChart = d3.select(`#courtChart-chart${ind}`);
    const zoneGroup = zoneChart.append('g')
        .attr('id', `zone-group${ind}`)
        .attr('width', width)
        .attr('height', height)
        .style('transform', `translate(${transform.x}px, ${transform.y}px)`);
    const tooltip = d3.select(".tooltip").node() ?
        d3.select(".tooltip") :
        d3.select(`#courtChart-parent${ind}`).append("div").attr("class", "tooltip")
    tooltip
        .style("opacity", 0)
        .style("font-size", "16px")
    const mouseover = function (event, d) {
        let totalShots = 0, successShots = 0, percent = 0;
        let shotZoneId = event.target.id;
        if (shotZoneId in shotZoneStats[ind]) {
            totalShots = shotZoneStats[ind][shotZoneId].total;
            successShots = shotZoneStats[ind][shotZoneId].success;
            percent = (successShots / totalShots) * 100;
        }
        tooltip
            .transition()
            .duration(200)
            .style("opacity", 1)
        tooltip
            .html(`<span style='color:grey'>${successShots} / ${totalShots} (${percent.toFixed(2)}%)</span>`) // + d.Prior_disorder + "<br>" + "HR: " +  d.HR)
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 60) + "px")
        d3.selectAll('.zone-plot').style('opacity', 0.3)
        d3.selectAll(`#${d?.id || event.target.id}`).style('opacity', 0.9)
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
        d3.selectAll('.zone-plot').style('opacity', 0.7);
    }

    zoneGroup.append('circle')
        .attr('id', 'rim')
        .attr('class', 'zone-rim zone-plot')
        .attr('r', width * 0.08)
        // .style('fill', 'whitesmoke')
        .style('opacity', '0.7')
        .style('transform', `translate(${centerX}px, ${centerY}px)`)
        .style('fill', 'transparent')
        .on("mouseover", mouseover)
        .on("mousemove", mousemove)
        .on("mouseleave", mouseleave);

    zoneGroup.append('rect')
        .attr('id', 'rightCornerThree')
        .attr('class', 'boxes zone-plot')
        .attr("x", courtChartWidth * 0.89)
        .attr("y", -courtChartHeight * 0.04)
        .attr("width", courtChartWidth * 0.06)
        .attr("height", courtChartHeight * 0.27)
        // .style("fill", "whitesmoke")
        .style("opacity", 0.7)
        .style('fill', 'transparent')
        .on("mouseover", mouseover)
        .on("mousemove", mousemove)
        .on("mouseleave", mouseleave);

    zoneGroup.append('rect')
        .attr('id', 'leftCornerThree')
        .attr('class', 'boxes zone-plot')
        .attr("x", -courtChartWidth * 0.05)
        .attr("y", -courtChartHeight * 0.04)
        .attr("width", courtChartWidth * 0.06)
        .attr("height", courtChartHeight * 0.27)
        // .style("fill", "whitesmoke")
        .style("opacity", 0.7)
        .style('fill', 'transparent')
        .on("mouseover", mouseover)
        .on("mousemove", mousemove)
        .on("mouseleave", mouseleave);

    const arc = d3.arc()
        .innerRadius(function (d) { return d.innerRadius; })
        .outerRadius(function (d) { return d.outerRadius; })
        .startAngle(function (d) { return d.startAngle; })
        .endAngle(function (d) { return d.endAngle; });

    // Define the data for the arcs
    const arcsData = [
        { innerRadius: width * 0.08, outerRadius: width * 0.16, startAngle: Math.PI * 2 / 3 - Math.PI / 30, endAngle: Math.PI * 8 / 9 - Math.PI / 90, id: 'rightElbowNearRim' },
        { innerRadius: width * 0.08, outerRadius: width * 0.16, startAngle: Math.PI * 8 / 9 - Math.PI / 90, endAngle: Math.PI * 10 / 9 + Math.PI / 90, id: 'midElbowNearRim' },
        { innerRadius: width * 0.08, outerRadius: width * 0.16, startAngle: Math.PI * 10 / 9 + Math.PI / 90, endAngle: Math.PI * 4 / 3 + Math.PI / 30, id: 'leftElbowNearRim' },

        { innerRadius: width * 0.16, outerRadius: width * 0.34, startAngle: Math.PI * 2 / 3 - Math.PI / 30, endAngle: Math.PI * 8 / 9 - Math.PI / 90, id: 'rightElbowMid' },
        { innerRadius: width * 0.16, outerRadius: width * 0.34, startAngle: Math.PI * 8 / 9 - Math.PI / 90, endAngle: Math.PI * 10 / 9 + Math.PI / 90, id: 'midElbowMid' },
        { innerRadius: width * 0.16, outerRadius: width * 0.34, startAngle: Math.PI * 10 / 9 + Math.PI / 90, endAngle: Math.PI * 4 / 3 + Math.PI / 30, id: 'leftElbowMid' },

        { innerRadius: width * 0.34, outerRadius: width * 0.48, startAngle: Math.PI * 2 / 3 - Math.PI / 30, endAngle: Math.PI * 8 / 9 - Math.PI / 90, id: 'rightElbowLong' },
        { innerRadius: width * 0.34, outerRadius: width * 0.48, startAngle: Math.PI * 8 / 9 - Math.PI / 90, endAngle: Math.PI * 10 / 9 + Math.PI / 90, id: 'midElbowLong' },
        { innerRadius: width * 0.34, outerRadius: width * 0.48, startAngle: Math.PI * 10 / 9 + Math.PI / 90, endAngle: Math.PI * 4 / 3 + Math.PI / 30, id: 'leftElbowLong' },

        // {innerRadius: width*0.48, outerRadius: width*0.54, startAngle: 0, endAngle: Math.PI*2 / 3 - Math.PI/30},
        { innerRadius: width * 0.48, outerRadius: width * 0.54, startAngle: Math.PI * 8 / 9 - Math.PI / 90, endAngle: Math.PI * 10 / 9 + Math.PI / 90, id: 'midThree' },
        // {innerRadius: width*0.48, outerRadius: width*0.54, startAngle: Math.PI*4 / 3 + Math.PI/30, endAngle: Math.PI*2},
    ];

    const clipArcData = [
        { innerRadius: width * 0.08, outerRadius: width * 0.16, startAngle: 0, endAngle: Math.PI * 2 / 3 - Math.PI / 30, id: 'rightNearRim', clipX: courtChartWidth * 0.45, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.2, clipWidth: courtChartWidth * 0.2 },
        { innerRadius: width * 0.08, outerRadius: width * 0.16, startAngle: Math.PI * 4 / 3 + Math.PI / 30, endAngle: Math.PI * 2, id: 'leftNearRim', clipX: courtChartWidth * 0.26, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.2, clipWidth: courtChartWidth * 0.2 },
        { innerRadius: width * 0.16, outerRadius: width * 0.34, startAngle: 0, endAngle: Math.PI * 2 / 3 - Math.PI / 30, id: 'rightBlockMid', clipX: courtChartWidth * 0.58, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.24, clipWidth: courtChartWidth * 0.24 },
        { innerRadius: width * 0.16, outerRadius: width * 0.34, startAngle: Math.PI * 4 / 3 + Math.PI / 30, endAngle: Math.PI * 2, id: 'leftBlockMid', clipX: courtChartWidth * 0.1, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.24, clipWidth: courtChartWidth * 0.24 },
        { innerRadius: width * 0.34, outerRadius: width * 0.48, startAngle: 0, endAngle: Math.PI * 2 / 3 - Math.PI / 30, id: 'rightBlockLong', clipX: courtChartWidth * 0.76, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.3, clipWidth: courtChartWidth * .13 },
        { innerRadius: width * 0.34, outerRadius: width * 0.48, startAngle: Math.PI * 4 / 3 + Math.PI / 30, endAngle: Math.PI * 2, id: 'leftBlockLong', clipX: courtChartWidth * 0.01, clipY: -courtChartHeight * 0.04, clipHeight: courtChartHeight * 0.3, clipWidth: courtChartWidth * 0.14 },
        { innerRadius: width * 0.48, outerRadius: width * 0.54, startAngle: 0, endAngle: Math.PI * 8 / 9 - Math.PI / 90, id: 'rightWingThree', clipX: courtChartWidth * 0.6, clipY: courtChartHeight * 0.23, clipHeight: courtChartHeight * 0.36, clipWidth: courtChartWidth * 0.36 },
        { innerRadius: width * 0.48, outerRadius: width * 0.54, startAngle: Math.PI * 10 / 9 + Math.PI / 90, endAngle: Math.PI * 2, id: 'leftWingThree', clipX: -courtChartWidth * 0.06, clipY: courtChartHeight * 0.23, clipHeight: courtChartHeight * 0.36, clipWidth: courtChartWidth * 0.36 },
        { innerRadius: width * 0.54, outerRadius: width, startAngle: 0, endAngle: Math.PI * 8 / 9 - Math.PI / 90, id: 'rightWingThreeLong', clipX: courtChartWidth * 0.6, clipY: courtChartHeight * 0.24, clipHeight: courtChartHeight * 0.64, clipWidth: courtChartWidth * 0.6 },
        { innerRadius: width * 0.54, outerRadius: width, startAngle: Math.PI * 8 / 9 - Math.PI / 90, endAngle: Math.PI * 10 / 9 + Math.PI / 90, id: 'midThreeLong', clipX: courtChartWidth * 0.1, clipY: courtChartHeight * 0.5, clipHeight: courtChartHeight * 0.38, clipWidth: courtChartWidth * 0.7 },
        { innerRadius: width * 0.54, outerRadius: width, startAngle: Math.PI * 10 / 9 + Math.PI / 90, endAngle: Math.PI * 2, id: 'leftWingThreeLong', clipX: -courtChartWidth * 0.06, clipY: courtChartHeight * 0.26, clipHeight: courtChartHeight * 0.62, clipWidth: courtChartWidth * 0.32 }
    ]

    // Bind the data to the arcs and add them to the SVG
    zoneGroup.selectAll('.normal-paths')
        .data(arcsData)
        .join(enter =>
            enter
                // .transition(transition_type)
                .append('path')
                .attr('class', 'normal-paths zone-plot')
                .attr('id', d => d.id)
                .attr('d', arc)
                .attr('transform', `translate(${centerX}, ${centerY})`)
                .style('opacity', '0.7')
                .style('fill', 'transparent')
                // .attr('fill', 'whitesmoke')
                .on("mouseover", mouseover)
                .on("mousemove", mousemove)
                .on("mouseleave", mouseleave));

    // Create clips for border arcs
    const clipPathDef = zoneGroup.append('defs');
    clipPathDef.selectAll('clipPath')
        .data(clipArcData)
        .join(enter =>
            enter
                // .transition(transition_type)
                .append('clipPath')
                .attr('id', d => `${d.id}-clip`)
                .append('path')
                .attr('d', arc)
                .attr('transform', `translate(${centerX}, ${centerY})`)
                .style('fill', 'transparent')
                .style('opacity', '0.7'))

    zoneGroup.selectAll('.clip-rect')
        .data(clipArcData)
        .join(enter =>
            enter
                // .transition(transition_type)
                .append('rect')
                .attr('class', 'zone-plot')
                .attr('id', d => `${d.id}`)
                .attr("x", d => d.clipX)
                .attr("y", d => d.clipY)
                .attr("width", d => d.clipWidth + 'px')
                .attr("height", d => d.clipHeight + 'px')
                // .style("fill", "whitesmoke")
                .attr('clip-path', d => `url(#${d.id}-clip)`)
                .style("opacity", 0.7)
                .style('fill', 'transparent')
                .on("mouseover", mouseover)
                .on("mousemove", mousemove)
                .on("mouseleave", mouseleave));

    // createColorLegends();
}

const drawShotZones = (data, ind) => {
    resetZoneData(ind);
    const zoneChart = d3.select(`#courtChart-chart${ind}`);
    const width = courtChartWidth;
    const height = courtChartHeight;
    let { rowSet: playerDetails } = data.resultSets[0];
    let mn_x = Number.MAX_SAFE_INTEGER, mx_x = Number.MIN_SAFE_INTEGER, mn_y = Number.MAX_SAFE_INTEGER, mx_y = Number.MIN_SAFE_INTEGER;
    playerDetails.forEach(detail => {
        mn_x = Math.min(mn_x, detail[headerDict.LOC_X])
        mx_x = Math.max(mx_x, detail[headerDict.LOC_X])
        mn_y = Math.min(mn_y, detail[headerDict.LOC_Y])
        mx_y = Math.max(mx_y, detail[headerDict.LOC_Y])
    })
    const xScale = d3.scaleLinear().domain([mn_x, mx_x]).range([0, width]);
    const yScale = d3.scaleLinear().domain([mn_y, mx_y]).range([20, height - 20]);
    // headers.forEach((key, idx) => {
    //     headerDict[key] = idx
    // });
    const startX = zoneChart.node().getBoundingClientRect().x;
    const startY = zoneChart.node().getBoundingClientRect().y;
    if (!zoneChart.select(`#zone-group${ind}`).node()) {
        createZones(ind)
    }


    // calculate stats
    playerDetails.forEach(detail => {
        let x_location = xScale(detail[headerDict.LOC_X]);
        let y_location = yScale(detail[headerDict.LOC_Y]);
        let zoneId = findZoneId(x_location, y_location);

        // if (zoneId == '') {
        //     console.log(x_location, y_location, 'harshil missing')
        //     console.log(document.elementsFromPoint(startX + x_location, startY + y_location), 'harshil')
        //     console.log(detail[headerDict.LOC_X], detail[headerDict.LOC_Y])
        // }

        if (!(zoneId in shotZoneStats[ind])) {
            shotZoneStats[ind][zoneId] = {
                total: 0,
                success: 0
            };
        }
        shotZoneStats[ind][zoneId].total += 1;
        if (detail[headerDict.EVENT_TYPE] !== "Missed Shot") {
            shotZoneStats[ind][zoneId].success += 1;
        }
    })

    // Change color based on efficiency
    Object.entries(shotZoneStats[ind]).forEach(([key, value], _) => {
        if (key == '') {
            return
        }
        d3.select(`#courtChart-chart${ind} #${key}`)
            .transition()
            .duration(1000)
            .delay(2000)
            .style('fill', newColorScale(getColorBand((value.success / value.total) * 100)))
    })
}