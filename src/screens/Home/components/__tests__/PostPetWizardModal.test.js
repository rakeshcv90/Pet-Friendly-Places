import React from 'react';
import { render as rtlRender, fireEvent } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PostPetWizardModal } from '../PostPetWizardModal';
import { useStore } from '../../../../store';

const render = ui =>
  rtlRender(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

const colorOf = node =>
  Object.assign({}, ...[].concat(node.props.style).flat(Infinity).filter(Boolean)).color;

describe('PostPetWizardModal step 1', () => {
  afterEach(() => useStore.setState({ isDarkMode: false }));

  it.each([
    ['I found a pet', 'found'],
    ['I lost my pet', 'lost'],
  ])('keeps the selected "%s" label readable on the light card', label => {
    useStore.setState({ isDarkMode: false });
    const { getByText } = render(
      <PostPetWizardModal visible onClose={jest.fn()} initialType="lost" defaultLocation="Delhi" />,
    );
    fireEvent.press(getByText(label));
    expect(colorOf(getByText(label))).not.toBe('#FFFFFF');
  });

  it('keeps the selected label white on the dark card in dark mode', () => {
    useStore.setState({ isDarkMode: true });
    const { getByText } = render(
      <PostPetWizardModal visible onClose={jest.fn()} initialType="found" defaultLocation="Delhi" />,
    );
    expect(colorOf(getByText('I found a pet'))).toBe('#FFFFFF');
  });

  it('selects the rehoming card when opened for adoption', () => {
    useStore.setState({ isDarkMode: false });
    const { getByText } = render(
      <PostPetWizardModal visible onClose={jest.fn()} initialType="adopt" defaultLocation="Delhi" />,
    );
    // Only the selected card gets the active (non-default) label colour
    expect(colorOf(getByText("I'm rehoming or shelter"))).toBe('#1F1147');
    expect(colorOf(getByText('I lost my pet'))).not.toBe('#1F1147');
  });
});
