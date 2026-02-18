let headerDict = {};
let player1Data = undefined;
let player2Data = undefined;
const clearCourtChart = (keepChartType, ind) => {
	if (keepChartType !== 'Zone') {
		clearZoneChart(ind);
	}
	if (keepChartType !== 'Region') {
		clearRegionChart(ind);
	}
	if (keepChartType !== 'Cell') {
		clearRegionChartCell(ind);
	}
	if (keepChartType !== 'Shot') {
		clearScatterPlot(ind);
	}
};

const createCourtChart = (
	data,
	ind,
	teamData,
	selectedChartType,
	selectedShotType
) => {
	if (ind == 1) {
		player1Data = data;
	}
	if (ind == 2) {
		player2Data = data;
	}

	let { headers } = data.resultSets[0];
	headers.forEach((key, idx) => {
		headerDict[key] = idx;
	});

	updatePlayerImages(data);

	// create tree map chart
	drawTreeMap(data, ind, selectedShotType);

	// Create Legends
	if (!d3.select(`#efficiency-legend${ind}`).node()) {
		createEfficiencyLegends(ind);
		createFrequencyLegends(ind);
	}

	// Draw charts
	if (selectedChartType == 'Shot') {
		clearCourtChart('Shot', ind);
		drawScatterPlot(data, ind);
        drawFreqeuncyGraph(data, ind);
	} else if (selectedChartType == 'Zone') {
		clearCourtChart('Zone', ind);
		drawShotZones(data, ind);
		// clearRegionChartCell(ind);
	} else if (selectedChartType == 'Region') {
		clearCourtChart('Region', ind);
		drawShotRegions(data, ind);
		// clearRegionChartCell(ind);
	} else if (selectedChartType == 'Cell') {
		clearCourtChart('Cell', ind);
		drawShotCells(data, ind);
		// console.log('calling drawShotCells');
		// clearCourtChart('Region', ind);
		// clearCourtChart('Zone', ind);
	}

	if (data.resultSets[0].rowSet.length) {
		drawSeasonTrendCharts(data, ind, teamData);
	} else {
		resetSeasonTrendData();
	}
	drawShotDistancePlot(data, ind);
};

const drawComparisonCharts = () => {
	if (player1Data && player2Data) {
		console.log('got both player data');
		drawCVCharts(player1Data, player2Data);
	}
};

const updatePlayerImages = () => {
	const playerSelect1 = document.getElementById('playerSelect1');
	const seasonSelect1 = document.getElementById('seasonSelect1');
	const playerImage1 = document.getElementById('playerImage1');
	if (playerSelect1.value) {
		playerImage1.src =
			'https://cdn.nba.com/headshots/nba/latest/1040x760/' +
			playerSelect1.value +
			'.png';
		playerImage1.style.display = 'block';
	} else {
		playerImage1.src = '';
		playerImage1.style.display = 'none';
	}
	const playerName1 = document.getElementById('playerName1');
	playerName1.innerHTML = `${
		playerSelect1.options[playerSelect1.selectedIndex].text
	} (${seasonSelect1.options[seasonSelect1.selectedIndex].text})`;

	const playerSelect2 = document.getElementById('playerSelect2');
	const seasonSelect2 = document.getElementById('seasonSelect2');
	const playerImage2 = document.getElementById('playerImage2');
	if (playerSelect2.value) {
		playerImage2.src =
			'https://cdn.nba.com/headshots/nba/latest/1040x760/' +
			playerSelect2.value +
			'.png';
		playerImage2.style.display = 'block';
	} else {
		playerImage2.src = '';
		playerImage2.style.display = 'none';
	}
	const playerName2 = document.getElementById('playerName2');
	playerName2.innerHTML = `${
		playerSelect2.options[playerSelect2.selectedIndex].text
	} (${seasonSelect2.options[seasonSelect2.selectedIndex].text})`;
};

async function getChart(ind) {
	const selectedPlayer = document.getElementById(`playerSelect${ind}`).value;
	const selectedSeason = document.getElementById(`seasonSelect${ind}`).value;
	const selectedSeasonType = document.querySelector(
		`input[name="seasonType${ind}"]:checked`
	).value;

    if (!selectedPlayer || !selectedSeason || !selectedSeasonType) {
        return;
    }

	const selectedChartType = document.querySelector(
		`input[name="chartType"]:checked`
	).value;
	const selectedShotType = document.querySelector(
		`input[name="shotType${ind}"]:checked`
	).value;

	console.log(
		ind,
		selectedPlayer,
		selectedSeason,
		selectedSeasonType,
		selectedChartType,
		selectedShotType
	);

	try {
		const data = await getShotDetails(
			selectedPlayer,
			selectedSeason,
			selectedSeasonType
		);
		const teamData = await getTeams();
		createCourtChart(
			data,
			ind,
			teamData,
			selectedChartType,
			selectedShotType
		);
	} catch (error) {
		console.error('Error:', error);
	}
	drawComparisonCharts();
}

function getShotDetails(selectedPlayer, selectedSeason, selectedSeasonType) {
	const url = `${window.origin}/shotChartDetail`;
	return fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams({
			playerID: selectedPlayer,
			season: selectedSeason,
			seasonType: selectedSeasonType
		})
	}).then(response => response.json());
}

document.addEventListener('DOMContentLoaded', function () {
	const selectElement1 = document.getElementById('playerSelect1');
	const selectElement2 = document.getElementById('playerSelect2');
	const url = `${window.origin}/players`;
	fetch(url)
		.then(response => response.json())
		.then(data => {
			selectElement1.innerHTML =
				'<option value="" disabled selected>Select Player</option>'; // Clear previous options
			selectElement2.innerHTML =
				'<option value="" disabled selected>Select Player</option>'; // Clear previous options
			data.forEach(player => {
				if (player.is_active) {
					const option = new Option(player.full_name, player.id);
					selectElement1.add(option);
				}
			});
			data.forEach(player => {
				if (player.is_active) {
					const option = new Option(player.full_name, player.id);
					selectElement2.add(option);
				}
			});
		})
		.catch(error => console.error('Error:', error));
});

function getTeams() {
	const url = `${window.origin}/teams`;
	return fetch(url, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		}
	}).then(response => response.json());
}
