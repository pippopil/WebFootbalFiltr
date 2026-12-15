import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { XgDeficitProgressIndicator } from '../src/components/XgDeficitProgressIndicator';
import { XgFairOddsCalculatorView } from '../src/components/XgFairOddsCalculatorView';
import {
  XG_CALCULATOR_PRESETS,
  calculateXgDeficitFairOdds,
} from '../src/utils/xgCalculator';
import { Match } from '../src/types';

const mockLiveMatch: Match = {
  id: 'live-xg-test-1',
  country: 'Германия',
  countryCode: '🇩🇪',
  league: 'Bundesliga',
  homeTeam: 'Бавария',
  awayTeam: 'РБ Лейпциг',
  score: [0, 1],
  minute: 72,
  status: 'LIVE',
  sport: 'football',
  source: 'Live Telemetry Core',
  stats: {
    possession: [68, 32],
    dangerousAttacks: [62, 24],
    attacks: [110, 48],
    shotsOnTarget: [6, 2],
    shotsOffTarget: [5, 3],
    corners: [7, 2],
    yellowCards: [1, 3],
    redCards: [0, 0],
    xg: [1.88, 0.54],
  },
  momentum: [58, 66, 72, 76, 80],
  lastEvent: 'Опасный удар Баварии в створ',
  odds: {
    home: 2.15,
    draw: 3.1,
    away: 3.3,
    over15: 1.78,
    over25: 2.65,
  },
  initialOdds: {
    home: 1.48,
    draw: 4.5,
    away: 6.2,
    over25: 1.68,
  },
};

describe('XgDeficitProgressIndicator (7-rule Pure Storm v2)', () => {
  it('renders 7/7 filters, shot quality, and live IPT for qualifying signal', () => {
    const input = XG_CALCULATOR_PRESETS[0].input;
    const result = calculateXgDeficitFairOdds(input);

    render(<XgDeficitProgressIndicator input={input} result={result} targetDeficit={0.9} />);

    expect(
      screen.getByTestId('xg-deficit-progress-indicator').getAttribute('data-threshold-reached')
    ).toBe('true');
    expect(screen.getByText(/7\/7/)).toBeTruthy();
    expect(screen.getByText(/Вход подтверждён/)).toBeTruthy();
    expect(screen.getByText(/Качество \(xG\/уд\)/)).toBeTruthy();
    expect(screen.getByText(/Штурм \(IPT · ОА\)/)).toBeTruthy();
  });

  it('surfaces inline anti-trap diagnostic when sterile long-shot spam is detected', () => {
    const trapInput = XG_CALCULATOR_PRESETS[2].input;
    const trapResult = calculateXgDeficitFairOdds(trapInput);

    render(<XgDeficitProgressIndicator input={trapInput} result={trapResult} targetDeficit={0.9} />);

    expect(screen.getByText(/Отсев ловушки:/)).toBeTruthy();
    expect(screen.getByText(/Дальний спам:/)).toBeTruthy();
  });
});

describe('XgFairOddsCalculatorView (Pure Storm v2)', () => {
  it('auto-selects live match and supports switching to manual presets including 1.65+ floor and sterile trap', () => {
    render(
      <XgFairOddsCalculatorView
        matches={[mockLiveMatch]}
        isAuthenticated={true}
        onNavigateToScanner={vi.fn()}
        onActivateStrategyInScanner={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Калькулятор xG-Перекоса и Справедливого Кэфа \(Чистый штурм v2\)/)
    ).toBeTruthy();
    expect(screen.getAllByText(/7 анти-ловушечных барьеров/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Порог: \+10% \(кэф ≥ 1\.65\)/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Ручная проверка и кейсы/i }));
    fireEvent.click(screen.getByRole('button', { name: /Кейс #2: 71' · 0:0 Вход от 1\.65/i }));

    expect(screen.getByText(/Чистый штурм подтверждён/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Кейс #3: 72' · 0:0 Дальний спам \(ловушка\)/i }));
    expect(screen.getAllByText(/Ловушка отсеяна/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Обнаруженные риски \/ ловушки:/)).toBeTruthy();
  });
});
