import { FilterRule, Match } from '../types';

export type RedCardStatus = 'none' | 'defending' | 'attacking';

export const XG_MIN_BOOKIE_ODDS = 1.65;
export const XG_MIN_VALUE_EDGE_PCT = 10;
export const XG_MIN_DEFICIT = 0.9;
export const XG_MIN_PER_SHOT = 0.105;
export const XG_MIN_SOT_RATIO_PCT = 34;
export const XG_MIN_LIVE_IPT = 2.55;
export const XG_MAX_PREMATCH_OVER25_ODDS = 1.98;
export const XG_MIN_DEFENSE_FATIGUE = 52;

export interface XgCalculatorInput {
  matchLabel?: string;
  minute: number;
  homeGoals: number;
  awayGoals: number;
  homeXg: number;
  awayXg: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeTotalShots?: number;
  awayTotalShots?: number;
  dangerousAttacks15m: number;
  corners15m?: number;
  totalCorners?: number;
  liveIpt?: number;
  momentum15m?: number;
  prematchOver25Odds?: number;
  prematchHomeOdds?: number;
  prematchAwayOdds?: number;
  defendingYellowCards?: number;
  redCardStatus: RedCardStatus;
  bookieOdds: number;
}

export interface XgRuleCheckItem {
  id: string;
  title: string;
  detail: string;
  actualValue: string;
  thresholdText: string;
  passed: boolean;
}

export type XgCalculatorVerdict = 'SIGNAL_VALUE' | 'WATCHLIST' | 'SKIP';

export interface XgCalculatorResult {
  totalGoals: number;
  totalXg: number;
  totalDeficit: number;
  homeDeficit: number;
  awayDeficit: number;
  maxTeamDeficit: number;
  scoreDiff: number;
  totalShotsOnTarget: number;
  totalShots: number;
  xgPerShot: number;
  sotRatioPct: number;
  corners15m: number;
  totalCorners: number;
  liveIpt: number;
  prematchOver25Odds: number;
  defenseFatigueIndex: number;
  qualityScore: number;
  trapReasons: string[];
  remainingMinutes: number;
  pressureMultiplier: number;
  lambdaRem: number;
  goalProbabilityPct: number;
  fairOdds: number;
  bookieImpliedPct: number;
  valueEdgePct: number;
  verdict: XgCalculatorVerdict;
  verdictTitle: string;
  verdictReason: string;
  recommendedMarket: string;
  recommendedStakeText: string;
  passedRulesCount: number;
  rules: XgRuleCheckItem[];
  shareablePostText: string;
}

export interface XgCalculatorPreset {
  id: string;
  label: string;
  badge: string;
  input: XgCalculatorInput;
}

export const XG_CALCULATOR_PRESETS: XgCalculatorPreset[] = [
  {
    id: 'classic-trap',
    label: "Кейс #1: 71' · 0:1 Чистый штурм",
    badge: 'Value +24%',
    input: {
      matchLabel: 'Бавария — Лейпциг',
      minute: 71,
      homeGoals: 0,
      awayGoals: 1,
      homeXg: 1.85,
      awayXg: 0.55,
      homeShotsOnTarget: 6,
      awayShotsOnTarget: 2,
      homeTotalShots: 12,
      awayTotalShots: 5,
      dangerousAttacks15m: 18,
      corners15m: 3,
      totalCorners: 9,
      liveIpt: 2.92,
      momentum15m: 74,
      prematchOver25Odds: 1.68,
      prematchHomeOdds: 1.48,
      prematchAwayOdds: 6.2,
      defendingYellowCards: 2,
      redCardStatus: 'none',
      bookieOdds: 2.05,
    },
  },
  {
    id: 'goalless-storm',
    label: "Кейс #2: 71' · 0:0 Вход от 1.65",
    badge: 'Кэф 1.72',
    input: {
      matchLabel: 'Арсенал — Брайтон',
      minute: 71,
      homeGoals: 0,
      awayGoals: 0,
      homeXg: 1.88,
      awayXg: 0.72,
      homeShotsOnTarget: 6,
      awayShotsOnTarget: 3,
      homeTotalShots: 11,
      awayTotalShots: 6,
      dangerousAttacks15m: 18,
      corners15m: 3,
      totalCorners: 9,
      liveIpt: 2.90,
      momentum15m: 72,
      prematchOver25Odds: 1.72,
      prematchHomeOdds: 1.52,
      prematchAwayOdds: 6.0,
      defendingYellowCards: 2,
      redCardStatus: 'none',
      bookieOdds: 1.72,
    },
  },
  {
    id: 'sterile-xg-trap',
    label: "Кейс #3: 72' · 0:0 Дальний спам (ловушка)",
    badge: 'Ловушка xG/уд',
    input: {
      matchLabel: 'Эвертон — Вулверхэмптон',
      minute: 72,
      homeGoals: 0,
      awayGoals: 0,
      homeXg: 0.92,
      awayXg: 0.34,
      homeShotsOnTarget: 4,
      awayShotsOnTarget: 2,
      homeTotalShots: 18,
      awayTotalShots: 7,
      dangerousAttacks15m: 15,
      corners15m: 1,
      totalCorners: 4,
      liveIpt: 2.38,
      momentum15m: 44,
      prematchOver25Odds: 2.15,
      prematchHomeOdds: 2.35,
      prematchAwayOdds: 3.1,
      defendingYellowCards: 1,
      redCardStatus: 'none',
      bookieOdds: 1.85,
    },
  },
  {
    id: 'anti-case-skip',
    label: "Кейс #4: 74' · 2:1 Закрытый сценарий",
    badge: 'Пропуск',
    input: {
      matchLabel: 'Ливерпуль — Эвертон',
      minute: 74,
      homeGoals: 2,
      awayGoals: 1,
      homeXg: 2.45,
      awayXg: 1.60,
      homeShotsOnTarget: 6,
      awayShotsOnTarget: 3,
      homeTotalShots: 14,
      awayTotalShots: 8,
      dangerousAttacks15m: 10,
      corners15m: 1,
      totalCorners: 5,
      liveIpt: 2.48,
      momentum15m: 42,
      prematchOver25Odds: 1.88,
      prematchHomeOdds: 1.45,
      prematchAwayOdds: 6.5,
      defendingYellowCards: 1,
      redCardStatus: 'none',
      bookieOdds: 1.82,
    },
  },
];

