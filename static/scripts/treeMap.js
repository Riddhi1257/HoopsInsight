const shotActionCategory = ["Jump Shot", "Layup", "Dunk", "Floater", "Hook Shot"];
const shotZoneCategory = ["2P", "3P"]
const margin = {top: 10, right: 10, bottom: 10, left: 10},
    width = 310 - margin.left - margin.right,
    height = 350 - margin.top - margin.bottom;
let totalAttempts = 0, totalMade = 0, total3PM = 0, totalEFG = 0;

function drawTreeMap(data, ind, selectedShotType) {
    console.log("Drawing Tree map ...")
    let treeData = createTreeData(data, selectedShotType);

    const svg = d3.select(`#treemap_svg${ind}`)
        .attr('width', width)
        .attr('height', height);

    svg.selectAll('*').remove();

    const root = d3.hierarchy(treeData)
        .sum(d => d.value)
        .sort((a, b) => b.value - a.value);

    d3.treemap()
    .size([width, height-30])
    .paddingTop(28)
    .paddingInner(3)      // Padding between each rectangle
    (root)

    let div = d3.select("body").append("div")
        .attr("class", "treeMapTooltip")
        .style("opacity", 0);

    //console.log(d.parent.data.name)
    const transition = d3.transition().duration(1000);

    svg
        .selectAll("rect")
        .data(root.leaves())
        .enter()
        .append("rect")
        .attr('class', function(d) { return d.data.name})
        .attr('x', function (d) { return d.x0; })
        .attr('y', function (d) { return d.y0; })
        .attr('width', 0) 
        .attr('height', 0) 
        .style("stroke", "white")
        .style("fill", function(d){ return newColorScale(getColorBand(Math.round(d.data.efg * 100)))})
        .on('mouseover', function (event, d) {

            div.html(d.data.name + ": " + d.data.success + "/"+ d.data.value + " ("+ ((d.data.success/d.data.value)*100).toFixed(1)+ " fg%)")
                .style("opacity", 1)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 50) + "px");
            
            d3.select(this).classed('treeMapHighlight', true);
        })
        .on('mousemove', function (event, d) {
            div
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 50) + 'px');

            d3.select(this).classed('treeMapHighlight', true);
        })
        .on('mouseout', function () {
            div.style('opacity', '0');
            d3.select(this).classed('treeMapHighlight', false);
        })
        .transition(transition) // Apply the transition
        .attr('width', function (d) { return d.x1 - d.x0; })
        .attr('height', function (d) { return d.y1 - d.y0; })
        

    svg
        .selectAll("text")
        .data(root.leaves())
        .enter()
        .append("text")
            .attr("x", function(d){ return d.x0+5})    // +10 to adjust position (more right)
            .attr("y", function(d){ return d.y0+15})    // +20 to adjust position (lower)
            .text(function(d){ 
                if(d.x1-d.x0 < 75) return ""
                else return d.data.name 
            })
            .attr("font-size", "8px")
            .attr("fill", "grey")
  
    // and to add the text labels
    svg
        .selectAll("vals")
        .data(root.leaves())
        .enter()
        .append("text")
            .attr("x", function(d){ return d.x0+5})    // +10 to adjust position (more right)
            .attr("y", function(d){ return d.y0+25})    // +20 to adjust position (lower)
            .text(function(d){ 
                if(d.x1-d.x0 < 75) return ""
                else return Math.floor(100*d.data.efg) + " efg%" ;
            })
            .attr("font-size", "8px")
            .attr("fill", "black")
    
    // Add title for the categories
    svg
        .selectAll("titles")
        .data(root.descendants().filter(function(d){return d.depth==1}))
        .enter()
        .append("text")
            .attr("x", function(d){ return d.x0})
            .attr("y", function(d){ return d.y0+21})
            .text(function(d){ return d.data.name })
            .attr("font-size", "10px")
            .attr("fill", "white")

    svg.append("rect")
            .attr("x", 0)      
            .attr("y", height-20)       
            .attr("width", width)  
            .attr("height", 25) 
            .style("fill", newColorScale(getColorBand(Math.round(totalEFG * 100))));

    svg.append("text")
            .attr("x", 0)
            .attr("y", height-5)
            .text("Overall " + totalMade+"/"+totalAttempts + " (" + (100*totalMade/totalAttempts).toFixed(2)+ " %) " + Math.floor(100*totalEFG) + " efg%")
            .attr("font-size", "13px")
            .attr("fill", "grey")
        
}

