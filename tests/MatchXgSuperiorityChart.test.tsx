import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  MatchXgSuperiorityChart,
  buildXgSuperiorityAnalysis,
  buildHistoricalXgAccuracy,
} from '../src/components/MatchXgSuperiorityChart';
import { Match } from '../src/types';

// Provide a clean non-zero ResizeObserver box for Recharts ResponsiveContainer in jsdom
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 640, height: 220 }}>{children}</div>
    ),
  };
});

function createMatch(overrides: Partial<Match> = {}): Match {
  return {
    id: 'm-xg-sup-1',
    country: 'England',
    countryCode: 'ENG',
    league: 'Premier League',
    homeTeam: 'Arsenal',
    awayTeam: 'Chelsea',
    score: [0, 1],
    minute: 72,
    status: 'LIVE',
    source: 'Flashscore',
    stats: {
      possession: [64, 36],
      dangerousAttacks: [68, 29],
      attacks: [115, 62],
      shotsOnTarget: [8, 2],
      shotsOffTarget: [7, 2],
      corners: [9, 2],
      yellowCards: [1, 3],
      redCards: [0, 0],
      xg: [2.15, 0.45],
    },
    momentum: [20, 45, 55, 70, 68, 80, 85],
    lastEvent: "71' Удар в штангу (Arsenal)",
    odds: { home: 2.2, draw: 3.1, away: 3.4, over25: 1.95 },
    ...overrides,
  };
}