export interface StrictScoreScenarioCheck {
  passed: boolean;
  label: string;
}

/**
 * Validates strict scoreline motivation for late xG-regression entries.
 * Allows 0:0, 0:1, 1:1, or 1:0 when the pre-match away favorite is trailing (or clearly underperforming xG).
 */
export function evaluateStrictXgScoreScenario(params: {
  homeGoals: number;
  awayGoals: number;
  prematchHomeOdds?: number;
  prematchAwayOdds?: number;
  homeDeficit?: number;
  awayDeficit?: number;
}): StrictScoreScenarioCheck {
  const {
    homeGoals,
    awayGoals,
    prematchHomeOdds,
    prematchAwayOdds,
    homeDeficit = 0,
    awayDeficit = 0,
  } = params;

  if (homeGoals === 0 && awayGoals === 0) {
    return { passed: true, label: '0:0 (высокая мотивация)' };
  }
  if (homeGoals === 0 && awayGoals === 1) {
    return { passed: true, label: '0:1 (давление догоняющих хозяев)' };
  }
  if (homeGoals === 1 && awayGoals === 1) {
    return { passed: true, label: '1:1 (боевая ничья)' };
  }
  if (homeGoals === 1 && awayGoals === 0) {
    const awayIsClearFavorite =
      prematchAwayOdds !== undefined &&
      prematchHomeOdds !== undefined &&
      prematchAwayOdds < prematchHomeOdds &&
      prematchAwayOdds <= 2.35;
    const awayClearXgDebt = awayDeficit >= XG_MIN_DEFICIT && homeDeficit < 0.45;
    if (awayIsClearFavorite || awayClearXgDebt) {
      return { passed: true, label: '1:0 (гости-фаворит отыгрываются)' };
    }
    return { passed: false, label: '1:0 (лидер без фаворита в роли догоняющего)' };
  }

  return {
    passed: false,
    label: `${homeGoals}:${awayGoals} (сценарий вне 0:0 / 0:1 / 1:1)`,
  };
}

export interface ShotQualityMetrics {
  totalShots: number;
  xgPerShot: number;
  sotRatioPct: number;
}

export function calculateShotQualityMetrics(
  totalXg: number,
  totalShotsOnTarget: number,
  explicitTotalShots?: number
): ShotQualityMetrics {
  const safeSot = Math.max(0, totalShotsOnTarget);
  const totalShots =
    explicitTotalShots !== undefined && explicitTotalShots > 0
      ? Math.max(safeSot, Math.round(explicitTotalShots))
      : Math.max(safeSot, Math.round(safeSot * 2.25));
  const xgPerShot = totalShots > 0 ? Number((totalXg / totalShots).toFixed(3)) : 0;
  const sotRatioPct = totalShots > 0 ? Number(((safeSot / totalShots) * 100).toFixed(1)) : 0;
  return { totalShots, xgPerShot, sotRatioPct };
}

export function calculateDefenseFatigueIndex(params: {
  minute: number;
  dangerousAttacks15m: number;
  corners15m: number;
  totalCorners: number;
  defendingYellowCards: number;
}): number {
  const minutePts =
    params.minute >= 70
      ? 22
      : params.minute >= 60
      ? 15
      : Math.round((Math.max(1, params.minute) / 60) * 12);
  const daPts = Math.min(32, Math.round(Math.max(0, params.dangerousAttacks15m) * 1.9));
  const cornerPts = Math.min(
    24,
    Math.round(Math.max(0, params.totalCorners) * 2.0 + Math.max(0, params.corners15m) * 3.0)
  );
  const cardPts = Math.min(22, Math.round(Math.max(0, params.defendingYellowCards) * 8));
  return Math.min(100, Math.max(0, minutePts + daPts + cornerPts + cardPts));
}

export function estimatePrematchOver25Odds(match: {
  minute: number;
  score: [number, number];
  odds?: Match['odds'];
  initialOdds?: Match['initialOdds'];
  history?: Match['history'];
}): number {
  const initOver25 = match.initialOdds?.over25;
  if (typeof initOver25 === 'number' && initOver25 >= 1.15 && initOver25 <= 10) {
    return Number(initOver25.toFixed(2));
  }

  const liveOver25 = match.odds?.over25;
  if (match.minute <= 20 && typeof liveOver25 === 'number' && liveOver25 >= 1.15) {
    return Number(liveOver25.toFixed(2));
  }

  if (typeof liveOver25 === 'number' && liveOver25 >= 1.15 && liveOver25 <= XG_MAX_PREMATCH_OVER25_ODDS) {
    return Number(liveOver25.toFixed(2));
  }

  const predictedIpt = match.history?.predictedIpt;
  if (typeof predictedIpt === 'number' && predictedIpt > 0) {
    if (predictedIpt >= 2.85) return 1.72;
    if (predictedIpt >= 2.65) return 1.84;
    if (predictedIpt >= 2.55) return 1.94;
    return 2.22;
  }

  const totalGoals = (match.score?.[0] ?? 0) + (match.score?.[1] ?? 0);
  if (typeof liveOver25 === 'number' && liveOver25 >= 1.15) {
    if (totalGoals === 0 && match.minute >= 65 && liveOver25 >= 3.2) {
      return 2.25;
    }
    if (totalGoals <= 1 && match.minute >= 58 && liveOver25 <= 2.95) {
      return 1.86;
    }
    return Number(Math.min(3.1, Math.max(1.65, liveOver25 * 0.72)).toFixed(2));
  }

  return 1.85;
}

