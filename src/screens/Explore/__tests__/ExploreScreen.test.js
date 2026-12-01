import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ExploreScreen, TWO_UP_MIN_WIDTH } from '../index';

let mockWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 900, scale: 2, fontScale: 1 }),
}));

jest.mock('../../../hooks/useUser', () => ({
  useUserProfile: () => ({ data: { account: { name: 'Test User' } } }),
}));

const navigation = { navigate: jest.fn(), goBack: jest.fn() };

describe('ExploreScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWidth = 390;
  });

  it('lists categories and places in one column on a phone', () => {
    const { queryByTestId, getByText } = render(<ExploreScreen navigation={navigation} />);
    expect(queryByTestId('categories-grid')).toBeNull();
    expect(queryByTestId('places-grid')).toBeNull();
    expect(getByText('Cities')).toBeTruthy();
    expect(getByText('Pet-friendly places')).toBeTruthy();
  });

  it('lists categories and places in two columns on a tablet, all still shown', () => {
    mockWidth = TWO_UP_MIN_WIDTH + 200;
    const { getByTestId, getByText } = render(<ExploreScreen navigation={navigation} />);
    expect(getByTestId('categories-grid')).toBeTruthy();
    expect(getByTestId('places-grid')).toBeTruthy();
    expect(getByText('Cities')).toBeTruthy();
    expect(getByText('Roots Café in the Park')).toBeTruthy();
    expect(getByText('Cyberfarm Pet Retreat')).toBeTruthy();
  });

  it('still opens a category when it is pressed on a tablet', () => {
    mockWidth = TWO_UP_MIN_WIDTH + 200;
    const { getByText } = render(<ExploreScreen navigation={navigation} />);
    fireEvent.press(getByText('Cities'));
    expect(navigation.navigate).toHaveBeenCalled();
  });
});
