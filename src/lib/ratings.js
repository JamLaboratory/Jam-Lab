export const ratingScale = [
  {
    "min": 10,
    "label": "Masterpiece",
    "color": "#B69A55"
  },
  {
    "min": 9.5,
    "label": "Legendary Status",
    "color": "#214B3B"
  },
  {
    "min": 9,
    "label": "Phenomenal Stuff",
    "color": "#285B43"
  },
  {
    "min": 8.5,
    "label": "An Elite Effort",
    "color": "#34704D"
  },
  {
    "min": 8,
    "label": "In Heavy Rotation",
    "color": "#48845B"
  },
  {
    "min": 7.5,
    "label": "A Quality Record",
    "color": "#64966A"
  },
  {
    "min": 7,
    "label": "Well Worth a Spin",
    "color": "#80A379"
  },
  {
    "min": 6.5,
    "label": "Decent Effort",
    "color": "#96AD82"
  },
  {
    "min": 6,
    "label": "Shows Potential",
    "color": "#A7B58B"
  },
  {
    "min": 5.5,
    "label": "Above Average",
    "color": "#B6B58C"
  },
  {
    "min": 5,
    "label": "Middle of the Pack",
    "color": "#B8AA87"
  },
  {
    "min": 4.5,
    "label": "Middle of the Pack",
    "color": "#B8AA87"
  },
  {
    "min": 4,
    "label": "Below Average",
    "color": "#BC9673"
  },
  {
    "min": 3.5,
    "label": "Needs Improvement",
    "color": "#B98665"
  },
  {
    "min": 3,
    "label": "Hard to Get Through",
    "color": "#B47760"
  },
  {
    "min": 2.5,
    "label": "Bad, Could Be Worse",
    "color": "#A96655"
  },
  {
    "min": 2,
    "label": "Really Poor Effort",
    "color": "#9D574C"
  },
  {
    "min": 1.5,
    "label": "An Exercise in Patience",
    "color": "#90453F"
  },
  {
    "min": 1,
    "label": "Painful Listen",
    "color": "#803832"
  },
  {
    "min": 0.5,
    "label": "An Unfettered Trainwreck",
    "color": "#702B2B"
  },
  {
    "min": 0,
    "label": "Never Make Music Again",
    "color": "#541E20"
  }
];
export function ratingFor(score) {
 if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 10) return null;
 const rounded = Number(score.toFixed(1));
 return ratingScale.find(t => rounded >= t.min);
}
