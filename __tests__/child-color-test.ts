import { darkChildColors, lightChildColors } from '@/constants/theme';
import { childColor } from '@/utils/child-color';

describe('childColor', () => {
  it('gives the first child the first color', () => {
    expect(childColor(1, false)).toBe(lightChildColors[0]);
  });

  it('gives consecutive children different colors', () => {
    expect(childColor(2, false)).not.toEqual(childColor(1, false));
  });

  it('always gives the same child the same color', () => {
    expect(childColor(4, false)).toBe(childColor(4, false));
  });

  it('starts the palette again after the last color', () => {
    expect(childColor(lightChildColors.length + 1, false)).toBe(lightChildColors[0]);
  });

  it('uses the dark palette in dark mode, same position', () => {
    expect(childColor(3, true)).toBe(darkChildColors[2]);
  });

  it('keeps both palettes the same length', () => {
    expect(darkChildColors).toHaveLength(lightChildColors.length);
  });
});
