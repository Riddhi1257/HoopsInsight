from flask import Flask, render_template, request, jsonify
from nba_api.stats.static import players
from nba_api.stats.endpoints import shotchartdetail
from nba_api.stats.static import teams

player_name = 'LeBron James'

all_players = players.get_players()

player = [player for player in all_players if player['full_name'] == player_name][0]

player_id = player['id']
print(player_id)

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route('/players', methods=['GET'])
def getPlayers():
    players_list = players.get_players()
    return jsonify(players_list)

@app.route("/shotChartDetail", methods=["POST"])
def getShotChartDetails():
    playerID = request.form["playerID"]
    season = request.form["season"]
    seasonType = request.form["seasonType"]
    shotChart = shotchartdetail.ShotChartDetail(player_id=playerID,
                                                team_id=0,
                                                season_nullable=season, 
                                                season_type_all_star=seasonType, 
                                                context_measure_simple='FGA')
    return shotChart.get_json()

def getPlayerID(playerName):
    all_players = players.get_players()
    player = [player for player in all_players if player['full_name'] == playerName][0]
    return player['id']

@app.route("/teams", methods=["GET"])
def getTeams():
    team = teams.get_teams()
    return team

if __name__ == "__main__":
    app.run(debug=True)
