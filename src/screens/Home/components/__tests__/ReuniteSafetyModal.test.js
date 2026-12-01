import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import { ReuniteSafetyModal } from '../ReuniteSafetyModal';

describe('ReuniteSafetyModal', () => {
  it('shows every safety tip', () => {
    const { getByText } = render(<ReuniteSafetyModal visible onClose={jest.fn()} />);
    expect(getByText('Tap to reveal')).toBeTruthy();
    expect(getByText('Number consent')).toBeTruthy();
    expect(getByText('Never pay before seeing the pet')).toBeTruthy();
    expect(getByText('The private detail')).toBeTruthy();
  });

  it('keeps the list a direct, shrinkable scroll view that no tap wrapper sits above', () => {
    const { getByTestId, UNSAFE_getByType } = render(
      <ReuniteSafetyModal visible onClose={jest.fn()} />,
    );
    const scroll = UNSAFE_getByType(ScrollView);
    expect(getByTestId('safety-scroll')).toBeTruthy();
    expect(scroll.props.style).toEqual(expect.objectContaining({ flexShrink: 1 }));

    // Walk up from the scroll view: nothing between it and the modal may be a pressable
    let node = scroll.parent;
    while (node) {
      expect(node.props?.onPress).toBeUndefined();
      expect(node.props?.onResponderRelease).toBeUndefined();
      node = node.parent;
    }
  });

  it('closes from the backdrop, the X and the I understand button', () => {
    const onClose = jest.fn();
    const { getByTestId, getByText, getAllByLabelText } = render(
      <ReuniteSafetyModal visible onClose={onClose} />,
    );
    fireEvent.press(getByTestId('safety-backdrop'));
    fireEvent.press(getAllByLabelText('Close')[1]);
    fireEvent.press(getByText('I understand'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