describe('MatchXgSuperiorityChart & buildXgSuperiorityAnalysis', () => {
  it('detects unrewarded xG dominance when actual score lags behind expected goals', () => {
    const match = createMatch({
      score: [0, 1],
      stats: {
        possession: [65, 35],
        dangerousAttacks: [70, 25],
        attacks: [120, 58],
        shotsOnTarget: [9, 2],
        shotsOffTarget: [6, 1],
        corners: [10, 2],
        yellowCards: [1, 2],
        redCards: [0, 0],
        xg: [2.15, 0.45],
      },
    });

    const result = buildXgSuperiorityAnalysis(match);

    expect(result.actualGoalDiff).toBe(-1);
    expect(result.xgDiff).toBe(1.7);
    expect(result.superiorityGap).toBe(2.7);
    expect(result.homeXgDelta).toBe(2.15);
    expect(result.awayXgDelta).toBe(-0.55);
    expect(result.totalXgDelta).toBe(1.6);
    expect(result.dominantTeam).toBe('home');
    expect(result.verdictKind).toBe('DOMINANCE_UNREWARDED');

    // Final timeline point must match exact live score & xG
    const lastPt = result.timeline[result.timeline.length - 1];
    expect(lastPt.minute).toBe(72);
    expect(lastPt.xgDiff).toBe(1.7);
    expect(lastPt.actualGoalDiff).toBe(-1);
    expect(lastPt.superiorityGap).toBe(2.7);
  });

  it('detects overperforming clinical scoring when actual goals exceed xG significantly', () => {
    const match = createMatch({
      score: [3, 2],
      stats: {
        possession: [50, 50],
        dangerousAttacks: [40, 38],
        attacks: [80, 78],
        shotsOnTarget: [4, 3],
        shotsOffTarget: [3, 3],
        corners: [4, 4],
        yellowCards: [2, 2],
        redCards: [0, 0],
        xg: [1.1, 0.9],
      },
    });

    const result = buildXgSuperiorityAnalysis(match);
    expect(result.totalGoals).toBe(5);
    expect(result.totalXg).toBe(2);
    expect(result.totalXgDelta).toBe(-3);
    expect(result.verdictKind).toBe('OVERPERFORMING');
  });

  it('reports balanced status when score aligns with expected goals', () => {
    const match = createMatch({
      score: [1, 1],
      stats: {
        possession: [52, 48],
        dangerousAttacks: [42, 40],
        attacks: [88, 84],
        shotsOnTarget: [4, 4],
        shotsOffTarget: [4, 3],
        corners: [5, 4],
        yellowCards: [2, 2],
        redCards: [0, 0],
        xg: [1.08, 0.96],
      },
    });

    const result = buildXgSuperiorityAnalysis(match);
    expect(result.verdictKind).toBe('BALANCED');
    expect(result.superiorityGap).toBe(0.12);
  });

  it('computes 5-match historical xG accuracy accurately from explicit team recent match records', () => {
    const match = createMatch({
      team1RecentMatches: [
        { date: '2026-11-20', opponent: 'Brighton', isHome: true, score: [2, 1], xg: [2.0, 1.0], totalGoals: 3, isOver25: true },
        { date: '2026-11-15', opponent: 'Everton', isHome: false, score: [1, 1], xg: [0.9, 1.0], totalGoals: 2, isOver25: false },
        { date: '2026-11-10', opponent: 'Fulham', isHome: true, score: [1, 0], xg: [1.0, 0.4], totalGoals: 1, isOver25: false },
        { date: '2026-11-05', opponent: 'Wolves', isHome: true, score: [3, 1], xg: [3.0, 0.8], totalGoals: 4, isOver25: true },
        { date: '2026-11-01', opponent: 'Brentford', isHome: false, score: [0, 2], xg: [0.5, 2.0], totalGoals: 2, isOver25: false },
      ],
      team2RecentMatches: [
        { date: '2026-11-20', opponent: 'Newcastle', isHome: true, score: [0, 1], xg: [1.6, 0.9], totalGoals: 1, isOver25: false },
        { date: '2026-11-15', opponent: 'Aston Villa', isHome: false, score: [2, 0], xg: [1.2, 1.5], totalGoals: 2, isOver25: false },
        { date: '2026-11-10', opponent: 'West Ham', isHome: true, score: [1, 1], xg: [2.1, 0.8], totalGoals: 2, isOver25: false },
        { date: '2026-11-05', opponent: 'Palace', isHome: true, score: [0, 0], xg: [1.4, 0.5], totalGoals: 0, isOver25: false },
        { date: '2026-11-01', opponent: 'Bournemouth', isHome: false, score: [1, 0], xg: [0.7, 1.4], totalGoals: 1, isOver25: false },
      ],
    });

    const report = buildHistoricalXgAccuracy(match);

    expect(report.home.dataSource).toBe('real');
    expect(report.away.dataSource).toBe('real');
    expect(report.series).toHaveLength(5);
    expect(report.series.map((s) => s.matchLabel)).toEqual(['М-5', 'М-4', 'М-3', 'М-2', 'М-1']);

    // Home team matched xG exactly in all 5 games -> 100% accuracy, 0 MAE, RELIABLE
    expect(report.home.avgAccuracyPct).toBe(100);
    expect(report.home.mae).toBe(0);
    expect(report.home.tendency).toBe('RELIABLE');

    // Away team massively underperformed xG across all 5 games -> WASTEFUL & low accuracy
    expect(report.away.tendency).toBe('WASTEFUL');
    expect(report.away.cumulativeDelta).toBeGreaterThan(5);
    expect(report.away.avgAccuracyPct).toBeLessThan(35);
    expect(report.home.avgAccuracyPct).toBeGreaterThan(report.away.avgAccuracyPct);
  });

  it('produces deterministic bounded 5-match historical xG estimates when recent records are absent', () => {
    const match = createMatch();
    const run1 = buildHistoricalXgAccuracy(match);
    const run2 = buildHistoricalXgAccuracy(match);

    expect(run1).toEqual(run2);
    expect(run1.home.dataSource).toBe('estimated');
    expect(run1.away.dataSource).toBe('estimated');
    expect(run1.series).toHaveLength(5);
    for (const pt of run1.series) {
      expect(pt.homeAccuracyPct).toBeGreaterThanOrEqual(0);
      expect(pt.homeAccuracyPct).toBeLessThanOrEqual(100);
      expect(pt.awayAccuracyPct).toBeGreaterThanOrEqual(0);
      expect(pt.awayAccuracyPct).toBeLessThanOrEqual(100);
    }
  });

  it('renders live readouts, switches between all 3 chart views including 5-match history, and updates reactively', () => {
    const initialMatch = createMatch({ score: [0, 1] });
    const { rerender } = render(<MatchXgSuperiorityChart match={initialMatch} />);

    expect(screen.getByTestId('xg-sup-actual-score').textContent).toBe('0 : 1');
    expect(screen.getByTestId('xg-sup-expected-score').textContent).toBe('2.15 : 0.45');
    expect(screen.getByTestId('xg-sup-gap-value').textContent).toBe('+2.70');
    expect(screen.getByTestId('xg-sup-verdict').textContent).toContain('xG-превосходство не отражено в счёте');

    // Switch to minute-by-minute superiority curve tab
    const timelineTab = screen.getByRole('tab', { name: /Кривая перекоса/i });
    const comparisonTab = screen.getByRole('tab', { name: /Счёт vs xG/i });
    const historyTab = screen.getByRole('tab', { name: /Точность 5м/i });
    expect(comparisonTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(timelineTab);
    expect(timelineTab.getAttribute('aria-selected')).toBe('true');
    expect(comparisonTab.getAttribute('aria-selected')).toBe('false');

    // Switch to 5-match historical xG prediction accuracy tab
    fireEvent.click(historyTab);
    expect(historyTab.getAttribute('aria-selected')).toBe('true');
    expect(timelineTab.getAttribute('aria-selected')).toBe('false');
    expect(screen.getByTestId('xg-hist-home-accuracy').textContent).toMatch(/^\d+%$/);
    expect(screen.getByTestId('xg-hist-away-accuracy').textContent).toMatch(/^\d+%$/);
    expect(screen.getByTestId('xg-hist-combined-accuracy').textContent).toMatch(/^\d+%$/);

    // Switch to tactical live pressure heatmap tab
    const heatmapTab = screen.getByRole('tab', { name: /Карта поля/i });
    fireEvent.click(heatmapTab);
    expect(heatmapTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByTestId('xg-pressure-heatmap')).toBeTruthy();

    // Switch back to comparison & verify reactive live updates
    fireEvent.click(comparisonTab);
    const updatedMatch = createMatch({
      minute: 81,
      score: [2, 1],
      stats: {
        ...initialMatch.stats,
        xg: [2.3, 0.5],
      },
    });
    rerender(<MatchXgSuperiorityChart match={updatedMatch} />);

    expect(screen.getByTestId('xg-sup-actual-score').textContent).toBe('2 : 1');
    expect(screen.getByTestId('xg-sup-expected-score').textContent).toBe('2.30 : 0.50');
    expect(screen.getByTestId('xg-sup-gap-value').textContent).toBe('+0.80');
  });
});
