const courtChartWidth = 400;
const courtChartHeight = 400;
const centerX = courtChartWidth*0.45;
const centerY = courtChartWidth*0.05;
const transform = { x: courtChartWidth*0.05, y: courtChartWidth*0.08 };
const courtZones = [
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: 0, outerRadius: courtChartWidth*0.08, startAngle: 0, endAngle: 360, id: 'rim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.08, outerRadius: courtChartWidth*0.16, startAngle: 0, endAngle: 114, id: 'rightNearRim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.08, outerRadius: courtChartWidth*0.16, startAngle: 114, endAngle: 158, id: 'rightElbowNearRim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.08, outerRadius: courtChartWidth*0.16, startAngle: 158, endAngle: 202, id: 'midElbowNearRim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.08, outerRadius: courtChartWidth*0.16, startAngle: 202, endAngle: 246, id: 'leftElbowNearRim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.08, outerRadius: courtChartWidth*0.16, startAngle: 246, endAngle: 360, id: 'leftNearRim' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.16, outerRadius: courtChartWidth*0.34, startAngle: 0, endAngle: 114, id: 'rightBlockMid' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.16, outerRadius: courtChartWidth*0.34, startAngle: 114, endAngle: 158, id: 'rightElbowMid' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.16, outerRadius: courtChartWidth*0.34, startAngle: 158, endAngle: 202, id: 'midElbowMid' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.16, outerRadius: courtChartWidth*0.34, startAngle: 202, endAngle: 246, id: 'leftElbowMid' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.16, outerRadius: courtChartWidth*0.34, startAngle: 246, endAngle: 360, id: 'leftBlockMid' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.34, outerRadius: courtChartWidth*0.48, startAngle: 0, endAngle: 114, id: 'rightBlockLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.34, outerRadius: courtChartWidth*0.48, startAngle: 114, endAngle: 158, id: 'rightElbowLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.34, outerRadius: courtChartWidth*0.48, startAngle: 158, endAngle: 202, id: 'midElbowLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.34, outerRadius: courtChartWidth*0.48, startAngle: 202, endAngle: 246, id: 'leftElbowLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.34, outerRadius: courtChartWidth*0.48, startAngle: 246, endAngle: 360, id: 'leftBlockLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.48, outerRadius: courtChartWidth*0.54, startAngle: 0, endAngle: 158, id: 'rightWingThree' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.48, outerRadius: courtChartWidth*0.54, startAngle: 158, endAngle: 202, id: 'midThree' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.48, outerRadius: courtChartWidth*0.54, startAngle: 202, endAngle: 360, id: 'leftWingThree' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.54, outerRadius: courtChartWidth, startAngle: 0, endAngle: 158, id: 'rightWingThreeLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.54, outerRadius: courtChartWidth, startAngle: 158, endAngle: 202, id: 'midThreeLong' },
    { center: [centerX + transform.x, centerY + transform.y], innerRadius: courtChartWidth*0.54, outerRadius: courtChartWidth, startAngle: 202, endAngle: 360, id: 'leftWingThreeLong' },
];
const leftCornerThree = { x1: 0, x2: courtChartWidth*0.06, y1: 20, y2: 155 };
const rightCornerThree = { x1: courtChartWidth*0.94, x2: courtChartWidth, y1: 20, y2: 155 };

const pointInArc = (point, arcCenter, innerRadius, outerRadius, startAngle, endAngle) => {
    let distance = Math.sqrt(Math.pow(point[0] - arcCenter[0], 2) + Math.pow(point[1] - arcCenter[1], 2));
    
    if (distance >= innerRadius && distance <= outerRadius) {
        let angle = Math.atan2(point[0] - arcCenter[0], arcCenter[1] - point[1]) * (180 / Math.PI);
        if (angle < 0) {
            angle += 360;
        }
        if (startAngle <= angle && angle <= endAngle) {
            return true;
        }
    }
    
    return false;
}

const findZoneId = (x_location, y_location) => {
    let zoneId = '';

    if (x_location >= leftCornerThree.x1 && x_location <= leftCornerThree.x2 && y_location >= leftCornerThree.y1 && y_location <= leftCornerThree.y2) {
        zoneId = 'leftCornerThree';
    } else if (x_location >= rightCornerThree.x1 && x_location <= rightCornerThree.x2 && y_location >= rightCornerThree.y1 && y_location <= rightCornerThree.y2) {
        zoneId = 'rightCornerThree';
    } else {
        for (let i=0;i<courtZones.length;i++) {
            if (pointInArc([x_location, y_location], courtZones[i].center, courtZones[i].innerRadius, courtZones[i].outerRadius, courtZones[i].startAngle, courtZones[i].endAngle)) {
                zoneId = courtZones[i].id;
                break;
            }
        }
    }
    return zoneId;
}

const findRegionId = (x_location, y_location) => {
    const numberOfRows = 16;
    const numberOfColumns = 17;
    const width = courtChartWidth;
    const height = courtChartHeight;
    const cellWidth = width / numberOfColumns;
    const cellHeight = (height - 40) / numberOfRows;
    const r = Math.min(Math.floor(y_location / cellHeight), numberOfRows - 1);
    const c = Math.min(Math.floor(x_location / cellWidth), numberOfColumns - 1);
    return `cell_row_${r}_col_${c}`;
}

const getColorBand = (val) => {
    if (val <= 30) {
        return 0;
    } else if (val <= 40) {
        return 1;
    } else if (val <= 45) {
        return 2;
    } else if (val <= 50) {
        return 3;
    } else if (val <= 55) {
        return 4;
    } else if (val <= 60) {
        return 5;
    } else if (val <= 70) {
        return 6;
    } else {
        return 7;
    }
}