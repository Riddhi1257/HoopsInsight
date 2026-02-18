let mar = { top: 10, right: 0, bottom: 0, left: 0 },
  s_width = 400 - mar.left - mar.right,
  s_height = 400 - mar.top - mar.bottom

const clearScatterPlot = ind => {
  console.log('clearing scatterplot')
  d3.select(`#courtChart-chart${ind}`).selectAll('circle').remove()
}

function drawScatterPlot(api_data, ind) {
  const data = []

  for (datapoint in api_data.resultSets[0].rowSet) {

    data.push({
      original_x: api_data.resultSets[0].rowSet[datapoint][17],
      original_y: api_data.resultSets[0].rowSet[datapoint][18],
      x: ((api_data.resultSets[0].rowSet[datapoint][17] + 250) * 4) / 5,
      y: ((470 - api_data.resultSets[0].rowSet[datapoint][18]) * 4) / 5,
      points: api_data.resultSets[0].rowSet[datapoint][12][0],
      success: api_data.resultSets[0].rowSet[datapoint][20]
    })
  }

  d3.select(`#courtChart-chart${ind}`).selectAll('circle').remove()

  let svg = d3
    .select(`#courtChart-chart${ind}`)
    .append('svg')
    .attr('width', s_width + mar.left + mar.right)
    .attr('height', s_height + mar.top + mar.bottom)
    .append('g')
    .attr('transform', 'translate(' + mar.left + ',' + mar.top + ')')

  // Add X axis for scatterplot
  let x = d3.scaleLinear().domain([10, 400]).range([10, s_width])

  // Add Y axis for scatterplot
  let y = d3.scaleLinear().domain([400, 10]).range([10, s_height])

  // Customization for scatterplot
  // svg.selectAll('.tick line').attr('stroke', 'white')
  // Color scale for scatterplot
  let color = d3
    .scaleOrdinal()
    .domain(['true', 'false'])
    .range(['#69b3a2', '#FF0000'])

  let div = d3
    .select(`#courtChart-chart${ind}`)
    .append('div')
    .attr('class', 'scatterplot-tooltip')
    .style('opacity', 0)
  // Add dots based on "success" property for scatterplot
  svg
    .selectAll('dot')
    .data(data)
    .enter()
    .append('circle')
    .attr('cx', function (d) {
      return x(d.x)
    })
    .attr('cy', function (d) {
      return y(d.y)
    })
    .attr('r', 5)
    .style('fill', function (d) {
      return color(d.success.toString())
    })
    .on('mouseover', function (event, d) {
      div
        .html(d.original_x + ', ' + d.original_y)
        .style('opacity', 1)
        .style('left', event.pageX + 10 + 'px')
        .style('top', event.pageY - 15 + 'px')
        .style('background-color', 'red')

    })
    .on('mouseout', function (d) {
      div.style('opacity', 0)
    })
}


