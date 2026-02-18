let headersMap = {};
let seasonTrends = [];

const resetSeasonTrendData = (ind) => {
    headersMap = {};
    seasonTrends = [];
    d3.select(`#season_trends_svg${ind}`).selectAll("*").remove();
}

const drawSeasonTrendCharts = (data, ind, teamData) => {
    resetSeasonTrendData();
    const { headers, rowSet: playerDetails } = data.resultSets[0];
    headers.forEach((key, idx) => {
        headersMap[key] = idx
    });

    let index = 0;
    let seasonTrendObject = {
        'efg': 0,
        'threePtr': 0,
        'twoPtr': 0,
        'total': 0,
        'missedShot': 0,
        'madeShot': 0,
        'id': index,
        'teamName': '',
        'oppTeamName': '',
        'teamId': '',
        'date': '',
        'htm': '',
        'vtm': '',
    };
    let gameDate = playerDetails[0][headersMap.GAME_DATE];
    playerDetails.forEach(detail => {
        if (gameDate != detail[headersMap.GAME_DATE]) {
            gameDate = detail[headersMap.GAME_DATE];
            seasonTrendObject.madeShot = seasonTrendObject.threePtr + seasonTrendObject.twoPtr;
            seasonTrendObject.missedShot = seasonTrendObject.total - seasonTrendObject.madeShot;
            seasonTrendObject.efg = (((seasonTrendObject.madeShot + 0.5 * seasonTrendObject.threePtr) / seasonTrendObject.total) * 100).toFixed(1);
            seasonTrendObject.oppTeamName = teamData.find(val => val.abbreviation === seasonTrendObject.vtm).full_name;
            seasonTrendObject.teamId = teamData.find(val => val.abbreviation === seasonTrendObject.vtm).id;
            if (seasonTrendObject.oppTeamName === seasonTrendObject.teamName) {
                seasonTrendObject.oppTeamName = teamData.find(val => val.abbreviation === seasonTrendObject.htm).full_name;
                seasonTrendObject.teamId = teamData.find(val => val.abbreviation === seasonTrendObject.htm).id;
            }
            seasonTrendObject.date = formatDate(seasonTrendObject.date);
            seasonTrends.push(seasonTrendObject);
            index++;
            seasonTrendObject = {
                'efg': 0,
                'threePtr': 0,
                'twoPtr': 0,
                'total': 0,
                'missedShot': 0,
                'madeShot': 0,
                'id': index,
                'teamName': '',
                'oppTeamName': '',
                'teamId': '',
                'date': '',
                'htm': '',
                'vtm': '',
            };
        }
        if (detail[headersMap.EVENT_TYPE] == "Made Shot") {
            if (detail[headersMap.SHOT_TYPE] == "3PT Field Goal") {
                seasonTrendObject.threePtr++;
            } else {
                seasonTrendObject.twoPtr++;
            }
        }
        seasonTrendObject.total++;
        seasonTrendObject.date = detail[headersMap.GAME_DATE];
        seasonTrendObject.vtm = detail[headersMap.VTM];
        seasonTrendObject.htm = detail[headersMap.HTM];
        seasonTrendObject.teamName = detail[headersMap.TEAM_NAME];
    });
    seasonTrendObject.madeShot = seasonTrendObject.threePtr + seasonTrendObject.twoPtr;
    seasonTrendObject.missedShot = seasonTrendObject.total - seasonTrendObject.madeShot;
    seasonTrendObject.efg = (((seasonTrendObject.madeShot + 0.5 * seasonTrendObject.threePtr) / seasonTrendObject.total) * 100).toFixed(1);
    seasonTrendObject.oppTeamName = teamData.find(val => val.abbreviation === seasonTrendObject.vtm).full_name;
    seasonTrendObject.teamId = teamData.find(val => val.abbreviation === seasonTrendObject.vtm).id;
    if (seasonTrendObject.oppTeamName === seasonTrendObject.teamName) {
        seasonTrendObject.oppTeamName = teamData.find(val => val.abbreviation === seasonTrendObject.htm).full_name;
        seasonTrendObject.teamId = teamData.find(val => val.abbreviation === seasonTrendObject.htm).id;
    }
    seasonTrendObject.date = formatDate(seasonTrendObject.date);
    seasonTrends.push(seasonTrendObject);

    // console.log('seasonTrends:', seasonTrends);
    drawSeasonTrendsChart(seasonTrends, ind);
}

