export const profiles = [
  {
    "source": "GRID metadata aggregate (bounded sample)",
    "opponent": "Cloud9 Kia",
    "team_id": "47351",
    "games_count": 142,
    "targets": [
      "Corki",
      "Ezreal",
      "Renekton",
      "Ambessa",
      "Gnar",
      "Vi",
      "Alistar",
      "Taliyah",
      "Aurora",
      "Nautilus",
      "Orianna",
      "Rumble"
    ],
    "weights": {
      "Corki": 24,
      "Ezreal": 22,
      "Renekton": 21,
      "Ambessa": 20,
      "Gnar": 20,
      "Vi": 18,
      "Alistar": 17,
      "Taliyah": 16,
      "Aurora": 15,
      "Nautilus": 15,
      "Orianna": 15,
      "Rumble": 15
    },
    "scope": "First 1,799 game rows and 17,999 roster rows; completed valid LoL games joined by series, game and session; active roster picks only. Counts are sample frequencies, not exhaustive."
  },
  {
    "source": "GRID metadata aggregate (bounded sample)",
    "opponent": "FlyQuest",
    "team_id": "340",
    "games_count": 113,
    "targets": [
      "Xin Zhao",
      "Ezreal",
      "Rumble",
      "Sion",
      "Alistar",
      "Taliyah",
      "Corki",
      "Jhin",
      "Neeko",
      "Varus",
      "Viktor",
      "Ambessa"
    ],
    "weights": {
      "Xin Zhao": 18,
      "Ezreal": 16,
      "Rumble": 16,
      "Sion": 16,
      "Alistar": 14,
      "Taliyah": 14,
      "Corki": 13,
      "Jhin": 13,
      "Neeko": 13,
      "Varus": 13,
      "Viktor": 13,
      "Ambessa": 12
    },
    "scope": "First 1,799 game rows and 17,999 roster rows; completed valid LoL games joined by series, game and session; active roster picks only. Counts are sample frequencies, not exhaustive."
  },
  {
    "source": "GRID metadata aggregate (bounded sample)",
    "opponent": "Team Liquid Honda",
    "team_id": "47363",
    "games_count": 113,
    "targets": [
      "Rumble",
      "Renekton",
      "Xin Zhao",
      "Rakan",
      "Sion",
      "Ezreal",
      "Pantheon",
      "Neeko",
      "Taliyah",
      "Kai'Sa",
      "Azir",
      "Rell"
    ],
    "weights": {
      "Rumble": 19,
      "Renekton": 18,
      "Xin Zhao": 18,
      "Rakan": 16,
      "Sion": 16,
      "Ezreal": 15,
      "Pantheon": 15,
      "Neeko": 14,
      "Taliyah": 14,
      "Kai'Sa": 13,
      "Azir": 12,
      "Rell": 12
    },
    "scope": "First 1,799 game rows and 17,999 roster rows; completed valid LoL games joined by series, game and session; active roster picks only. Counts are sample frequencies, not exhaustive."
  },
  {
    "source": "GRID metadata aggregate (bounded sample)",
    "opponent": "Shopify Rebellion",
    "team_id": "53073",
    "games_count": 93,
    "targets": [
      "Ezreal",
      "Xin Zhao",
      "Corki",
      "Rumble",
      "Annie",
      "Nautilus",
      "Ryze",
      "Leona",
      "Lucian",
      "Neeko",
      "Ambessa",
      "Azir"
    ],
    "weights": {
      "Ezreal": 20,
      "Xin Zhao": 15,
      "Corki": 13,
      "Rumble": 13,
      "Annie": 12,
      "Nautilus": 12,
      "Ryze": 12,
      "Leona": 11,
      "Lucian": 11,
      "Neeko": 11,
      "Ambessa": 10,
      "Azir": 10
    },
    "scope": "First 1,799 game rows and 17,999 roster rows; completed valid LoL games joined by series, game and session; active roster picks only. Counts are sample frequencies, not exhaustive."
  }
];
// Hypothetical strategy authored solely to demonstrate the checkpoint model.
// Prior picks are not GRID records, and pools are not Cloud9 coach preferences.
export const historicalExercise = {
 name:'Illustrative Game 3 plan', opponent:'Team Liquid Honda', source:'GRID aggregate + hypothetical plan', game:3,
 pools:{Top:['Gnar','Renekton','Rumble','Sion'],Jungle:['Vi','Jarvan IV','Xin Zhao','Pantheon'],Mid:['Ahri','Taliyah','Azir','Orianna'],Bot:['Jinx','Ezreal','Kai\u0027Sa','Varus'],Support:['Rakan','Rell','Neeko','Alistar']},
 reserves:{Top:['Ornn'],Jungle:['Wukong','Nocturne'],Mid:['Syndra'],Bot:['Xayah'],Support:['Bard']},
 history:[{game:1,own:['Gnar','Vi','Ahri','Jinx','Leona'],opp:['Gragas','Sejuani','Sylas','Kalista','Braum']},{game:2,own:['K\u0027Sante','Jarvan IV','Orianna','Zeri','Lulu'],opp:['Aatrox','Lee Sin','Viktor','Lucian','Thresh']}],
 targets:profiles[2].targets,weights:profiles[2].weights
};
