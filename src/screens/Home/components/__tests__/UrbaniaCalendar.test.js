import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { UrbaniaCalendar, ROW } from '../UrbaniaCalendar';
import { s } from 'react-native-size-matters';

let mockWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 900, scale: 2, fontScale: 1 }),
}));

const renderCalendar = () =>
  render(
    <UrbaniaCalendar
      month={new Date(2026, 10, 1)}
      onMonthChange={jest.fn()}
      onPick={jest.fn()}
      today={new Date(2026, 10, 27)}
    />,
  );

describe('UrbaniaCalendar spacing', () => {
  beforeEach(() => {
    mockWidth = 390;
  });

  it('keeps the week rows close: a row is only as tall as the day, its gap and the dot', () => {
    // It was 50 points; the day circle (34) + gap (2) + dot slot (8) need only 44
    expect(ROW).toBeCloseTo(s(44), 5);
    expect(ROW).toBeLessThan(s(50));
    const { getByTestId } = renderCalendar();
    const cell = getByTestId('urbania-cal-grid').children[0];
    expect(StyleSheet.flatten(cell.props.style).height).toBeCloseTo(s(44), 5);
  });

  it('keeps the card the full width of the form, on a phone and on a tablet', () => {
    [390, 900].forEach(width => {
      mockWidth = width;
      const { getByTestId, unmount } = renderCalendar();
      const card = StyleSheet.flatten(getByTestId('urbania-calendar').props.style);
      expect(card.maxWidth).toBeUndefined();
      expect(card.width).toBeUndefined();
      unmount();
    });
  });
});