export function calculateXgDeficitFairOdds(input: XgCalculatorInput): XgCalculatorResult {
  const minute = Math.max(1, Math.min(90, Math.round(Number(input.minute) || 1)));
  const homeGoals = Math.max(0, Math.round(Number(input.homeGoals) || 0));
  const awayGoals = Math.max(0, Math.round(Number(input.awayGoals) || 0));
  const homeXg = Math.max(0, Number(input.homeXg) || 0);
  const awayXg = Math.max(0, Number(input.awayXg) || 0);
  const homeShotsOnTarget = Math.max(0, Math.round(Number(input.homeShotsOnTarget) || 0));
  const awayShotsOnTarget = Math.max(0, Math.round(Number(input.awayShotsOnTarget) || 0));
  const dangerousAttacks15m = Math.max(0, Math.round(Number(input.dangerousAttacks15m) || 0));
  const bookieOdds = Math.max(1.01, Number(input.bookieOdds) || 1.01);

  const totalGoals = homeGoals + awayGoals;
  const totalXg = Number((homeXg + awayXg).toFixed(2));
  const totalDeficit = Number((totalXg - totalGoals).toFixed(2));
  const homeDeficit = Number((homeXg - homeGoals).toFixed(2));
  const awayDeficit = Number((awayXg - awayGoals).toFixed(2));
  const maxTeamDeficit = Number(Math.max(homeDeficit, awayDeficit).toFixed(2));
  const scoreDiff = Math.abs(homeGoals - awayGoals);
  const totalShotsOnTarget = homeShotsOnTarget + awayShotsOnTarget;

  const hasExplicitShots =
    input.homeTotalShots !== undefined || input.awayTotalShots !== undefined;
  const explicitTotalShots = hasExplicitShots
    ? Math.max(0, Math.round(Number(input.homeTotalShots) || 0)) +
      Math.max(0, Math.round(Number(input.awayTotalShots) || 0))
    : undefined;
  const shotQuality = calculateShotQualityMetrics(totalXg, totalShotsOnTarget, explicitTotalShots);

  const totalCorners =
    input.totalCorners !== undefined
      ? Math.max(0, Math.round(Number(input.totalCorners) || 0))
      : input.corners15m !== undefined
      ? Math.max(Math.round(Number(input.corners15m) || 0), Math.round((Number(input.corners15m) || 0) * (minute / 15)))
      : dangerousAttacks15m >= 14
      ? 7
      : 4;

  const corners15m =
    input.corners15m !== undefined
      ? Math.max(0, Math.round(Number(input.corners15m) || 0))
      : Math.max(0, Math.round((totalCorners / Math.max(1, minute)) * 15));

  const prematchOver25Odds =
    input.prematchOver25Odds !== undefined && input.prematchOver25Odds >= 1.1
      ? Number(Number(input.prematchOver25Odds).toFixed(2))
      : 1.82;

  const baseLivePaceIpt =
    (prematchOver25Odds <= 1.68
      ? 3.0
      : prematchOver25Odds <= 1.85
      ? 2.8
      : prematchOver25Odds <= XG_MAX_PREMATCH_OVER25_ODDS
      ? 2.62
      : 2.32) *
      0.62 +
    ((totalXg / minute) * 90) * 0.38 +
    ((input.momentum15m ?? (dangerousAttacks15m >= 14 ? 66 : 45)) >= 62 ? 0.08 : 0);

  const liveIpt = Number(
    (input.liveIpt !== undefined && input.liveIpt > 0
      ? Number(input.liveIpt)
      : baseLivePaceIpt
    ).toFixed(2)
  );

  const defendingYellowCards =
    input.defendingYellowCards !== undefined
      ? Math.max(0, Math.round(Number(input.defendingYellowCards) || 0))
      : 1;

  const defenseFatigueIndex = calculateDefenseFatigueIndex({
    minute,
    dangerousAttacks15m,
    corners15m,
    totalCorners,
    defendingYellowCards,
  });

  // Remaining effective match duration including standard added time (~94')
  const remainingMinutes = Math.max(4, 94 - minute);

  // Calibrated anti-trap pressure adjustment
  let pressureMultiplier = 1.0;
  if (totalDeficit >= XG_MIN_DEFICIT || maxTeamDeficit >= XG_MIN_DEFICIT) {
    pressureMultiplier *= 1.12;
  } else if (dangerousAttacks15m >= 14) {
    pressureMultiplier *= 1.04;
  }

  if (shotQuality.xgPerShot >= 0.135 && shotQuality.sotRatioPct >= 40) {
    pressureMultiplier *= 1.09;
  } else if (shotQuality.xgPerShot < 0.095 || shotQuality.sotRatioPct < 30) {
    pressureMultiplier *= 0.80;
  }

  if (liveIpt >= 2.75 && dangerousAttacks15m >= 15 && (corners15m >= 2 || totalCorners >= 7)) {
    pressureMultiplier *= 1.07;
  } else if (liveIpt < 2.45 || dangerousAttacks15m < 11) {
    pressureMultiplier *= 0.86;
  }

  if (prematchOver25Odds <= 1.88 && defenseFatigueIndex >= 62) {
    pressureMultiplier *= 1.06;
  } else if (prematchOver25Odds > 2.1) {
    pressureMultiplier *= 0.88;
  }

  if (input.redCardStatus === 'defending') {
    pressureMultiplier *= 1.12;
  } else if (input.redCardStatus === 'attacking') {
    pressureMultiplier *= 0.78;
  }

  pressureMultiplier = Number(Math.min(1.42, Math.max(0.62, pressureMultiplier)).toFixed(2));

  // Residual Poisson lambda
  const baseXgPerMin = totalXg / minute;
  const rawLambda = baseXgPerMin * remainingMinutes * pressureMultiplier;
  const lambdaRem = Number(Math.max(0.05, rawLambda).toFixed(2));

  // Probability of >= 1 goal before final whistle: 1 - exp(-lambda)
  const rawProb = 1 - Math.exp(-lambdaRem);
  const clampedProb = Math.min(0.98, Math.max(0.05, rawProb));
  const goalProbabilityPct = Number((clampedProb * 100).toFixed(1));

  // Fair decimal odds vs bookmaker implied probability
  const fairOdds = Number((1 / clampedProb).toFixed(2));
  const bookieImpliedPct = Number(((1 / bookieOdds) * 100).toFixed(1));
  const valueEdgePct = Number((((bookieOdds / fairOdds) - 1) * 100).toFixed(1));

  // 7 Anti-Trap Strategy Rules Validation
  const rule1Passed = minute >= 70 && minute <= 76;

  const scenarioCheck = evaluateStrictXgScoreScenario({
    homeGoals,
    awayGoals,
    prematchHomeOdds: input.prematchHomeOdds,
    prematchAwayOdds: input.prematchAwayOdds,
    homeDeficit,
    awayDeficit,
  });
  const rule2Passed = scenarioCheck.passed;

  const rule3Passed = totalDeficit >= XG_MIN_DEFICIT || maxTeamDeficit >= XG_MIN_DEFICIT;

  const rule4Passed =
    shotQuality.xgPerShot >= XG_MIN_PER_SHOT && shotQuality.sotRatioPct >= XG_MIN_SOT_RATIO_PCT;

  const rule5Passed =
    totalShotsOnTarget >= 7 &&
    dangerousAttacks15m >= 14 &&
    liveIpt >= XG_MIN_LIVE_IPT &&
    (corners15m >= 2 || totalCorners >= 6) &&
    input.redCardStatus !== 'attacking';

  const rule6Passed =
    prematchOver25Odds <= XG_MAX_PREMATCH_OVER25_ODDS &&
    defenseFatigueIndex >= XG_MIN_DEFENSE_FATIGUE;

  const rule7Passed = valueEdgePct >= XG_MIN_VALUE_EDGE_PCT && bookieOdds >= XG_MIN_BOOKIE_ODDS;

  const minQualifyingOdds = Math.max(
    XG_MIN_BOOKIE_ODDS,
    Number((fairOdds * (1 + XG_MIN_VALUE_EDGE_PCT / 100)).toFixed(2))
  );

  const rules: XgRuleCheckItem[] = [
    {
      id: 'minute-window',
      title: '1. Временное окно концовки',
      detail: "До 70' кэф низкий; после 76' растёт дисперсия концовки.",
      actualValue: `${minute}'`,
      thresholdText: "70' – 76'",
      passed: rule1Passed,
    },
    {
      id: 'score-scenario',
      title: '2. Строгий сценарий счёта',
      detail: 'Допуск только 0:0, 0:1, 1:1 или 1:0 при отставании прематч-фаворита.',
      actualValue: scenarioCheck.label,
      thresholdText: '0:0 · 0:1 · 1:1 (или 1:0 фав.)',
      passed: rule2Passed,
    },
    {
      id: 'xg-deficit',
      title: '3. Накопленный xG-долг (недобор)',
      detail: 'Суммарный xG минус голы ≥ 0.90 ИЛИ командный долг ≥ 0.90.',
      actualValue: `Общий ${totalDeficit >= 0 ? '+' : ''}${totalDeficit} / Макс ${maxTeamDeficit >= 0 ? '+' : ''}${maxTeamDeficit}`,
      thresholdText: '≥ 0.90',
      passed: rule3Passed,
    },
    {
      id: 'shot-quality',
      title: '4. Качество ударов и xG на удар',
      detail: 'Отсекает дальний стерильный спам и удары с низкой точностью.',
      actualValue: `${shotQuality.xgPerShot.toFixed(3)} xG/уд · ${shotQuality.sotRatioPct}% створ (${shotQuality.totalShots} уд.)`,
      thresholdText: `≥ ${XG_MIN_PER_SHOT} xG/уд · ≥ ${XG_MIN_SOT_RATIO_PCT}% створ`,
      passed: rule4Passed,
    },
    {
      id: 'live-assault',
      title: '5. Индекс живого штурма (IPT + угловые)',
      detail: 'Подтверждение актуального давления в последние 15 минут без КК у атаки.',
      actualValue: `IPT ${liveIpt.toFixed(2)} · ${totalShotsOnTarget} створ · ${dangerousAttacks15m} ОА · ${corners15m} угл/15м`,
      thresholdText: `IPT ≥ ${XG_MIN_LIVE_IPT} · ≥7 створ · ≥14 ОА · ≥2 угл/15м`,
      passed: rule5Passed,
    },
    {
      id: 'fatigue-prematch',
      title: '6. Прематч ТБ 2.5 и усталость обороны',
      detail: 'Исключает вязкие низовые матчи; подтверждает просадку защиты (нагрузка/ЖК).',
      actualValue: `Прематч ТБ 2.5: ${prematchOver25Odds.toFixed(2)} · Усталость ${defenseFatigueIndex}/100`,
      thresholdText: `ТБ 2.5 ≤ ${XG_MAX_PREMATCH_OVER25_ODDS} · Усталость ≥ ${XG_MIN_DEFENSE_FATIGUE}`,
      passed: rule6Passed,
    },
    {
      id: 'value-edge',
      title: `7. Рыночный Value (кэф ≥ ${XG_MIN_BOOKIE_ODDS.toFixed(2)})`,
      detail: `Кэф на ТБ +0.5 / ИТБ от ${XG_MIN_BOOKIE_ODDS.toFixed(2)} и перевес ≥ +${XG_MIN_VALUE_EDGE_PCT}% над Fair Odds.`,
      actualValue: `${bookieOdds.toFixed(2)} (${valueEdgePct >= 0 ? '+' : ''}${valueEdgePct}%)`,
      thresholdText: `≥ ${minQualifyingOdds.toFixed(2)} (+${XG_MIN_VALUE_EDGE_PCT}%)`,
      passed: rule7Passed,
    },
  ];

  // Collect explicit anti-trap diagnostics
  const trapReasons: string[] = [];
  if (!rule2Passed) {
    trapReasons.push(`Закрытый сценарий счёта: ${scenarioCheck.label}`);
  }
  if (shotQuality.xgPerShot < XG_MIN_PER_SHOT) {
    trapReasons.push(
      `Дальний спам: ${shotQuality.xgPerShot.toFixed(3)} xG/удар < ${XG_MIN_PER_SHOT}`
    );
  }
  if (shotQuality.sotRatioPct < XG_MIN_SOT_RATIO_PCT) {
    trapReasons.push(
      `Низкая точность: ${shotQuality.sotRatioPct}% в створ < ${XG_MIN_SOT_RATIO_PCT}%`
    );
  }
  if (input.redCardStatus === 'attacking') {
    trapReasons.push('Красная карточка у атакующей команды');
  } else if (!rule5Passed) {
    if (liveIpt < XG_MIN_LIVE_IPT) {
      trapReasons.push(`Низкий индекс штурма IPT ${liveIpt.toFixed(2)} < ${XG_MIN_LIVE_IPT}`);
    } else if (dangerousAttacks15m < 14 || (corners15m < 2 && totalCorners < 6)) {
      trapReasons.push(
        `Спад давления за 15м (${dangerousAttacks15m} ОА, ${corners15m} угл/15м)`
      );
    } else if (totalShotsOnTarget < 7) {
      trapReasons.push(`Мало ударов в створ (${totalShotsOnTarget} < 7)`);
    }
  }
  if (prematchOver25Odds > XG_MAX_PREMATCH_OVER25_ODDS) {
    trapReasons.push(
      `Низовой прематч: ТБ 2.5 до матча ${prematchOver25Odds.toFixed(2)} > ${XG_MAX_PREMATCH_OVER25_ODDS}`
    );
  }
  if (defenseFatigueIndex < XG_MIN_DEFENSE_FATIGUE) {
    trapReasons.push(`Свежая оборона: усталость ${defenseFatigueIndex} < ${XG_MIN_DEFENSE_FATIGUE}`);
  }

  // Composite selection quality score (0..100)
  const deficitSubScore = Math.min(100, Math.max(0, (Math.max(totalDeficit, maxTeamDeficit) / 1.35) * 100));
  const shotQualitySubScore = Math.min(
    100,
    Math.max(
      0,
      (shotQuality.xgPerShot / 0.145) * 55 + (shotQuality.sotRatioPct / 45) * 45
    )
  );
  const assaultSubScore =
    input.redCardStatus === 'attacking'
      ? 10
      : Math.min(
          100,
          Math.max(
            0,
            (liveIpt / 2.9) * 40 +
              (dangerousAttacks15m / 18) * 35 +
              (Math.min(1, corners15m / 3) * 25)
          )
        );
  const contextSubScore = Math.min(
    100,
    Math.max(
      0,
      (rule2Passed ? 40 : 0) +
        (prematchOver25Odds <= XG_MAX_PREMATCH_OVER25_ODDS ? 30 : 10) +
        (defenseFatigueIndex / 100) * 30
    )
  );
  const qualityScore = Math.round(
    deficitSubScore * 0.25 +
      shotQualitySubScore * 0.25 +
      assaultSubScore * 0.25 +
      contextSubScore * 0.25
  );

  const passedRulesCount = rules.filter((r) => r.passed).length;
  const nextGoalLine = totalGoals + 0.5;
  const recommendedMarket =
    homeDeficit >= XG_MIN_DEFICIT && awayDeficit < 0.5
      ? `ТБ ${nextGoalLine} в матче или ИТБ1 (${homeGoals + 0.5})`
      : awayDeficit >= XG_MIN_DEFICIT && homeDeficit < 0.5
      ? `ТБ ${nextGoalLine} в матче или ИТБ2 (${awayGoals + 0.5})`
      : `ТБ ${nextGoalLine} в матче / ИТБ давящей команды`;

  let verdict: XgCalculatorVerdict = 'SKIP';
  let verdictTitle = 'Пропуск матча';
  let verdictReason =
    'Не выполнены анти-ловушечные фильтры стратегии или отсутствует перевес над линией.';
  let recommendedStakeText = 'Без ставки (0%)';

  const coreAntiTrapPassed =
    rule2Passed && rule3Passed && rule4Passed && rule5Passed && rule6Passed;

  if (rule1Passed && coreAntiTrapPassed && rule7Passed) {
    verdict = 'SIGNAL_VALUE';
    verdictTitle = `Чистый штурм подтверждён · Value +${valueEdgePct}%`;
    verdictReason = `Пройдены все 7 анти-ловушечных барьеров (качество ${qualityScore}/100). Вероятность гола (${goalProbabilityPct}%) выше линии БК (${bookieImpliedPct}%).`;
    recommendedStakeText =
      valueEdgePct >= 18 && qualityScore >= 82
        ? '2.0% от банка флэтом'
        : '1.5% от банка флэтом';
  } else if (coreAntiTrapPassed && !rule7Passed && minute <= 76) {
    verdict = 'WATCHLIST';
    verdictTitle = 'Кандидат готов · Ждать кэф ≥ ' + minQualifyingOdds.toFixed(2);
    verdictReason = `Все игровые анти-ловушки пройдены (качество ${qualityScore}/100), но кэф ${bookieOdds.toFixed(2)} пока ниже порога ${minQualifyingOdds.toFixed(2)}.`;
    recommendedStakeText = `Ожидать кэф ≥ ${minQualifyingOdds.toFixed(2)}`;
  } else if (trapReasons.length > 0) {
    verdictTitle = 'Ловушка отсеяна';
    verdictReason = trapReasons[0];
  } else if (!rule3Passed) {
    verdictReason = `Недостаточный xG-долг (${totalDeficit}): моменты уже реализованы.`;
  } else if (!rule1Passed) {
    verdictReason =
      minute < 70
        ? `Минута ${minute}' — рано, ждём окно входа 70'–76'.`
        : `Минута ${minute}' — позднее 76', высокая дисперсия остатка.`;
  }

  const labelStr = input.matchLabel?.trim() || 'Live-матч';
  const shareablePostText =
    `📊 Разбор «xG-Долг 70'–76' · Чистый штурм»: ${labelStr}\n` +
    `⏱ ${minute}' мин · Счёт ${homeGoals}:${awayGoals} · xG ${homeXg.toFixed(2)}:${awayXg.toFixed(2)} (долг +${totalDeficit})\n` +
    `🎯 Качество: ${shotQuality.xgPerShot.toFixed(3)} xG/уд · ${shotQuality.sotRatioPct}% створ · IPT ${liveIpt.toFixed(2)} · ОА/15м ${dangerousAttacks15m} · Усталость ${defenseFatigueIndex}/100\n` +
    `📐 Справедливый кэф: ${fairOdds.toFixed(2)} (${goalProbabilityPct}%) vs Линия БК: ${bookieOdds.toFixed(2)} (${valueEdgePct >= 0 ? '+' : ''}${valueEdgePct}% Value)\n` +
    `⚡ Вердикт (${qualityScore}/100): ${verdict === 'SIGNAL_VALUE' ? `ВХОД (${recommendedMarket}, ${recommendedStakeText})` : verdictTitle}`;

  return {
    totalGoals,
    totalXg,
    totalDeficit,
    homeDeficit,
    awayDeficit,
    maxTeamDeficit,
    scoreDiff,
    totalShotsOnTarget,
    totalShots: shotQuality.totalShots,
    xgPerShot: shotQuality.xgPerShot,
    sotRatioPct: shotQuality.sotRatioPct,
    corners15m,
    totalCorners,
    liveIpt,
    prematchOver25Odds,
    defenseFatigueIndex,
    qualityScore,
    trapReasons,
    remainingMinutes,
    pressureMultiplier,
    lambdaRem,
    goalProbabilityPct,
    fairOdds,
    bookieImpliedPct,
    valueEdgePct,
    verdict,
    verdictTitle,
    verdictReason,
    recommendedMarket,
    recommendedStakeText,
    passedRulesCount,
    rules,
    shareablePostText,
  };
}

