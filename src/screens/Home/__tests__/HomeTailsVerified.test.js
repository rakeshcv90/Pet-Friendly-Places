import React from 'react';
import { render, fireEvent, within } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { s } from 'react-native-size-matters';
import { StyleSheet } from 'react-native';
import { HomeScreen, TWO_UP_MIN_WIDTH } from '../index';

const mockNavigation = { navigate: jest.fn(), dispatch: jest.fn(), goBack: jest.fn() };

const mockListing = (id, name) => ({
  id,
  slug: `place-${id}`,
  name,
  city: 'Soil',
  state: 'Himachal Pradesh',
  main_image_url: `https://example.com/${id}.jpg`,
  excerpt_highlight: `Highlight ${id}`,
  google_rating: 4.8,
});

let mockTails = [];
let mockCategories = [];
let mockRecent = [];
let mockWidth = 390;

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 900, scale: 2, fontScale: 1 }),
}));

jest.mock('../../../hooks/useUser', () => ({
  useUserProfile: () => ({ data: { name: 'Luna Parent' } }),
  useSavePlace: () => ({ saved: false, toggle: () => true }),
}));

jest.mock('../../../hooks/useDiscovery', () => ({
  useHomeData: () => ({
    data: {
      top_categories: mockCategories,
      top_cities: [],
      stories: [],
      routes: [],
      recent: null,
      tails_verified_listings: mockTails,
      recently_verified: mockRecent,
    },
    refetch: jest.fn(),
    isRefetching: false,
  }),
  resolveImageUrl: url => url,
}));

const renderHome = () =>
  render(
    <NavigationContainer>
      <HomeScreen navigation={mockNavigation} />
    </NavigationContainer>,
  );

