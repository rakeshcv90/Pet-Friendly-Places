import React from 'react';
import { FlatList } from 'react-native';
import { render, fireEvent, act } from '@testing-library/react-native';
import { CityList, TWO_UP_MIN_WIDTH, CITY_PAGE_SIZE } from '../CityList';

let mockWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 900, scale: 2, fontScale: 1 }),
}));

const SMALL = [
  { name: 'Agonda', state: 'Goa', verified_count: 7, total_count: 7 },
  { name: 'Agra', state: 'Uttar Pradesh', verified_count: 4, total_count: 6 },
  { name: 'Ahmedabad', state: 'Gujarat', verified_count: 11, total_count: 12 },
];
const makeMany = count =>
  Array.from({ length: count }, (_, i) => ({
    name: `City ${String(i + 1).padStart(3, '0')}`,
    state: 'Goa',
    verified_count: 1,
    total_count: 1,
  }));
let mockCities = SMALL;

jest.mock('../../../hooks/useDiscovery', () => ({
  useDiscoveryCities: () => ({ data: mockCities, isLoading: false }),
  resolveImageUrl: url => url,
}));

const navigation = { navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true };

const renderList = () => render(<CityList navigation={navigation} route={{ params: {} }} />);

describe('CityList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWidth = 390;
    mockCities = SMALL;
  });

  it('lists the cities one per row on a phone', () => {
    const { UNSAFE_getByType, getByText } = renderList();
    expect(UNSAFE_getByType(FlatList).props.numColumns).toBe(1);
    expect(getByText('Agonda')).toBeTruthy();
  });

  it('lists the cities two per row on a tablet, all shown and openable', () => {
    mockWidth = TWO_UP_MIN_WIDTH + 200;
    const { UNSAFE_getByType, getByText } = renderList();
    const list = UNSAFE_getByType(FlatList);
    expect(list.props.numColumns).toBe(2);
    expect(list.props.columnWrapperStyle).toBeTruthy();
    ['Agonda', 'Agra', 'Ahmedabad'].forEach(name => expect(getByText(name)).toBeTruthy());

    fireEvent.press(getByText('Agra'));
    expect(navigation.navigate).toHaveBeenCalledWith(
      'CityDetail',
      expect.objectContaining({ city: 'Agra', state: 'Uttar Pradesh' }),
    );
  });

  describe('showing the cities in steps', () => {
    it('shows no loader when every city fits in the first step', () => {
      const { queryByTestId } = renderList();
      expect(queryByTestId('city-list-loading-more')).toBeNull();
    });

    it('starts with one step and shows a loader at the bottom while more remain', () => {
      mockCities = makeMany(CITY_PAGE_SIZE * 2 + 5);
      const { UNSAFE_getByType, getByTestId, getByText } = renderList();
      expect(UNSAFE_getByType(FlatList).props.data).toHaveLength(CITY_PAGE_SIZE);
      expect(getByTestId('city-list-loading-more')).toBeTruthy();
      expect(getByText('Loading more cities…')).toBeTruthy();
    });

    it('adds the next step near the bottom, and the loader goes after the last one', () => {
      mockCities = makeMany(CITY_PAGE_SIZE * 2 + 5);
      const { UNSAFE_getByType, queryByTestId } = renderList();

      act(() => {
        UNSAFE_getByType(FlatList).props.onEndReached();
      });
      expect(UNSAFE_getByType(FlatList).props.data).toHaveLength(CITY_PAGE_SIZE * 2);
      expect(queryByTestId('city-list-loading-more')).toBeTruthy();

      act(() => {
        UNSAFE_getByType(FlatList).props.onEndReached();
      });
      expect(UNSAFE_getByType(FlatList).props.data).toHaveLength(CITY_PAGE_SIZE * 2 + 5);
      expect(queryByTestId('city-list-loading-more')).toBeNull();
    });

    it('searches across every city, not only the ones shown so far', () => {
      mockCities = makeMany(CITY_PAGE_SIZE * 2);
      const { UNSAFE_getByType, getByPlaceholderText } = renderList();
      fireEvent.changeText(getByPlaceholderText('Search a city or state'), 'City 060');
      expect(UNSAFE_getByType(FlatList).props.data.map(c => c.city)).toEqual(['City 060']);
    });

    it('keeps a wide window of rows drawn so fast scrolling does not show blanks', () => {
      mockCities = makeMany(CITY_PAGE_SIZE);
      const { UNSAFE_getByType } = renderList();
      expect(UNSAFE_getByType(FlatList).props.windowSize).toBeGreaterThanOrEqual(9);
    });
  });
});