export interface RankedXgLiveMatch {
  match: Match;
  input: XgCalculatorInput;
  result: XgCalculatorResult;
}

/**
 * Automatically extracts all xG FairOdds Calculator parameters from a live Match object
 * without requiring any manual user input.
 */
export function extractXgCalculatorInputFromMatch(match: Match): XgCalculatorInput {
  const minute = Math.max(1, Math.min(90, Math.round(Number(match.minute) || 1)));
  const homeGoals = Math.max(0, Math.round(Number(match.score?.[0] ?? 0)));
  const awayGoals = Math.max(0, Math.round(Number(match.score?.[1] ?? 0)));
  const totalGoals = homeGoals + awayGoals;

  const hSot = Math.max(0, Math.round(Number(match.stats?.shotsOnTarget?.[0] ?? 0)));
  const aSot = Math.max(0, Math.round(Number(match.stats?.shotsOnTarget?.[1] ?? 0)));
  const hSoff = Math.max(0, Math.round(Number(match.stats?.shotsOffTarget?.[0] ?? 0)));
  const aSoff = Math.max(0, Math.round(Number(match.stats?.shotsOffTarget?.[1] ?? 0)));

  const rawHomeXg = Number(match.stats?.xg?.[0] ?? 0);
  const rawAwayXg = Number(match.stats?.xg?.[1] ?? 0);
  const hasRealXg = rawHomeXg > 0 || rawAwayXg > 0;

  const homeXg = hasRealXg
    ? Number(rawHomeXg.toFixed(2))
    : Number(Math.max(homeGoals * 0.65, hSot * 0.17 + hSoff * 0.05).toFixed(2));
  const awayXg = hasRealXg
    ? Number(rawAwayXg.toFixed(2))
    : Number(Math.max(awayGoals * 0.65, aSot * 0.17 + aSoff * 0.05).toFixed(2));

  // Estimate dangerous attacks in last 15 minutes (prefer 2nd-half delta when available)
  const totalDa =
    Math.max(0, Number(match.stats?.dangerousAttacks?.[0] ?? 0)) +
    Math.max(0, Number(match.stats?.dangerousAttacks?.[1] ?? 0));
  let dangerousAttacks15m: number;
  if (minute > 48 && match.halfTimeStats?.dangerousAttacks) {
    const htDa =
      Math.max(0, Number(match.halfTimeStats.dangerousAttacks[0] ?? 0)) +
      Math.max(0, Number(match.halfTimeStats.dangerousAttacks[1] ?? 0));
    const secondHalfDa = Math.max(0, totalDa - htDa);
    const secondHalfMins = Math.max(3, minute - 45);
    dangerousAttacks15m = Math.round((secondHalfDa / secondHalfMins) * 15);
  } else {
    dangerousAttacks15m = Math.round((totalDa / Math.max(minute, 1)) * 15);
  }
  dangerousAttacks15m = Math.max(0, Math.min(60, dangerousAttacks15m));

  const totalCorners =
    Math.max(0, Math.round(Number(match.stats?.corners?.[0] ?? 0))) +
    Math.max(0, Math.round(Number(match.stats?.corners?.[1] ?? 0)));
  let corners15m: number;
  if (minute > 48 && match.halfTimeStats?.corners) {
    const htCorners =
      Math.max(0, Number(match.halfTimeStats.corners[0] ?? 0)) +
      Math.max(0, Number(match.halfTimeStats.corners[1] ?? 0));
    const secondHalfCorners = Math.max(0, totalCorners - htCorners);
    const secondHalfMins = Math.max(3, minute - 45);
    corners15m = Math.round((secondHalfCorners / secondHalfMins) * 15);
  } else {
    corners15m = Math.round((totalCorners / Math.max(minute, 1)) * 15);
  }
  corners15m = Math.max(0, Math.min(12, corners15m));

  const momentumArr = Array.isArray(match.momentum) ? match.momentum : [];
  const recentMom = momentumArr.slice(-15);
  const momentum15m =
    recentMom.length > 0
      ? Math.round(
          recentMom.reduce((acc, v) => acc + Math.abs(Number(v) || 0), 0) / recentMom.length
        )
      : Math.min(90, dangerousAttacks15m * 4);

  const prematchOver25Odds = estimatePrematchOver25Odds(match);
  const prematchHomeOdds = match.initialOdds?.home ?? match.odds?.home;
  const prematchAwayOdds = match.initialOdds?.away ?? match.odds?.away;

  const totalXg = homeXg + awayXg;
  const liveXgPace = (totalXg / minute) * 90;
  const prematchFactor =
    match.history?.predictedIpt ??
    (prematchOver25Odds <= 1.55
      ? 3.1
      : prematchOver25Odds <= 1.75
      ? 2.85
      : prematchOver25Odds <= 2.0
      ? 2.65
      : 2.25);
  const liveIpt = Number(
    (prematchFactor * 0.65 + liveXgPace * 0.35 + (momentum15m >= 60 ? 0.08 : 0)).toFixed(2)
  );

  // Detect defending yellow cards
  const hYc = Math.max(0, Math.round(Number(match.stats?.yellowCards?.[0] ?? 0)));
  const aYc = Math.max(0, Math.round(Number(match.stats?.yellowCards?.[1] ?? 0)));
  const defendingYellowCards =
    homeGoals < awayGoals || homeXg > awayXg + 0.3
      ? aYc
      : awayGoals < homeGoals || awayXg > homeXg + 0.3
      ? hYc
      : Math.max(hYc, aYc);

  // Detect red card impact relative to the dominant attacking team
  const hRc = Math.max(0, Number(match.stats?.redCards?.[0] ?? 0));
  const aRc = Math.max(0, Number(match.stats?.redCards?.[1] ?? 0));
  let redCardStatus: RedCardStatus = 'none';
  if (hRc > 0 && aRc === 0) {
    redCardStatus = homeXg >= awayXg ? 'attacking' : 'defending';
  } else if (aRc > 0 && hRc === 0) {
    redCardStatus = awayXg >= homeXg ? 'attacking' : 'defending';
  }

  // Pick exact bookmaker odds for next goal (Total Over currentGoals + 0.5) when available
  const oddsByNextLine: Record<number, number | undefined> = {
    0: match.odds?.over05,
    1: match.odds?.over15,
    2: match.odds?.over25,
    3: match.odds?.over35,
    4: match.odds?.over45,
    5: match.odds?.over55,
  };
  const directNextGoalOdds = oddsByNextLine[totalGoals];
  const calibratedFallbackOdds = Number(
    Math.max(1.22, Math.min(3.8, 1.28 + Math.max(0, minute - 35) * 0.02)).toFixed(2)
  );
  const bookieOdds =
    typeof directNextGoalOdds === 'number' && directNextGoalOdds >= 1.08 && directNextGoalOdds <= 12
      ? Number(directNextGoalOdds.toFixed(2))
      : calibratedFallbackOdds;

  return {
    matchLabel: `${match.homeTeam} — ${match.awayTeam}`,
    minute,
    homeGoals,
    awayGoals,
    homeXg,
    awayXg,
    homeShotsOnTarget: hSot,
    awayShotsOnTarget: aSot,
    homeTotalShots: hSot + hSoff,
    awayTotalShots: aSot + aSoff,
    dangerousAttacks15m,
    corners15m,
    totalCorners,
    liveIpt,
    momentum15m,
    prematchOver25Odds,
    prematchHomeOdds,
    prematchAwayOdds,
    defendingYellowCards,
    redCardStatus,
    bookieOdds,
  };
}