describe('Home: Tails Verified cards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTails = [
      mockListing(1, 'Elysian Suites'),
      mockListing(2, 'Cafe Paws'),
      mockListing(3, 'Third'),
    ];
  });

  it('shows one card on a phone', () => {
    mockWidth = 390;
    const { getByText, queryByText, queryByTestId } = renderHome();
    expect(getByText('Elysian Suites')).toBeTruthy();
    expect(queryByText('Cafe Paws')).toBeNull();
    expect(queryByTestId('tails-verified-row')).toBeNull();
  });

  it('shows two cards side by side on a tablet, and no more than two', () => {
    mockWidth = TWO_UP_MIN_WIDTH + 100;
    const { getByText, queryByText, getByTestId } = renderHome();
    expect(getByTestId('tails-verified-row')).toBeTruthy();
    expect(getByText('Elysian Suites')).toBeTruthy();
    expect(getByText('Cafe Paws')).toBeTruthy();
    expect(queryByText('Third')).toBeNull();
  });

  it('shows a single full-width card on a tablet when only one place is returned', () => {
    mockWidth = 900;
    mockTails = [mockListing(1, 'Elysian Suites')];
    const { getByText, queryByTestId } = renderHome();
    expect(getByText('Elysian Suites')).toBeTruthy();
    expect(queryByTestId('tails-verified-row')).toBeNull();
  });

  it('opens the place that was pressed', () => {
    mockWidth = 900;
    const { getByText } = renderHome();
    fireEvent.press(getByText('Cafe Paws'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('ListingDetailScreen', {
      slug: 'place-2',
    });
  });

  it('shows no section when there are no places', () => {
    mockWidth = 900;
    mockTails = [];
    const { queryByText } = renderHome();
    expect(queryByText('Tails Verified')).toBeNull();
  });

  it('shows the highlight but not the price range on a card', () => {
    mockWidth = 900;
    mockTails = [
      mockListing(1, 'Elysian Suites'),
      {
        ...mockListing(2, 'Sora Eco Farm'),
        excerpt_highlight: 'all pets stay free regardless of breed, size, or count',
        price_range: 'Rs 10,000 per night (full property)',
      },
    ];
    const { getByText, queryByText } = renderHome();
    expect(getByText('all pets stay free regardless of breed, size, or count')).toBeTruthy();
    expect(queryByText('Rs 10,000 per night (full property)')).toBeNull();
  });

  describe('category grid', () => {
    beforeEach(() => {
      mockCategories = [
        'Stay',
        'Cafe',
        'Restaurant',
        'Resort',
        'Pet Store',
        'Nature',
        'Vet',
        'Park',
      ].map((category, i) => ({ category, listing_count: i + 1 }));
    });
    afterEach(() => {
      mockCategories = [];
    });

    const cellWidths = view =>
      view
        .getByTestId('categories-grid')
        .children.map(child => StyleSheet.flatten(child.props.style).width);

    it('puts four categories across on a phone', () => {
      mockWidth = 390;
      const view = renderHome();
      expect(new Set(cellWidths(view))).toEqual(new Set(['23%']));
      expect(
        StyleSheet.flatten(view.getByTestId('categories-grid').props.style).justifyContent,
      ).toBe('space-between');
    });

    it('puts six across on a tablet, packed from the left, so the icons are not spread thin', () => {
      mockWidth = 900;
      const view = renderHome();
      const widths = cellWidths(view);
      expect(widths).toHaveLength(8);
      widths.forEach(width => expect(parseFloat(width)).toBeCloseTo(100 / 6, 5));
      expect(
        StyleSheet.flatten(view.getByTestId('categories-grid').props.style).justifyContent,
      ).toBe('flex-start');
    });
  });

  describe('Recently verified cards', () => {
    const recent = (id, name) => ({
      id,
      slug: `recent-${id}`,
      name,
      city: 'Kolkata',
      local_area: 'Bidhannagar',
      category: 'Restaurant',
      main_image_url: `https://example.com/r${id}.jpg`,
    });

    beforeEach(() => {
      mockRecent = [recent(1, 'Caravan Cafe'), recent(2, 'Paws Bistro'), recent(3, 'Third Place')];
    });
    afterEach(() => {
      mockRecent = [];
    });

    it('shows one card on a phone', () => {
      mockWidth = 390;
      const { getByText, queryByText, queryByTestId } = renderHome();
      expect(getByText('Caravan Cafe')).toBeTruthy();
      expect(queryByText('Paws Bistro')).toBeNull();
      expect(queryByTestId('recent-verified-row')).toBeNull();
    });

    it('shows two cards side by side on a tablet, and no more than two', () => {
      mockWidth = TWO_UP_MIN_WIDTH + 100;
      const { getByText, queryByText, getByTestId } = renderHome();
      expect(getByTestId('recent-verified-row')).toBeTruthy();
      expect(getByText('Caravan Cafe')).toBeTruthy();
      expect(getByText('Paws Bistro')).toBeTruthy();
      expect(queryByText('Third Place')).toBeNull();
    });

    it('gives each of the two cards half of the row, so the details are not squeezed', () => {
      mockWidth = TWO_UP_MIN_WIDTH + 100;
      const { getByTestId } = renderHome();
      ['recent-card-1', 'recent-card-2'].forEach(id => {
        expect(StyleSheet.flatten(getByTestId(id).props.style).flex).toBe(1);
      });
      // and the card inside has no side margins that would shrink it further
      const card = getByTestId('recent-card-1').children[0];
      const style = StyleSheet.flatten(card.props.style);
      expect(style.marginHorizontal).toBe(0);
      expect(style.marginBottom).toBe(0);
    });

    it('styles the card text, and keeps the area line inside the card', () => {
      mockWidth = TWO_UP_MIN_WIDTH + 100;
      const { getByTestId } = renderHome();
      const card = within(getByTestId('recent-card-1'));
      const getByText = card.getByText;
      // category: a small, upper-case label, not a plain large line
      const category = StyleSheet.flatten(getByText('Restaurant').props.style);
      expect(category.textTransform).toBe('uppercase');
      expect(category.fontSize).toBeCloseTo(s(8), 5);
      // the name keeps its two-line limit, the area its one-line limit
      // half-width tablet cards have less room per line: three lines for the name, two for the area
      expect(getByText('Caravan Cafe').props.numberOfLines).toBe(3);
      expect(getByText('Bidhannagar • Kolkata').props.numberOfLines).toBe(2);
      // the text column may shrink below its content, so long text is cut inside the card
      let node = getByText('Caravan Cafe').parent;
      let minWidth;
      while (node && minWidth === undefined) {
        minWidth = StyleSheet.flatten(node.props.style || {}).minWidth;
        node = node.parent;
      }
      expect(minWidth).toBe(0);
    });

    it('top-aligns the card content and pins the pills to the bottom, so a shorter card has no floating gap', () => {
      mockWidth = TWO_UP_MIN_WIDTH + 100;
      const { getByTestId } = renderHome();
      const card = StyleSheet.flatten(getByTestId('recent-card-1').children[0].props.style);
      expect(card.alignItems).toBe('flex-start');

      // the info column stretches to the card, and the pills row is pushed to its bottom
      const verified = within(getByTestId('recent-card-1')).getByText('Verified');
      let node = verified.parent;
      let pushed;
      while (node && pushed === undefined) {
        pushed = StyleSheet.flatten(node.props.style || {}).marginTop === 'auto' ? true : undefined;
        node = node.parent;
      }
      expect(pushed).toBe(true);
    });

    it('keeps the phone card as it was: centred, pills right under the text', () => {
      mockWidth = 390;
      const { getByTestId } = renderHome();
      const card = StyleSheet.flatten(getByTestId('recent-card-1').children[0].props.style);
      expect(card.alignItems).toBe('center');
    });

    it('keeps the phone limits: two lines for the name, one for the area', () => {
      mockWidth = 390;
      const { getByText } = renderHome();
      expect(getByText('Caravan Cafe').props.numberOfLines).toBe(2);
      expect(getByText('Bidhannagar • Kolkata').props.numberOfLines).toBe(1);
    });

    it('shows one full-width card on a tablet when only one place is returned', () => {
      mockWidth = 900;
      mockRecent = [recent(1, 'Caravan Cafe')];
      const { getByText, queryByTestId } = renderHome();
      expect(getByText('Caravan Cafe')).toBeTruthy();
      expect(queryByTestId('recent-verified-row')).toBeNull();
    });

    it('opens the place that was pressed', () => {
      mockWidth = 900;
      const { getByText } = renderHome();
      fireEvent.press(getByText('Paws Bistro'));
      expect(mockNavigation.navigate).toHaveBeenCalledWith('ListingDetailScreen', {
        slug: 'recent-2',
      });
    });

    it('shows no section when there are no places', () => {
      mockWidth = 900;
      mockRecent = [];
      const { queryByText } = renderHome();
      expect(queryByText('Recently verified')).toBeNull();
    });
  });
});