function createTreeData(data, selectedShotType) {
    let { headers, rowSet: playerDetails } = data.resultSets[0];
    headers.forEach((key, idx) => {
        headerDict[key] = idx
    });
    let zoneData = getZoneData(playerDetails); // to calculate totalShot attributes
    let shotData = selectedShotType == "Shot Action" ? getActionData(playerDetails) : zoneData;
    
    let treeData = {
        name: "Basketball Shots",
        children: []
    };
    
    // Convert actionData to the required hierarchical format for D3
    Object.keys(shotData).forEach(shot => {
        let category = {
            name: shot,
            children: []
        };
        Object.keys(shotData[shot]).forEach(subCategory => {
            category.children.push({
                name: subCategory,
                value: shotData[shot][subCategory].total,
                success: shotData[shot][subCategory].success,
                threePM: shotData[shot][subCategory].threePM,
                efg: (shotData[shot][subCategory].success + 0.5*shotData[shot][subCategory].threePM)/shotData[shot][subCategory].total 
            });
        });
        treeData.children.push(category);
    });
    return treeData;
}

function getZoneData(playerDetails) {
    let zoneData = {}
    totalAttempts = 0, totalMade = 0, total3PM = 0, totalEFG = 0;

    playerDetails.forEach(detail => {
        let shotType = detail[headerDict['SHOT_TYPE']];
        let shotZone = detail[headerDict['SHOT_ZONE_BASIC']];
        
        shotZoneCategory.forEach(category => {
            if(shotType.includes(category)){
                if(!zoneData[category]) zoneData[category] = {}

                if(!zoneData[category][shotZone]) {
                    zoneData[category][shotZone] = {
                        total: 0,
                        success: 0,
                        threePM: 0
                    }
                }
                totalAttempts++;
                zoneData[category][shotZone].total++;
                if (detail[headerDict.EVENT_TYPE] !== "Missed Shot") {
                    totalMade++;
                    zoneData[category][shotZone].success++;
                    if(detail[headerDict.SHOT_TYPE] === "3PT Field Goal"){
                        total3PM++;
                        zoneData[category][shotZone].threePM++;
                    }
                }
            }
        })
        
    })
    totalEFG = (totalMade + 0.5*total3PM)/totalAttempts;
    console.log(totalAttempts, totalMade, totalEFG)
    return zoneData;
}

function getActionData(playerDetails) {
    let actionData = {}
    

    playerDetails.forEach(detail => {
        let actionType = detail[headerDict['ACTION_TYPE']];
        
        shotActionCategory.forEach(category => {
            if (doesActionTypeBelongsToShotActionCategory(actionType, category)) {
                if(!actionData[category]) actionData[category] = {}

                if (!actionData[category][actionType]) {
                    actionData[category][actionType] = {
                        total: 0,
                        success: 0,
                        threePM: 0
                    };
                }
                actionData[category][actionType].total++;
                
                if (detail[headerDict.EVENT_TYPE] !== "Missed Shot") {
                    actionData[category][actionType].success++;
                    
                    if(detail[headerDict.SHOT_TYPE] === "3PT Field Goal") {
                        actionData[category][actionType].threePM++;
                        
                    }
                }
            }
        });
    });
    
    return actionData;
}

function doesActionTypeBelongsToShotActionCategory(actionType, category){
    actionTypeLowerCase = actionType.toLowerCase()
    if(category === "Floater") {
        if(actionTypeLowerCase.includes("float")) return true;
        else false;
    } else {
        if(!actionTypeLowerCase.includes("float")){
            if(actionTypeLowerCase.includes(category.toLowerCase())) return true;
            else if(category === "Jump Shot"){
                if(actionType === "Turnaround Fadeaway shot") return true;
                else if(actionTypeLowerCase.includes("jump")) return true;
                else false;
            } else return false
        }
        else false;
    }
}