const VERDICT_PRIORITY: Record<XgCalculatorVerdict, number> = {
  SIGNAL_VALUE: 3,
  WATCHLIST: 2,
  SKIP: 1,
};

/**
 * Automatically evaluates and ranks all live football matches for the xG Deficit 70'-76' strategy.
 */
export function rankLiveMatchesForXgCalculator(matches: Match[]): RankedXgLiveMatch[] {
  return matches
    .filter((m) => (m.sport || 'football') === 'football' && m.status === 'LIVE' && m.minute >= 1)
    .map((match) => {
      const input = extractXgCalculatorInputFromMatch(match);
      const result = calculateXgDeficitFairOdds(input);
      return { match, input, result };
    })
    .sort((a, b) => {
      const priorityDiff = VERDICT_PRIORITY[b.result.verdict] - VERDICT_PRIORITY[a.result.verdict];
      if (priorityDiff !== 0) return priorityDiff;

      if (a.result.verdict === 'SIGNAL_VALUE') {
        if (b.result.qualityScore !== a.result.qualityScore) {
          return b.result.qualityScore - a.result.qualityScore;
        }
        if (b.result.valueEdgePct !== a.result.valueEdgePct) {
          return b.result.valueEdgePct - a.result.valueEdgePct;
        }
      }

      if (b.result.passedRulesCount !== a.result.passedRulesCount) {
        return b.result.passedRulesCount - a.result.passedRulesCount;
      }

      if (b.result.qualityScore !== a.result.qualityScore) {
        return b.result.qualityScore - a.result.qualityScore;
      }

      if (b.result.totalDeficit !== a.result.totalDeficit) {
        return b.result.totalDeficit - a.result.totalDeficit;
      }

      // Prefer matches inside or closest to the 70'-76' window
      const distA =
        a.match.minute >= 70 && a.match.minute <= 76
          ? 0
          : Math.min(Math.abs(a.match.minute - 70), Math.abs(a.match.minute - 76));
      const distB =
        b.match.minute >= 70 && b.match.minute <= 76
          ? 0
          : Math.min(Math.abs(b.match.minute - 70), Math.abs(b.match.minute - 76));
      return distA - distB;
    });
}

