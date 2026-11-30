import { render, screen } from '@testing-library/react';
import { MacroProgress } from './MacroProgress';
import { mealSchema } from './schemas';

describe('MacroProgress', () => {
  it('shows progress against the goal', () => {
    render(<MacroProgress label="Protein" value={60} goal={120} />);
    expect(screen.getByText('60 / 120 g')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Protein: 50% of goal' })).toBeInTheDocument();
  });

  it('warns when the goal is exceeded', () => {
    render(<MacroProgress label="Fat" value={90} goal={70} />);
    expect(screen.getByText(/over goal/)).toBeInTheDocument();
  });
});

describe('mealSchema', () => {
  const base = {
    mealType: 'lunch',
    name: 'Bowl',
    calories: '500',
    protein: '30',
    carbs: '',
    fat: '10,5',
  };

  it('parses text inputs into numbers', () => {
    expect(mealSchema.parse(base)).toEqual({
      mealType: 'lunch',
      name: 'Bowl',
      calories: 500,
      protein: 30,
      carbs: 0,
      fat: 10.5,
    });
  });

  it('requires calories and rejects invalid numbers', () => {
    const result = mealSchema.safeParse({ ...base, calories: '', protein: 'abc' });
    expect(result.success).toBe(false);
    const messages = result.error?.flatten().fieldErrors;
    expect(messages?.calories).toContain('Required');
    expect(messages?.protein).toContain('Enter a number');
  });
});
