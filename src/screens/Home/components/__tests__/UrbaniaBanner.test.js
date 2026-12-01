import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent, within } from '@testing-library/react-native';
import {
  UrbaniaBanner,
  UrbaniaVanScene,
  URBANIA_FEATURES,
  TABLET_MIN_WIDTH,
  TABLET_VAN_GROW,
} from '../UrbaniaBanner';

let mockWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 900, scale: 2, fontScale: 1 }),
}));

describe('UrbaniaBanner', () => {
  beforeEach(() => {
    mockWidth = 390;
  });
  it('shows the launch pill, the headline and the offer', () => {
    const { getByText } = render(<UrbaniaBanner onBookNow={jest.fn()} />);

    expect(getByText('NEWLY LAUNCHED')).toBeTruthy();
    expect(getByText('Road trips are better together')).toBeTruthy();
    expect(getByText('Pet-friendly Urbania from Gurugram')).toBeTruthy();
    expect(getByText('10% off for pet parents')).toBeTruthy();
  });

  it('lists the four pet promises', () => {
    const { getByText } = render(<UrbaniaBanner onBookNow={jest.fn()} />);

    expect(URBANIA_FEATURES).toHaveLength(4);
    ['Pet Friendly Driver', 'No Breed Restriction', 'No Pet Limit', 'Truly Pet First'].forEach(
      label => expect(getByText(label)).toBeTruthy(),
    );
  });

  it('shows the van picture', () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    expect(getByTestId('urbania-van')).toBeTruthy();
  });

  it('calls onBookNow when Book Now is pressed', () => {
    const onBookNow = jest.fn();
    const { getByTestId, getByText } = render(<UrbaniaBanner onBookNow={onBookNow} />);

    expect(getByText('Book Now')).toBeTruthy();
    fireEvent.press(getByTestId('urbania-book'));
    expect(onBookNow).toHaveBeenCalledTimes(1);
  });

  it('shows the moving road under the van', () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    expect(getByTestId('urbania-road')).toBeTruthy();
  });

  it("draws the van at an exact size, never at the picture's natural size", () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    const style = StyleSheet.flatten(getByTestId('urbania-van').props.style);

    expect(typeof style.width).toBe('number');
    expect(typeof style.height).toBe('number');
    // Same shape as the van picture (1000 x 458)
    expect(style.width / style.height).toBeCloseTo(1000 / 458, 1);
  });

  it('keeps the launch pill text on one line', () => {
    const { getByText } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    expect(getByText('NEWLY LAUNCHED').props.numberOfLines).toBe(1);
  });

  it('slides the road dashes from left to right', () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    const dashes = getByTestId('urbania-road').children[0];
    const { transform } = StyleSheet.flatten(dashes.props.style);
    const translateX = transform[0].translateX;

    // Each pass starts one dash-gap to the left of rest and ends at rest: it travels rightwards
    expect(translateX.__getValue()).toBeLessThan(0);
    expect(translateX.interpolate).toBeDefined();
  });

  it('shows the van in motion: wind streaks behind it and a rumbling body', () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);

    expect(getByTestId('urbania-wind')).toBeTruthy();
    expect(getByTestId('urbania-wind').children.length).toBeGreaterThanOrEqual(3);
    expect(getByTestId('urbania-van-motion')).toBeTruthy();
  });

  it('keeps the van picture inside the moving body', () => {
    const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
    const motion = getByTestId('urbania-van-motion');
    const van = getByTestId('urbania-van');

    // The picture is a descendant of the rumbling wrapper, so it moves with it
    let node = van;
    let found = false;
    while (node) {
      if (node === motion) {
        found = true;
        break;
      }
      node = node.parent;
    }
    expect(found).toBe(true);
  });

  describe('on a tablet', () => {
    const vanWidth = view => StyleSheet.flatten(view.getByTestId('urbania-van').props.style).width;

    it('draws the van, the road and the wind bigger than on a phone', () => {
      const phone = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      const phoneWidth = vanWidth(phone);
      const phoneRoad = phone.getByTestId('urbania-road').children[0].children.length;
      phone.unmount();

      mockWidth = TABLET_MIN_WIDTH + 200;
      const tablet = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      expect(vanWidth(tablet)).toBeCloseTo(phoneWidth * TABLET_VAN_GROW, 3);
      const wind = StyleSheet.flatten(tablet.getByTestId('urbania-wind').props.style);
      expect(wind.width).toBeCloseTo(phoneWidth * TABLET_VAN_GROW, 3);
      // The road keeps the same look, with dashes grown in step, so the count stays about the same
      const tabletRoad = tablet.getByTestId('urbania-road').children[0].children.length;
      expect(Math.abs(tabletRoad - phoneRoad)).toBeLessThanOrEqual(1);
    });

    it('keeps the van the same shape when it grows', () => {
      mockWidth = TABLET_MIN_WIDTH + 200;
      const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      const style = StyleSheet.flatten(getByTestId('urbania-van').props.style);
      expect(style.width / style.height).toBeCloseTo(1000 / 458, 1);
    });

    it('keeps the banner short: headline and subtitle beside the van, the rest underneath', () => {
      mockWidth = TABLET_MIN_WIDTH + 200;
      const { getByTestId, getByText, queryByText } = render(
        <UrbaniaBanner onBookNow={jest.fn()} />,
      );
      const row = getByTestId('urbania-banner-wide');
      expect(StyleSheet.flatten(row.props.style).flexDirection).toBe('row');
      // text column first, van scene last
      expect(row.children).toHaveLength(2);
      expect(within(row.children[1]).getByTestId('urbania-van-scene')).toBeTruthy();
      const text = within(row.children[0]);
      [
        'NEWLY LAUNCHED',
        'Road trips are better together',
        'Pet-friendly Urbania from Gurugram',
      ].forEach(label => expect(text.getByText(label)).toBeTruthy());
      // The pills and the offer/button do not sit in that narrow column: they run full width below
      expect(text.queryByText('Pet Friendly Driver')).toBeNull();
      expect(text.queryByText('Book Now')).toBeNull();
      expect(getByText('Pet Friendly Driver')).toBeTruthy();
      expect(getByText('Book Now')).toBeTruthy();
      expect(queryByText('10% off for pet parents')).toBeTruthy();
    });

    it('draws a van that leaves the text enough room to stay on one line', () => {
      expect(TABLET_VAN_GROW).toBeGreaterThan(1);
      expect(TABLET_VAN_GROW).toBeLessThanOrEqual(1.4);
    });

    it('makes the headline bigger', () => {
      const phone = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      const phoneSize = StyleSheet.flatten(
        phone.getByText('Road trips are better together').props.style,
      ).fontSize;
      phone.unmount();
      mockWidth = TABLET_MIN_WIDTH + 200;
      const tablet = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      const tabletSize = StyleSheet.flatten(
        tablet.getByText('Road trips are better together').props.style,
      ).fontSize;
      expect(tabletSize).toBeGreaterThan(phoneSize);
    });

    it('keeps the phone layout: the subtitle stays under the van row', () => {
      const { queryByTestId, getByTestId, getByText } = render(
        <UrbaniaBanner onBookNow={jest.fn()} />,
      );
      expect(queryByTestId('urbania-banner-wide')).toBeNull();
      expect(getByText('Pet-friendly Urbania from Gurugram')).toBeTruthy();
      expect(getByTestId('urbania-van-scene')).toBeTruthy();
    });

    it('leaves the van the same size on a phone', () => {
      const { getByTestId } = render(<UrbaniaBanner onBookNow={jest.fn()} />);
      const plain = render(<UrbaniaVanScene />);
      expect(StyleSheet.flatten(getByTestId('urbania-van').props.style).width).toBe(
        StyleSheet.flatten(plain.getByTestId('urbania-van').props.style).width,
      );
    });
  });
});