function drawFreqeuncyGraph(api_data, ind) {
  console.log('here')
  const data = []
  for (datapoint in api_data.resultSets[0].rowSet) {
    data.push({
      x: api_data.resultSets[0].rowSet[datapoint][17] + 250,
      y: 470 - api_data.resultSets[0].rowSet[datapoint][18],
      points: api_data.resultSets[0].rowSet[datapoint][12][0],
      success: api_data.resultSets[0].rowSet[datapoint][20]
    })
  }
  console.log(data)
  d3.select(`#shotFrequency-bargraph-horizontal-${ind}`).selectAll('*').remove()
  d3.select(`#shotFrequency-bargraph-vertical-${ind}`).selectAll('*').remove()

  let horizontal_bar_svg = d3
    .select(`#shotFrequency-bargraph-horizontal-${ind}`)
    .append('svg')
    .attr('width', 400)
    .attr('height', s_height + mar.top + mar.bottom)
    .append('g')
    .attr('transform', 'translate(' + mar.left + ')')

  // Calculate frequency data for bar graph
  const horizontalFrequencyMap = {}
  // for (let i = 1; i <= 500; i += 25) {
  //   horizontalFrequencyMap[⁠ ${i}-${i + 25} ⁠] = 0
  // }

  for (i = 0; i < 20; i++) {
    horizontalFrequencyMap[i] = 0
  }

  data.forEach(function (d) {
    if (Math.floor(d.x / 25) < 20) {
      horizontalFrequencyMap[Math.floor(d.x / 25)]++
    } else {
      horizontalFrequencyMap[19]++

    }
  })

  // Normalize frequency map
  const normalizedhorizontalFrequencyMap = {}
  const maxFrequency = Math.max(...Object.values(horizontalFrequencyMap))
  for (const key in horizontalFrequencyMap) {
    normalizedhorizontalFrequencyMap[key] =
      (horizontalFrequencyMap[key] / maxFrequency) * 70
  }

  // Convert frequency map to an array of objects for the bar chart
  const horizontalFrequencyData = Object.keys(
    normalizedhorizontalFrequencyMap
  ).map(function (key) {
    return {
      x: parseInt(key),
      frequency: normalizedhorizontalFrequencyMap[key]
    }
  })


  // X axis for bar graphv
  let xBar = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(horizontalFrequencyData, function (d) {
        return d.x
      }) + 1
    ])
    .range([0, 400])

  horizontal_bar_svg
    .append('g')
    .attr('transform', 'translate(0,' + 0 + ')') // Adjust the y-coordinate to align with the scatterplot
    .call(d3.axisBottom(xBar))
    .selectAll('text')
    .style('text-anchor', 'end')
    .style('color', '#11232e')

  // Y axis for bar graph
  let yBar = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(horizontalFrequencyData, function (d) {
        return d.frequency
      })
    ])
    .range([0, 70])

  horizontal_bar_svg
    .append('g')
    .call(d3.axisLeft(yBar))
    .style('color', '#11232e')

  const blueToOrangeInterpolator = t => {
    // t is a value between 0 and 1
    return t < 0.5
      ? d3.interpolateBlues((0.5 - t) * 2) // Scale t to [0, 1] for the blue half
      : d3.interpolateOranges((t - 0.5) * 2) // Scale t to [0, 1] for the orange half
  }

  // Bars for bar graph
  horizontal_bar_svg
    .selectAll('mybar')
    .data(horizontalFrequencyData)
    .enter()
    .append('rect')
    .attr('class', 'mybar1')
    .attr('transform', 'translate(0,' + 0 + ')')
    .attr('x', function (d) {
      return xBar(d.x)
    })
    .attr('y', function (d) {
      return 0
    })
    .attr('width', 18) // Adjust width as needed
    .attr('height', function (d) {
      return yBar(d.frequency)
    })
    .attr('stroke', 'white')
    .attr('stroke-width', '1px')
    .attr('fill', function (d) {
      // Calculate the gradient color based on frequency
      const gradientColor = d3.scaleSequential(blueToOrangeInterpolator)(
        d.frequency /
        d3.max(horizontalFrequencyData, function (d) {
          return d.frequency
        })
      )
      return gradientColor
    })
    .attr('opacity', 1) // Set initial opacity to 1
    .on('mouseover', function (event, i) {
      d3.select(this).attr('opacity', 1) // Set opacity of the hovered bar to 1
      d3.selectAll('rect').filter(':not(:hover)').attr('opacity', 0.5) // Reduce opacity of all other bars to 0.5
      d3.selectAll('circle').attr('opacity', 0.5)
      let val = i.x
      let lower = val * 25 + 1
      let higher = lower + 25
      for (let j = 0; j < data.length; j++) {
        if (data[j].x >= lower && data[j].x <= higher) {
          d3.selectAll('circle')
            .filter(function (d) {
              return d.x == data[j].x
            })
            .attr('opacity', 1)
        }
      }
    })
    .on('mouseout', function () {
      d3.selectAll('rect').attr('opacity', 1) // Restore opacity of all bars to 1
      d3.selectAll('circle').attr('opacity', 1)
    })

  // Create a separate SVG for the vertical bar graph
  let verticalBar_svg = d3
    .select(`#shotFrequency-bargraph-vertical-${ind}`)
    .append('svg')
    .attr('width', s_width)
    .attr('height', s_height)
    .append('g')
    .attr('transform', 'translate(' + mar.left + ',' + -8 + ')')

  // Calculate frequency data for vertical bar graph
  const verticalFrequencyMap = {}
  for (let i = 0; i < 20; i++) {
    verticalFrequencyMap[i] = 0
  }
  data.forEach(function (d) {
    // const range = Math.floor(d.y / 25) * 25;
    // const key = ⁠ ${range}-${range + 25} ⁠;
    if (Math.floor(d.y / 25) == 20) {
      verticalFrequencyMap[19]++
    } else if (d.y < 0) {
      verticalFrequencyMap[0]++
    } else {
      verticalFrequencyMap[Math.floor(d.y / 25)]++
    }
  })

  // Normalize verticalFrequencyMap
  const normalizedVerticalFrequencyMap = {}
  const maxVerticalFrequency = Math.max(...Object.values(verticalFrequencyMap))
  for (const key in verticalFrequencyMap) {
    normalizedVerticalFrequencyMap[key] =
      (verticalFrequencyMap[key] / maxVerticalFrequency) * 70
  }

  // Convert frequency map to an array of objects for the vertical bar chart
  const verticalFrequencyData = Object.keys(normalizedVerticalFrequencyMap).map(
    function (key) {
      return {
        y: parseInt(key),
        frequency: normalizedVerticalFrequencyMap[key]
      }
    }
  )


  // X axis for vertical bar graph
  let xVerticalBar = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(verticalFrequencyData, function (d) {
        return d.frequency
      })
    ])
    .range([0, 70])

  verticalBar_svg
    .append('g')
    .attr('transform', 'translate(100,' + s_height + ')') // Adjust the y-coordinate to align with the scatterplot
    .call(d3.axisBottom(xVerticalBar))
    .style('color', '#11232e')



  // Y axis for vertical bar graph
  let yVerticalBar = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(verticalFrequencyData, function (d) {
        return d.y
      }) + 1
    ])
    .range([400, 0])

  // let reversey = d3
  //   .scaleLinear()
  //   .domain([height, 0])
  //   .range([
  //     0,
  //     d3.max(verticalFrequencyData, function (d) {
  //       return d.y
  //     }) + 1
  //   ])

  verticalBar_svg
    .append('g')
    .call(d3.axisLeft(yVerticalBar))
    .style('color', '#11232e')

  // Bars for vertical bar graph
  verticalBar_svg
    .selectAll('mybar')
    .data(verticalFrequencyData)
    .enter()
    .append('rect')
    .attr('x', 0)
    .attr('y', function (d) {
      return yVerticalBar(d.y)
    })
    .attr('width', function (d) {
      return xVerticalBar(d.frequency) - 20
    })
    .attr('height', 20) // Adjust height as needed
    .attr('stroke', 'white')
    .attr('stroke-width', '1px')
    .attr('fill', function (d) {
      // Calculate the gradient color based on frequency
      const gradientColor = d3.scaleSequential(blueToOrangeInterpolator)(
        d.frequency /
        d3.max(verticalFrequencyData, function (d) {
          return d.frequency
        })
      )
      return gradientColor
    })
    .attr('opacity', 1) // Set initial opacity to 1
    .on('mouseover', function (event, i) {


      d3.select(this).attr('opacity', 1) // Set opacity of the hovered bar to 1
      d3.selectAll('rect').filter(':not(:hover)').attr('opacity', 0.5) // Reduce opacity of all other bars to 0.5
      d3.selectAll('circle').attr('opacity', 0.5)

      let val = i.y
      let lower = val * 25 + 1
      let higher = lower + 25
      for (let j = 0; j < data.length; j++) {
        if (data[j].y >= lower && data[j].y <= higher) {
          d3.selectAll('circle')
            .filter(function (d) {
              return d.y == data[j].y
            })
            .attr('opacity', 1)
        }
      }
    })
    .on('mouseout', function () {
      d3.selectAll('rect').attr('opacity', 1) // Restore opacity of all bars to 1
      d3.selectAll('circle').attr('opacity', 1)
    })
}