export function isXgDeficitStrategyRule(rule: Pick<FilterRule, 'id' | 'name'>): boolean {
  if (
    rule.id === 'strat-xg-deficit-trap-62-76' ||
    rule.id === 'custom-xg-deficit-trap-62-76'
  ) {
    return true;
  }
  const lowerName = (rule.name || '').toLowerCase();
  return lowerName.includes('xg-долг') || lowerName.includes('регрессия давления');
}

export interface XgDeficitReadinessMetrics {
  targetDeficit: number;
  currentDeficit: number;
  effectiveDeficit: number;
  xgDeficitPct: number;
  shotsOnTarget: number;
  targetShotsOnTarget: number;
  shotsOnTargetPct: number;
  dangerousAttacks15m: number;
  targetDangerousAttacks15m: number;
  dangerousAttacksPct: number;
  xgPerShot: number;
  targetXgPerShot: number;
  sotRatioPct: number;
  shotQualityPct: number;
  liveIpt: number;
  targetLiveIpt: number;
  assaultIndexPct: number;
  defenseFatigueIndex: number;
  qualityScore: number;
  trapDetected: boolean;
  primaryTrapReason: string | null;
  minuteWindowPct: number;
  overallReadinessPct: number;
  statusLabel: string;
}

/**
 * Computes visual readiness percentages (0–100%) for the 'xG-Долг и Регрессия Давления' criteria
 * comparing live match telemetry against anti-trap thresholds.
 */
