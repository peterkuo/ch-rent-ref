'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-rent-ref",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland (CH — Bundesamt für Wohnungswesen / BWO)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-03-01",
    "authority": "Bundesamt für Wohnungswesen (BWO / Admin.ch) — OR Art. 269a / VMWG Art. 13 & Art. 16",
    "officialUrl": "https://www.bwo.admin.ch/bwo/de/home/mietrecht/referenzzinssatz.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Zurich",
    "sources": [
      "Bundesamt für Wohnungswesen (BWO / Admin.ch) — Hypothekarischer Referenzzinssatz bei Mietverhältnissen (2026: 1.25%; -2.91% reduction / +3.00% increase per 0.25pp step below 5%).",
      "Swiss Confederation (ch.ch) — Rent Changes: Reference Interest Rate (-2.91% / +3.00% per 0.25pp) & 40% CPI (LIK) Inflation Offset (VMWG Art. 13 & Art. 16)."
    ],
    "exclusions": [
      "Does not automatically include cantonal flat-rate general cost increases (Allgemeine Kostensteigerung, VMWG Art. 12) or value-enhancing renovations (wertvermehrende Investitionen), which vary by canton and require landlord substantiation.",
      "Applies to reference interest rates in the statutory 0.25%–5.00% band (VMWG Art. 13 step size 3.00% upward / -3/(100+3s) downward); stepped rates above 5.00% (2.5% / 2.0%) are outside the 2026 band."
    ],
    "assumptions": [
      "All CHF amounts and percentage basis points use exact BigInt integer arithmetic (CHF 1.00 = 100 Rappen; 1.00% = 100 bps) with HALF_UP rounding to 2 decimal places per LAW-SPEC.md.",
      "Reference interest rate step count is rounded HALF_UP to nearest 0.25 percentage point step; reference rate and 40% LIK inflation effects are combined additively per Swiss tenancy law practice."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-bwo-rent-ref-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "currentNetRentChf",
      "type": "money",
      "min": "1",
      "max": "5000000",
      "default": "2000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "contractRefRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "25",
      "max": "500",
      "default": "1.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "currentBwoRefRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "25",
      "max": "500",
      "default": "1.25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "likInflationChangePct",
      "type": "decimal",
      "scale": 2,
      "signed": true,
      "min": "-1000",
      "max": "2000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ch2026": {
      "zero": "0",
      "three": "3",
      "twelve": "12",
      "twentyFive": "25",
      "forty": "40",
      "hundred": "100",
      "threeHundred": "300",
      "tenThousand": "10000",
      "negThirtyThousand": "-30000"
    }
  },
  "nodes": [
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.currentNetRentChf"
      ],
      "hardMin": "1",
      "hardMax": "5000000",
      "errorField": "currentNetRentChf"
    },
    {
      "id": "guardContractRate",
      "op": "round.clamp",
      "args": [
        "$in.contractRefRatePct"
      ],
      "hardMin": "25",
      "hardMax": "500",
      "errorField": "contractRefRatePct"
    },
    {
      "id": "guardBwoRate",
      "op": "round.clamp",
      "args": [
        "$in.currentBwoRefRatePct"
      ],
      "hardMin": "25",
      "hardMax": "500",
      "errorField": "currentBwoRefRatePct"
    },
    {
      "id": "guardLik",
      "op": "round.clamp",
      "args": [
        "$in.likInflationChangePct"
      ],
      "hardMin": "-1000",
      "hardMax": "2000",
      "errorField": "likInflationChangePct"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "rateDiffBps",
      "op": "math.sub",
      "args": [
        "$in.currentBwoRefRatePct",
        "$in.contractRefRatePct"
      ],
      "requires": [
        "$n.guardContractRate",
        "$n.guardBwoRate"
      ]
    },
    {
      "id": "steps",
      "op": "math.divRound",
      "args": [
        "$n.rateDiffBps",
        "$p.twentyFive"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isNegSteps",
      "op": "logic.lt",
      "args": [
        "$n.steps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isPosSteps",
      "op": "logic.gt",
      "args": [
        "$n.steps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "negSteps",
      "op": "math.sub",
      "args": [
        "$n.zeroVal",
        "$n.steps"
      ]
    },
    {
      "id": "absSteps",
      "op": "logic.if",
      "args": [
        "$n.isNegSteps",
        "$n.negSteps",
        "$n.steps"
      ]
    },
    {
      "id": "refPctIncBps",
      "op": "math.mul",
      "args": [
        "$n.steps",
        "$p.threeHundred"
      ]
    },
    {
      "id": "threeTimesAbsSteps",
      "op": "math.mul",
      "args": [
        "$p.three",
        "$n.absSteps"
      ]
    },
    {
      "id": "decDenom",
      "op": "math.add",
      "args": [
        "$p.hundred",
        "$n.threeTimesAbsSteps"
      ]
    },
    {
      "id": "decNumer",
      "op": "math.mul",
      "args": [
        "$p.negThirtyThousand",
        "$n.absSteps"
      ]
    },
    {
      "id": "refPctDecBps",
      "op": "math.divRound",
      "args": [
        "$n.decNumer",
        "$n.decDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refPctNonPosBps",
      "op": "logic.if",
      "args": [
        "$n.isNegSteps",
        "$n.refPctDecBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "refPctBps",
      "op": "logic.if",
      "args": [
        "$n.isPosSteps",
        "$n.refPctIncBps",
        "$n.refPctNonPosBps"
      ]
    },
    {
      "id": "likPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$in.likInflationChangePct",
        "$p.forty",
        "$p.hundred"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardLik"
      ]
    },
    {
      "id": "netChangePctBps",
      "op": "math.add",
      "args": [
        "$n.refPctBps",
        "$n.likPctBps"
      ]
    },
    {
      "id": "factorBps",
      "op": "math.add",
      "args": [
        "$p.tenThousand",
        "$n.netChangePctBps"
      ]
    },
    {
      "id": "newNetRentChf",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentNetRentChf",
        "$n.factorBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "monthlyChangeChf",
      "op": "math.sub",
      "args": [
        "$n.newNetRentChf",
        "$in.currentNetRentChf"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "annualChangeChf",
      "op": "math.mul",
      "args": [
        "$n.monthlyChangeChf",
        "$p.twelve"
      ]
    },
    {
      "id": "refChangeChf",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentNetRentChf",
        "$n.refPctBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "likChangeChf",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentNetRentChf",
        "$n.likPctBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "isReduction",
      "op": "logic.lt",
      "args": [
        "$n.monthlyChangeChf",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isIncrease",
      "op": "logic.gt",
      "args": [
        "$n.monthlyChangeChf",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "steps",
      "ref": "$n.steps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "refPctBps",
      "ref": "$n.refPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "likPctBps",
      "ref": "$n.likPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "netChangePctBps",
      "ref": "$n.netChangePctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "refChangeChf",
      "ref": "$n.refChangeChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "likChangeChf",
      "ref": "$n.likChangeChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyChangeChf",
      "ref": "$n.monthlyChangeChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualChangeChf",
      "ref": "$n.annualChangeChf",
      "type": "money",
      "primary": false
    },
    {
      "id": "newNetRentChf",
      "ref": "$n.newNetRentChf",
      "type": "money",
      "primary": true
    },
    {
      "id": "isReduction",
      "ref": "$n.isReduction",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isIncrease",
      "ref": "$n.isIncrease",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