const drawSeasonTrendsChart = (data, ind) => {
    d3.select(`#season_trends_svg${ind}`).selectAll("*").remove();
    var margin = { top: 10, right: 30, bottom: 30, left: 120 };
    var width = 600 - margin.left - margin.right;
    var height = 300 - margin.top - margin.bottom;

    var svg = d3.select(`#season_trends_svg${ind}`)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)

    // Line Chart
    const lineChartHeight = height * 0.5;
    const lineG = svg.append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    const xLine = d3.scaleLinear()
        .domain(d3.extent(data, d => d.id))
        .range([0, width]);

    const xBar = d3.scaleBand()
        .range([0, width])
        .domain(data.map(d => d.id));

    const yLine = d3.scaleLinear()
        .domain([0, 150])
        .range([lineChartHeight, 0]);

    lineG.append("g")
        .attr("transform", "translate(0," + yLine(70) + ")")
        .call(d3.axisBottom(xLine).tickSize(0).tickFormat(""))
        .style("stroke-dasharray", "5,5")
        .style("opacity", 0.5);

    lineG.append("g")
        .attr("transform", "translate(0," + yLine(53) + ")")
        .call(d3.axisBottom(xLine).tickSize(0).tickFormat(""))
        .style("stroke-dasharray", "5,5")
        .style("opacity", 0.5);

    lineG.append("g")
        .attr("transform", "translate(0," + yLine(36) + ")")
        .call(d3.axisBottom(xLine).tickSize(0).tickFormat(""))
        .style("stroke-dasharray", "5,5")
        .style("opacity", 0.5);

    lineG.append("g")
        .call(d3.axisLeft(yLine).tickSize(0).tickFormat(""));

    const gradient = svg.append("defs")
        .append("linearGradient")
        .attr("id", `line-gradient-${ind}`)
        .attr("gradientUnits", "userSpaceOnUse")
        .attr("x1", 0)
        .attr("y1", yLine(0))
        .attr("x2", width)
        .attr("y2", yLine(0))

    data.forEach(function (d, i) {
        gradient.append("stop")
            .attr("offset", `${(i / (data.length - 1)) * 100}%`)
            .attr("stop-color", newColorScale(getColorBand(Math.round(d.efg))))
    });

    lineG.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", `url(#line-gradient-${ind})`)
        .attr("stroke-width", 3)
        .attr("d", d3.line()
            .curve(d3.curveMonotoneX)
            .x(d => xBar(d.id) + xBar.bandwidth() / 2)
            .y(d => yLine(d.efg))
        );

    lineG.append("path")
        .datum(data)
        .attr("fill", `url(#line-gradient-${ind})`)
        .attr("stroke", `url(#line-gradient-${ind})`)
        .attr("opacity", 0.7)
        .attr("d", d3.area()
            .curve(d3.curveMonotoneX)
            .x(d => xBar(d.id) + xBar.bandwidth() / 2)
            .y0(yLine(53))
            .y1(d => yLine(d.efg))
        );

    lineG.append("text")
        .style("text-anchor", "end")
        .attr("x", 0)
        .attr("y", yLine(36))
        .text("Low (36 efg%)")
        .attr("font-size", "10px")
        .attr("fill", "white")
        .style("opacity", 0.5);

    lineG.append("text")
        .style("text-anchor", "end")
        .attr("x", 0)
        .attr("y", yLine(53))
        .attr("font-size", "10px")
        .text("Avg (53 efg%)")
        .attr("fill", "white");

    lineG.append("text")
        .style("text-anchor", "end")
        .attr("x", 0)
        .attr("y", yLine(70))
        .attr("font-size", "10px")
        .text("High (70 efg%)")
        .attr("fill", "white")
        .style("opacity", 0.5);

    // Bar chart
    const barChartHeight = height * 0.5;
    const barChartTop = lineChartHeight + margin.top;
    const barG = svg.append("g")
        .attr("transform", "translate(" + margin.left + "," + barChartTop + ")");

    const yBar = d3.scaleLinear()
        .domain([0, Math.max(...data.map(d => d.total))])
        .range([barChartHeight, 0]);

    barG.append("g")
        .attr("transform", `translate(0, ${barChartHeight})`)
        .call(d3.axisBottom(xBar).tickFormat('').tickSize(0))
        .selectAll(".tick")
        .data(data)
        .append("svg:image")
        .attr("xlink:href", d => `https://cdn.nba.com/logos/nba/${d.teamId}/primary/L/logo.svg`)
        .attr("x", -xBar.bandwidth() / 2)
        .attr("y", 0)
        .attr("width", xBar.bandwidth())
        .attr("height", 30);

    barG.append("g")
        .call(d3.axisLeft(yBar).tickSize(0).tickFormat(""));

    barG.selectAll("mybar")
        .data(data)
        .enter()
        .append("rect")
        .attr("x", d => xBar(d.id))
        .attr("y", d => yBar(d.total))
        .attr("width", xBar.bandwidth())
        .attr("height", d => barChartHeight - yBar(d.total))
        .attr("fill", d => newColorScale(getColorBand(Math.round(d.efg))));

    barG.append('text')
        .attr('text-anchor', 'end')
        .attr('x', -20)
        .attr('y', barChartHeight / 2 + yBar(Math.max(...data.map(d => d.total))))
        .attr('fill', "white")
        .attr("font-size", "12px")
        .text('FGA');

    const tooltip = d3.select("#tooltip");
    const hoverLine = svg.append("line")
        .attr("stroke", "grey")
        .attr("stroke-width", 1)
        .style("opacity", 0);

    svg.on("mousemove", function (event) {
        const [mx] = d3.pointer(event, this);
        const offset = Math.round(xLine.invert(mx - margin.left));
        const closestData = data.find(d => d.id === offset);
        tooltip.style("display", "block")
            .html(`${closestData.date} vs. ${closestData.oppTeamName}: ${closestData.madeShot}/${closestData.total} (${closestData.efg} efg%)`)
            .style("color", newColorScale(getColorBand(Math.round(closestData.efg))))
            .style("left", `${event.pageX + 10}px`)
            .style("top", `${event.pageY - 10}px`)
            .style("opacity", 1);

        const xPos = xBar(closestData.id) + margin.left + xBar.bandwidth() / 2;
        hoverLine.attr("x1", xPos)
            .attr("x2", xPos)
            .attr("y1", margin.top)
            .attr("y2", lineChartHeight + barChartHeight + margin.top)
            .style("opacity", 1);
    })
        .on("mouseout", function (d) {
            tooltip.style("display", "none");
            hoverLine.style("opacity", 0);
        });
}

function formatDate(dateStr) {
    let year = dateStr.substring(0, 4);
    let month = dateStr.substring(4, 6);
    let day = dateStr.substring(6, 8);
    let date = new Date(year, month - 1, day - 1);
    function getDaySuffix(day) {
        const j = day % 10,
            k = day % 100;
        if (j == 1 && k != 11) {
            return day + "st";
        }
        if (j == 2 && k != 12) {
            return day + "nd";
        }
        if (j == 3 && k != 13) {
            return day + "rd";
        }
        return day + "th";
    }
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let formattedDate = `${getDaySuffix(date.getDate())} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
    return formattedDate;
}