export function computeXgDeficitReadiness(
  input: XgCalculatorInput,
  result: XgCalculatorResult,
  targetDeficit = 0.9
): XgDeficitReadinessMetrics {
  const safeTarget = Math.max(0.25, targetDeficit);
  const targetShotsOnTarget = 7;
  const targetDangerousAttacks15m = 14;

  // Individual team deficit >= 0.90 satisfies Rule 3 alongside total deficit >= target
  const scaledIndividualDeficit = result.maxTeamDeficit * (safeTarget / 0.9);
  const effectiveDeficit = Number(Math.max(result.totalDeficit, scaledIndividualDeficit).toFixed(2));
  const xgDeficitPct = Math.min(
    100,
    Math.max(0, Math.round((Math.max(0, effectiveDeficit) / safeTarget) * 100))
  );

  const shotsOnTargetPct = Math.min(
    100,
    Math.max(0, Math.round((result.totalShotsOnTarget / targetShotsOnTarget) * 100))
  );
  const dangerousAttacksPct = Math.min(
    100,
    Math.max(0, Math.round((input.dangerousAttacks15m / targetDangerousAttacks15m) * 100))
  );

  const shotQualityPct = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        Math.min(1, result.xgPerShot / XG_MIN_PER_SHOT) * 60 +
          Math.min(1, result.sotRatioPct / XG_MIN_SOT_RATIO_PCT) * 40
      )
    )
  );

  const assaultIndexPct =
    input.redCardStatus === 'attacking'
      ? 15
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(
              Math.min(1, result.liveIpt / XG_MIN_LIVE_IPT) * 40 +
                shotsOnTargetPct * 0.3 +
                dangerousAttacksPct * 0.3
            )
          )
        );

  let minuteWindowPct = 0;
  if (input.minute >= 70 && input.minute <= 76) {
    minuteWindowPct = 100;
  } else if (input.minute < 70) {
    minuteWindowPct = Math.max(5, Math.round((input.minute / 70) * 90));
  } else {
    minuteWindowPct = Math.max(10, Math.round(100 - (input.minute - 76) * 7));
  }

  const scenarioRule = result.rules.find((r) => r.id === 'score-scenario');
  const fatigueRule = result.rules.find((r) => r.id === 'fatigue-prematch');
  const scoreScenarioPct = scenarioRule?.passed ? 100 : result.scoreDiff <= 1 ? 45 : 0;
  const fatiguePrematchPct = fatigueRule?.passed
    ? 100
    : Math.min(85, Math.round((result.defenseFatigueIndex / XG_MIN_DEFENSE_FATIGUE) * 70));
  const valuePct =
    result.valueEdgePct >= XG_MIN_VALUE_EDGE_PCT && input.bookieOdds >= XG_MIN_BOOKIE_ODDS
      ? 100
      : Math.min(
          95,
          Math.max(
            0,
            Math.round(((result.valueEdgePct + 10) / (XG_MIN_VALUE_EDGE_PCT + 10)) * 100)
          )
        );

  const weighted = Math.round(
    xgDeficitPct * 0.25 +
      shotQualityPct * 0.18 +
      assaultIndexPct * 0.17 +
      minuteWindowPct * 0.14 +
      scoreScenarioPct * 0.10 +
      fatiguePrematchPct * 0.08 +
      valuePct * 0.08
  );

  const trapDetected = result.trapReasons.length > 0;
  const primaryTrapReason = result.trapReasons[0] ?? null;

  const overallReadinessPct =
    result.verdict === 'SIGNAL_VALUE'
      ? 100
      : Math.min(trapDetected ? 72 : 96, Math.max(0, weighted));

  const statusLabel =
    result.verdict === 'SIGNAL_VALUE'
      ? 'Вход подтверждён'
      : trapDetected
      ? 'Риск ловушки'
      : result.verdict === 'WATCHLIST' || overallReadinessPct >= 75
      ? 'Почти готово'
      : overallReadinessPct >= 45
      ? 'Накопление xG'
      : 'Вне условий';

  return {
    targetDeficit: safeTarget,
    currentDeficit: result.totalDeficit,
    effectiveDeficit,
    xgDeficitPct,
    shotsOnTarget: result.totalShotsOnTarget,
    targetShotsOnTarget,
    shotsOnTargetPct,
    dangerousAttacks15m: input.dangerousAttacks15m,
    targetDangerousAttacks15m,
    dangerousAttacksPct,
    xgPerShot: result.xgPerShot,
    targetXgPerShot: XG_MIN_PER_SHOT,
    sotRatioPct: result.sotRatioPct,
    shotQualityPct,
    liveIpt: result.liveIpt,
    targetLiveIpt: XG_MIN_LIVE_IPT,
    assaultIndexPct,
    defenseFatigueIndex: result.defenseFatigueIndex,
    qualityScore: result.qualityScore,
    trapDetected,
    primaryTrapReason,
    minuteWindowPct,
    overallReadinessPct,
    statusLabel,
  };
}
