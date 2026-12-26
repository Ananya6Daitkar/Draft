export const historicalValidation = {
  "scope": "Bounded first 1,799 game rows and 17,999 roster rows; complete team-game records only, unique five active players and picks; valid finished LoL games. Hold out latest ~20% of team series, train strictly before first test game. Baseline top 12 overall picks before same cutoff excluding test series. This measures candidate-set coverage, not draft or match predictions.",
  "gamesBlob": "b4161bb5b31ef47bce33b02bb1603a06e0ae7f2b",
  "rostersBlob": "333e62a7062a334c1078977878a3b1bf62caad59",
  "results": [
    {
      "team": "Cloud9 Kia",
      "trainGames": 110,
      "testGames": 32,
      "trainSeries": 42,
      "testSeries": 11,
      "testPicks": 160,
      "teamHits": 30,
      "leagueHits": 32,
      "topN": 12,
      "cutoff": "2026-07-26T20:24:33.871Z",
      "baselineTrainTeamGames": 3284
    },
    {
      "team": "FlyQuest",
      "trainGames": 85,
      "testGames": 28,
      "trainSeries": 35,
      "testSeries": 9,
      "testPicks": 140,
      "teamHits": 31,
      "leagueHits": 25,
      "topN": 12,
      "cutoff": "2026-04-18T21:34:25.409Z",
      "baselineTrainTeamGames": 2972
    },
    {
      "team": "Team Liquid Honda",
      "trainGames": 82,
      "testGames": 31,
      "trainSeries": 36,
      "testSeries": 10,
      "testPicks": 155,
      "teamHits": 25,
      "leagueHits": 29,
      "topN": 12,
      "cutoff": "2026-05-02T22:48:04.457Z",
      "baselineTrainTeamGames": 3064
    },
    {
      "team": "Shopify Rebellion",
      "trainGames": 73,
      "testGames": 20,
      "trainSeries": 30,
      "testSeries": 8,
      "testPicks": 100,
      "teamHits": 26,
      "leagueHits": 24,
      "topN": 12,
      "cutoff": "2026-04-19T20:07:41.038Z",
      "baselineTrainTeamGames": 2986
    }
  ]
};
