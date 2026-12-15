export type OddsFlowMarketKey = 'HOME' | 'DRAW' | 'AWAY' | 'OVER' | 'UNDER' | 'BTTS';

export interface OddsFlowMarketConfig {
  market: OddsFlowMarketKey;
  labelTemplate: string;
  oddsField: 'home' | 'draw' | 'away' | 'over25' | 'under25' | 'btts';
  defaultBookmaker: string;
}

export interface OddsFlowModelThresholds {
  minValidOdds: number;
  minDropPercent: number;
  baseMoneyVolumePercent: number;
  moneyVolumeSlopePerDropPct: number;
  minMoneyVolumePercent: number;
  maxMoneyVolumePercent: number;
  baseMoneyAmountEur: number;
  moneyAmountPerDropPctEur: number;
  moneyAmountRoundingStepEur: number;
}

export const ODDS_FLOW_THRESHOLDS: OddsFlowModelThresholds = {
  minValidOdds: 1.01,
  minDropPercent: 2.0,
  baseMoneyVolumePercent: 50,
  moneyVolumeSlopePerDropPct: 1.45,
  minMoneyVolumePercent: 52,
  maxMoneyVolumePercent: 95,
  baseMoneyAmountEur: 50000,
  moneyAmountPerDropPctEur: 7500,
  moneyAmountRoundingStepEur: 1000,
};

export const ODDS_FLOW_MARKETS: readonly OddsFlowMarketConfig[] = [
  {
    market: 'HOME',
    labelTemplate: 'П1 ({homeTeam})',
    oddsField: 'home',
    defaultBookmaker: 'Betfair Exchange / Pinnacle',
  },
  {
    market: 'DRAW',
    labelTemplate: 'Ничья (X)',
    oddsField: 'draw',
    defaultBookmaker: 'Pinnacle Sports',
  },
  {
    market: 'AWAY',
    labelTemplate: 'П2 ({awayTeam})',
    oddsField: 'away',
    defaultBookmaker: 'Betfair Exchange / Bet365',
  },
  {
    market: 'OVER',
    labelTemplate: 'ТБ 2.5',
    oddsField: 'over25',
    defaultBookmaker: 'Pinnacle / Asian Handicap',
  },
  {
    market: 'UNDER',
    labelTemplate: 'ТМ 2.5',
    oddsField: 'under25',
    defaultBookmaker: 'Betfair Exchange',
  },
  {
    market: 'BTTS',
    labelTemplate: 'Обе забьют (Да)',
    oddsField: 'btts',
    defaultBookmaker: 'Pinnacle / 1xBet',
  },
];

export function formatOddsFlowMarketName(
  template: string,
  homeTeam: string,
  awayTeam: string
): string {
  return template.replace('{homeTeam}', homeTeam).replace('{awayTeam}', awayTeam);
}
