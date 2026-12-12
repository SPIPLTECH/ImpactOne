// Regional Championship 2026 - district calculation sheets (transcribed from the
// official "<District> Calculations" PDFs). Values are shown exactly as published.

export type ExcellenceRow = { item: string; pct: number; base: number; noun: string; target: number; actual: number; ach: string; best: string; marks: number };
export type RaceRow = { index: string; indexMarks: number; totalAlcs: number; qualified: number; pct: string; marks: number };
export type MkclRow = { item: string; target: number | null; actual: number | null; ach: string; marks: number | null };
export type DistrictScore = {
  rank: number;
  total: number;
  summary: { name: string; marks: number; outOf: number; rank: number }[];
  excellence: ExcellenceRow[];
  race: RaceRow[];
  mkcl: MkclRow[];
};

export const REGIONAL_SCORES: Record<string, DistrictScore> = {
 "Nagpur": {
  "rank": 4,
  "total": 636.22,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 250.2,
    "outOf": 600,
    "rank": 4
   },
   {
    "name": "Race to Recognition",
    "marks": 185.47,
    "outOf": 300,
    "rank": 6
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 200.55,
    "outOf": 300,
    "rank": 6
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 3966.0,
    "noun": "schools",
    "target": 2380.0,
    "actual": 210.0,
    "ach": "8.82%",
    "best": "19.81%",
    "marks": 44.53
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 873228.0,
    "noun": "students",
    "target": 349291.0,
    "actual": 15701.0,
    "ach": "4.50%",
    "best": "13.34%",
    "marks": 33.69
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 1746456.0,
    "noun": "parents",
    "target": 698582.0,
    "actual": 460.0,
    "ach": "0.066%",
    "best": "0.090%",
    "marks": 73.55
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 33542.0,
    "noun": "teachers",
    "target": 16771.0,
    "actual": 1153.0,
    "ach": "6.87%",
    "best": "7.06%",
    "marks": 97.36
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 3966.0,
    "noun": "schools",
    "target": 1983.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "0.244%",
    "marks": 0.0
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 3966.0,
    "noun": "schools",
    "target": 2380.0,
    "actual": 2.0,
    "ach": "0.084%",
    "best": "7.87%",
    "marks": 1.07
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 221,
    "qualified": 115,
    "pct": "52.04%",
    "marks": 78.05
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 221,
    "qualified": 68,
    "pct": "30.77%",
    "marks": 15.38
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 221,
    "qualified": 201,
    "pct": "90.95%",
    "marks": 63.67
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 221,
    "qualified": 209,
    "pct": "94.57%",
    "marks": 28.37
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 22600.0,
    "actual": 19324.0,
    "ach": "85.50%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 9910.0,
    "actual": 7660.0,
    "ach": "77.30%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 8948.0,
    "actual": 1145.0,
    "ach": "12.80%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "58.53%",
    "marks": 29.27
   },
   {
    "item": "KLiC",
    "target": 2040.0,
    "actual": 1568.5,
    "ach": "76.89%",
    "marks": 38.45
   },
   {
    "item": "MOM",
    "target": 4665.0,
    "actual": 1761.0,
    "ach": "37.75%",
    "marks": 18.88
   },
   {
    "item": "AI Masterclass",
    "target": 22600.0,
    "actual": 18778.0,
    "ach": "83.09%",
    "marks": 41.55
   },
   {
    "item": "ODOT 1",
    "target": 221.0,
    "actual": 187.0,
    "ach": "84.62%",
    "marks": 42.31
   },
   {
    "item": "ODOT 2",
    "target": 221.0,
    "actual": 133.0,
    "ach": "60.18%",
    "marks": 30.09
   }
  ]
 },
 "Wardha": {
  "rank": 5,
  "total": 557.39,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 110.71,
    "outOf": 600,
    "rank": 5
   },
   {
    "name": "Race to Recognition",
    "marks": 189.85,
    "outOf": 300,
    "rank": 5
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 256.83,
    "outOf": 300,
    "rank": 3
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 1457.0,
    "noun": "schools",
    "target": 874.0,
    "actual": 52.0,
    "ach": "5.95%",
    "best": "19.81%",
    "marks": 30.03
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 207789.0,
    "noun": "students",
    "target": 83116.0,
    "actual": 1904.0,
    "ach": "2.29%",
    "best": "13.34%",
    "marks": 17.17
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 415578.0,
    "noun": "parents",
    "target": 166231.0,
    "actual": 7.0,
    "ach": "0.004%",
    "best": "0.090%",
    "marks": 4.7
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 8052.0,
    "noun": "teachers",
    "target": 4026.0,
    "actual": 35.0,
    "ach": "0.869%",
    "best": "7.06%",
    "marks": 12.31
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 1457.0,
    "noun": "schools",
    "target": 729.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "0.244%",
    "marks": 0.0
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 1457.0,
    "noun": "schools",
    "target": 874.0,
    "actual": 32.0,
    "ach": "3.66%",
    "best": "7.87%",
    "marks": 46.49
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 67,
    "qualified": 32,
    "pct": "47.76%",
    "marks": 71.64
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 67,
    "qualified": 44,
    "pct": "65.67%",
    "marks": 32.84
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 67,
    "qualified": 53,
    "pct": "79.10%",
    "marks": 55.37
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 67,
    "qualified": 67,
    "pct": "100.00%",
    "marks": 30.0
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 5640.0,
    "actual": 6403.0,
    "ach": "113.53%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 1516.0,
    "actual": 1479.0,
    "ach": "97.56%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 2010.0,
    "actual": 347.0,
    "ach": "17.26%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "76.12%",
    "marks": 38.06
   },
   {
    "item": "KLiC",
    "target": 565.0,
    "actual": 507.25,
    "ach": "89.78%",
    "marks": 44.89
   },
   {
    "item": "MOM",
    "target": 1205.0,
    "actual": 2794.0,
    "ach": "231.87%",
    "marks": 50.0
   },
   {
    "item": "AI Masterclass",
    "target": 5640.0,
    "actual": 18080.0,
    "ach": "320.57%",
    "marks": 50.0
   },
   {
    "item": "ODOT 1",
    "target": 67.0,
    "actual": 53.0,
    "ach": "79.10%",
    "marks": 39.55
   },
   {
    "item": "ODOT 2",
    "target": 67.0,
    "actual": 46.0,
    "ach": "68.66%",
    "marks": 34.33
   }
  ]
 },
 "Chandrapur": {
  "rank": 2,
  "total": 829.1,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 369.96,
    "outOf": 600,
    "rank": 2
   },
   {
    "name": "Race to Recognition",
    "marks": 204.58,
    "outOf": 300,
    "rank": 3
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 254.56,
    "outOf": 300,
    "rank": 4
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 2455.0,
    "noun": "schools",
    "target": 1473.0,
    "actual": 179.0,
    "ach": "12.15%",
    "best": "19.81%",
    "marks": 61.33
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 367844.0,
    "noun": "students",
    "target": 147138.0,
    "actual": 12727.0,
    "ach": "8.65%",
    "best": "13.34%",
    "marks": 64.82
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 735688.0,
    "noun": "parents",
    "target": 294275.0,
    "actual": 263.0,
    "ach": "0.089%",
    "best": "0.090%",
    "marks": 99.83
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 13979.0,
    "noun": "teachers",
    "target": 6990.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "7.06%",
    "marks": 0.0
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 2455.0,
    "noun": "schools",
    "target": 1228.0,
    "actual": 3.0,
    "ach": "0.244%",
    "best": "0.244%",
    "marks": 100.0
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 2455.0,
    "noun": "schools",
    "target": 1473.0,
    "actual": 51.0,
    "ach": "3.46%",
    "best": "7.87%",
    "marks": 43.97
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 109,
    "qualified": 65,
    "pct": "59.63%",
    "marks": 89.45
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 109,
    "qualified": 59,
    "pct": "54.13%",
    "marks": 27.06
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 109,
    "qualified": 93,
    "pct": "85.32%",
    "marks": 59.72
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 109,
    "qualified": 103,
    "pct": "94.50%",
    "marks": 28.35
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 10690.0,
    "actual": 11731.0,
    "ach": "109.74%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 4833.0,
    "actual": 3180.0,
    "ach": "65.80%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 3144.0,
    "actual": 655.0,
    "ach": "20.83%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "65.46%",
    "marks": 32.73
   },
   {
    "item": "KLiC",
    "target": 965.0,
    "actual": 995.75,
    "ach": "103.19%",
    "marks": 50.0
   },
   {
    "item": "MOM",
    "target": 2130.0,
    "actual": 2389.0,
    "ach": "112.16%",
    "marks": 50.0
   },
   {
    "item": "AI Masterclass",
    "target": 10690.0,
    "actual": 10061.0,
    "ach": "94.12%",
    "marks": 47.06
   },
   {
    "item": "ODOT 1",
    "target": 109.0,
    "actual": 85.0,
    "ach": "77.98%",
    "marks": 38.99
   },
   {
    "item": "ODOT 2",
    "target": 109.0,
    "actual": 78.0,
    "ach": "71.56%",
    "marks": 35.78
   }
  ]
 },
 "Bhandara": {
  "rank": 3,
  "total": 788.01,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 359.17,
    "outOf": 600,
    "rank": 3
   },
   {
    "name": "Race to Recognition",
    "marks": 200.26,
    "outOf": 300,
    "rank": 4
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 228.58,
    "outOf": 300,
    "rank": 5
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 1292.0,
    "noun": "schools",
    "target": 775.0,
    "actual": 80.0,
    "ach": "10.32%",
    "best": "19.81%",
    "marks": 52.1
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 194085.0,
    "noun": "students",
    "target": 77634.0,
    "actual": 10359.0,
    "ach": "13.34%",
    "best": "13.34%",
    "marks": 100.0
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 388170.0,
    "noun": "parents",
    "target": 155268.0,
    "actual": 139.0,
    "ach": "0.090%",
    "best": "0.090%",
    "marks": 100.0
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 6763.0,
    "noun": "teachers",
    "target": 3382.0,
    "actual": 197.0,
    "ach": "5.82%",
    "best": "7.06%",
    "marks": 82.49
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 1292.0,
    "noun": "schools",
    "target": 646.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "0.244%",
    "marks": 0.0
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 1292.0,
    "noun": "schools",
    "target": 775.0,
    "actual": 15.0,
    "ach": "1.94%",
    "best": "7.87%",
    "marks": 24.58
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 81,
    "qualified": 46,
    "pct": "56.79%",
    "marks": 85.19
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 81,
    "qualified": 38,
    "pct": "46.91%",
    "marks": 23.46
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 81,
    "qualified": 73,
    "pct": "90.12%",
    "marks": 63.09
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 81,
    "qualified": 77,
    "pct": "95.06%",
    "marks": 28.52
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 6490.0,
    "actual": 7456.0,
    "ach": "114.88%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 3065.0,
    "actual": 1574.0,
    "ach": "51.35%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 2130.0,
    "actual": 271.0,
    "ach": "12.72%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "59.65%",
    "marks": 29.83
   },
   {
    "item": "KLiC",
    "target": 780.0,
    "actual": 356.0,
    "ach": "45.64%",
    "marks": 22.82
   },
   {
    "item": "MOM",
    "target": 1205.0,
    "actual": 1513.0,
    "ach": "125.56%",
    "marks": 50.0
   },
   {
    "item": "AI Masterclass",
    "target": 6490.0,
    "actual": 10145.0,
    "ach": "156.32%",
    "marks": 50.0
   },
   {
    "item": "ODOT 1",
    "target": 81.0,
    "actual": 61.0,
    "ach": "75.31%",
    "marks": 37.66
   },
   {
    "item": "ODOT 2",
    "target": 81.0,
    "actual": 62.0,
    "ach": "76.54%",
    "marks": 38.27
   }
  ]
 },
 "Gondiya": {
  "rank": 6,
  "total": 546.27,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 55.66,
    "outOf": 600,
    "rank": 6
   },
   {
    "name": "Race to Recognition",
    "marks": 228.0,
    "outOf": 300,
    "rank": 2
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 262.61,
    "outOf": 300,
    "rank": 2
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 1638.0,
    "noun": "schools",
    "target": 983.0,
    "actual": 45.0,
    "ach": "4.58%",
    "best": "19.81%",
    "marks": 23.1
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 227149.0,
    "noun": "students",
    "target": 90860.0,
    "actual": 2251.0,
    "ach": "2.48%",
    "best": "13.34%",
    "marks": 18.57
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 454298.0,
    "noun": "parents",
    "target": 181719.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "0.090%",
    "marks": 0.0
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 8391.0,
    "noun": "teachers",
    "target": 4196.0,
    "actual": 7.0,
    "ach": "0.167%",
    "best": "7.06%",
    "marks": 2.36
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 1638.0,
    "noun": "schools",
    "target": 819.0,
    "actual": 0.0,
    "ach": "0.00%",
    "best": "0.244%",
    "marks": 0.0
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 1638.0,
    "noun": "schools",
    "target": 983.0,
    "actual": 9.0,
    "ach": "0.916%",
    "best": "7.87%",
    "marks": 11.63
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 60,
    "qualified": 39,
    "pct": "65.00%",
    "marks": 97.5
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 60,
    "qualified": 44,
    "pct": "73.33%",
    "marks": 36.67
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 60,
    "qualified": 56,
    "pct": "93.33%",
    "marks": 65.33
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 60,
    "qualified": 57,
    "pct": "95.00%",
    "marks": 28.5
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 6250.0,
    "actual": 6922.0,
    "ach": "110.75%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 2100.0,
    "actual": 1214.0,
    "ach": "57.81%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 2200.0,
    "actual": 303.0,
    "ach": "13.77%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "60.78%",
    "marks": 30.39
   },
   {
    "item": "KLiC",
    "target": 390.0,
    "actual": 303.25,
    "ach": "77.76%",
    "marks": 38.88
   },
   {
    "item": "MOM",
    "target": 1195.0,
    "actual": 1380.0,
    "ach": "115.48%",
    "marks": 50.0
   },
   {
    "item": "AI Masterclass",
    "target": 6250.0,
    "actual": 11543.0,
    "ach": "184.69%",
    "marks": 50.0
   },
   {
    "item": "ODOT 1",
    "target": 60.0,
    "actual": 57.0,
    "ach": "95.00%",
    "marks": 47.5
   },
   {
    "item": "ODOT 2",
    "target": 60.0,
    "actual": 55.0,
    "ach": "91.67%",
    "marks": 45.84
   }
  ]
 },
 "Gadchiroli": {
  "rank": 1,
  "total": 1088.08,
  "summary": [
   {
    "name": "District Excellence Championship",
    "marks": 539.79,
    "outOf": 600,
    "rank": 1
   },
   {
    "name": "Race to Recognition",
    "marks": 262.0,
    "outOf": 300,
    "rank": 1
   },
   {
    "name": "MKCL Yearly Targets",
    "marks": 286.29,
    "outOf": 300,
    "rank": 1
   }
  ],
  "excellence": [
   {
    "item": "School Seminars",
    "pct": 60,
    "base": 1969.0,
    "noun": "schools",
    "target": 1181.0,
    "actual": 234.0,
    "ach": "19.81%",
    "best": "19.81%",
    "marks": 100.0
   },
   {
    "item": "Students Reached",
    "pct": 40,
    "base": 190952.0,
    "noun": "students",
    "target": 76381.0,
    "actual": 6727.0,
    "ach": "8.81%",
    "best": "13.34%",
    "marks": 66.0
   },
   {
    "item": "Parents Reached",
    "pct": 40,
    "base": 381904.0,
    "noun": "parents",
    "target": 152762.0,
    "actual": 124.0,
    "ach": "0.081%",
    "best": "0.090%",
    "marks": 90.67
   },
   {
    "item": "Teachers Reached",
    "pct": 50,
    "base": 7873.0,
    "noun": "teachers",
    "target": 3937.0,
    "actual": 278.0,
    "ach": "7.06%",
    "best": "7.06%",
    "marks": 100.0
   },
   {
    "item": "Career Guidance",
    "pct": 50,
    "base": 1969.0,
    "noun": "schools",
    "target": 985.0,
    "actual": 2.0,
    "ach": "0.203%",
    "best": "0.244%",
    "marks": 83.11
   },
   {
    "item": "Other Events",
    "pct": 60,
    "base": 1969.0,
    "noun": "schools",
    "target": 1181.0,
    "actual": 93.0,
    "ach": "7.87%",
    "best": "7.87%",
    "marks": 100.0
   }
  ],
  "race": [
   {
    "index": "Index 1",
    "indexMarks": 150,
    "totalAlcs": 50,
    "qualified": 42,
    "pct": "84.00%",
    "marks": 126.0
   },
   {
    "index": "Index 2",
    "indexMarks": 50,
    "totalAlcs": 50,
    "qualified": 43,
    "pct": "86.00%",
    "marks": 43.0
   },
   {
    "index": "Index 3",
    "indexMarks": 70,
    "totalAlcs": 50,
    "qualified": 45,
    "pct": "90.00%",
    "marks": 63.0
   },
   {
    "index": "Index 4",
    "indexMarks": 30,
    "totalAlcs": 50,
    "qualified": 50,
    "pct": "100.00%",
    "marks": 30.0
   }
  ],
  "mkcl": [
   {
    "item": "MS-CIT Summer",
    "target": 4720.0,
    "actual": 5608.0,
    "ach": "118.81%",
    "marks": null
   },
   {
    "item": "MS-CIT Monsoon",
    "target": 1595.0,
    "actual": 1452.0,
    "ach": "91.03%",
    "marks": null
   },
   {
    "item": "MS-CIT Winter",
    "target": 1456.0,
    "actual": 464.0,
    "ach": "31.87%",
    "marks": null
   },
   {
    "item": "MS-CIT (average of three seasons)",
    "target": null,
    "actual": null,
    "ach": "80.57%",
    "marks": 40.29
   },
   {
    "item": "KLiC",
    "target": 250.0,
    "actual": 557.75,
    "ach": "223.10%",
    "marks": 50.0
   },
   {
    "item": "MOM",
    "target": 1020.0,
    "actual": 2858.0,
    "ach": "280.20%",
    "marks": 50.0
   },
   {
    "item": "AI Masterclass",
    "target": 4720.0,
    "actual": 16079.0,
    "ach": "340.66%",
    "marks": 50.0
   },
   {
    "item": "ODOT 1",
    "target": 50.0,
    "actual": 48.0,
    "ach": "96.00%",
    "marks": 48.0
   },
   {
    "item": "ODOT 2",
    "target": 50.0,
    "actual": 48.0,
    "ach": "96.00%",
    "marks": 48.0
   }
  ]
 }
};
