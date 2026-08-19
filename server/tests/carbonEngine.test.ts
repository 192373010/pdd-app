import CarbonEngine from '../src/services/carbonEngine';
import GamificationEngine from '../src/services/gamificationEngine';

describe('Carbon Calculation Engine & Gamification', () => {
  test('calculates petrol car emissions accurately', async () => {
    const res = await CarbonEngine.calculate({
      category: 'Transportation',
      activityType: 'car',
      quantity: 10,
      unit: 'km',
      vehicleType: 'Petrol Sedan',
      fuelType: 'Petrol'
    });

    expect(res.co2Emitted).toBeCloseTo(1.71, 1);
    expect(res.co2Saved).toBe(0);
    expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(1);
  });

  test('calculates walking savings and points', async () => {
    const res = await CarbonEngine.calculate({
      category: 'Transportation',
      activityType: 'walking',
      quantity: 5,
      unit: 'km'
    });

    expect(res.co2Emitted).toBe(0);
    expect(res.co2Saved).toBeGreaterThan(0);
    expect(res.ecoPointsEarned).toBe(30);
  });

  test('calculates vegan food carbon savings and high eco points for grams', async () => {
    const res = await CarbonEngine.calculate({
      category: 'Food',
      activityType: 'vegan',
      quantity: 250,
      unit: 'grams'
    });

    expect(res.co2Emitted).toBeCloseTo(0.48, 1);
    expect(res.co2Saved).toBeGreaterThan(5.0);
    expect(res.ecoPointsEarned).toBe(30);
  });

  test('calculates cooking method differences between Induction and Gas', async () => {
    const inductionRes = await CarbonEngine.calculate({
      category: 'Food',
      activityType: 'chicken_curry',
      quantity: 250,
      unit: 'grams',
      cookingMethod: 'Induction Stove'
    });

    const gasRes = await CarbonEngine.calculate({
      category: 'Food',
      activityType: 'chicken_curry',
      quantity: 250,
      unit: 'grams',
      cookingMethod: 'Gas Stove'
    });

    expect(inductionRes.co2Emitted).toBeLessThan(gasRes.co2Emitted);
    expect(inductionRes.co2Saved).toBeGreaterThan(gasRes.co2Saved);
    expect(inductionRes.ecoPointsEarned).toBeGreaterThanOrEqual(gasRes.ecoPointsEarned);
  });

  test('calculates recycling carbon savings', async () => {
    const res = await CarbonEngine.calculate({
      category: 'Waste',
      activityType: 'waste_recycled',
      quantity: 4,
      unit: 'kg'
    });

    expect(res.co2Emitted).toBe(0.2);
    expect(res.co2Saved).toBe(6.0);
    expect(res.ecoPointsEarned).toBe(40);
  });

  test('determines correct level from point boundaries', () => {
    expect(GamificationEngine.getLevelInfo(50).level).toBe('Seed');
    expect(GamificationEngine.getLevelInfo(250).level).toBe('Sprout');
    expect(GamificationEngine.getLevelInfo(750).level).toBe('Eco Explorer');
    expect(GamificationEngine.getLevelInfo(1240).level).toBe('Green Guardian');
    expect(GamificationEngine.getLevelInfo(3000).level).toBe('Earth Champion');
    expect(GamificationEngine.getLevelInfo(6000).level).toBe('Planet Protector');
  });
});
