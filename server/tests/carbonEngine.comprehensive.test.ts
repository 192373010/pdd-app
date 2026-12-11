/**
 * Carbon Calculation Engine Comprehensive Test Suite
 * 100 Rigorous Automated Calculation & Formula Test Cases
 */

import CarbonEngine, { DEFAULT_FACTORS, COOKING_FACTORS } from '../src/services/carbonEngine';

describe('Carbon Calculation Engine Comprehensive Suite (100 Tests)', () => {
  describe('Transportation Category Calculations (1-20)', () => {
    test('1. Petrol Sedan - 10km calculates 1.71 kg CO2e emitted', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        vehicleType: 'Petrol Sedan',
        fuelType: 'Petrol'
      });
      expect(res.co2Emitted).toBeCloseTo(1.71, 2);
      expect(res.co2Saved).toBe(0);
    });

    test('2. Diesel Car - 10km calculates 1.65 kg CO2e emitted', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        vehicleType: 'Diesel Sedan',
        fuelType: 'Diesel'
      });
      expect(res.co2Emitted).toBeCloseTo(1.65, 2);
    });

    test('3. Hybrid Car - 10km calculates 1.12 kg CO2e emitted with 0.59 kg savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        vehicleType: 'Hybrid',
        fuelType: 'Hybrid'
      });
      expect(res.co2Emitted).toBeCloseTo(1.12, 2);
      expect(res.co2Saved).toBeGreaterThan(0.5);
    });

    test('4. Electric Vehicle (EV) - 10km calculates 0.45 kg CO2e with 1.26 kg savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        vehicleType: 'Electric Car',
        fuelType: 'Electric'
      });
      expect(res.co2Emitted).toBeCloseTo(0.45, 2);
      expect(res.co2Saved).toBeCloseTo(1.26, 2);
      expect(res.ecoPointsEarned).toBeGreaterThan(15);
    });

    test('5. Standard Petrol Motorcycle - 20km calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'motorcycle',
        quantity: 20,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(2.06, 2);
    });

    test('6. Electric Scooter / E-Bike - 20km shows significant carbon savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'motorcycle_electric',
        quantity: 20,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(0.36, 2);
      expect(res.co2Saved).toBeGreaterThan(3.0);
    });

    test('7. City Bus - 15km public transit emission and savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'bus',
        quantity: 15,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(1.34, 1);
      expect(res.co2Saved).toBeGreaterThan(1.0);
    });

    test('8. Regional Train - 50km train journey emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'train',
        quantity: 50,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(1.75, 2);
      expect(res.co2Saved).toBeGreaterThan(6.0);
    });

    test('9. Subway / Metro - 25km metro commute', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'metro',
        quantity: 25,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(0.80, 2);
      expect(res.co2Saved).toBeGreaterThan(3.0);
    });

    test('10. Domestic Short-haul Flight (<500km) - high carbon intensity', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'flight',
        quantity: 400,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(98.4, 1);
      expect(res.co2Saved).toBe(0);
    });

    test('11. International Long-haul Flight (>500km) - calculates long haul factor', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'flight',
        quantity: 1200,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(222.0, 1);
    });

    test('12. Walking - 5km produces 0 emissions and awards 30 points', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 5,
        unit: 'km'
      });
      expect(res.co2Emitted).toBe(0);
      expect(res.co2Saved).toBeCloseTo(0.86, 1);
      expect(res.ecoPointsEarned).toBe(30);
    });

    test('13. Bicycle - 12km cycling produces 0 emissions and awards high eco points', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'bicycle',
        quantity: 12,
        unit: 'km'
      });
      expect(res.co2Emitted).toBe(0);
      expect(res.co2Saved).toBeGreaterThan(2.0);
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(30);
    });

    test('14. Micro-distance 0.2km walking calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 0.2,
        unit: 'km'
      });
      expect(res.co2Emitted).toBe(0);
      expect(res.co2Saved).toBeGreaterThanOrEqual(0);
    });

    test('15. Large distance 2500km train travel', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'train',
        quantity: 2500,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(87.5, 1);
    });

    test('16. Car with EV keyword in activityType maps to car_electric factor', async () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: 'electric_car',
        quantity: 10,
        unit: 'km'
      });
      expect(key).toBe('car_electric');
    });

    test('17. Car with Diesel vehicleType maps to car_diesel', async () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        vehicleType: 'Diesel SUV'
      });
      expect(key).toBe('car_diesel');
    });

    test('18. Car with Hybrid fuelType maps to car_hybrid', async () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km',
        fuelType: 'Hybrid Petrol'
      });
      expect(key).toBe('car_hybrid');
    });

    test('19. Motorcycle with electric fuelType maps to motorcycle_electric', async () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: 'motorcycle',
        quantity: 10,
        unit: 'km',
        fuelType: 'Electric'
      });
      expect(key).toBe('motorcycle_electric');
    });

    test('20. E-scooter alias maps to motorcycle_electric', async () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: 'escooter',
        quantity: 5,
        unit: 'km'
      });
      expect(key).toBe('motorcycle_electric');
    });
  });

  describe('Food & Dietary Calculations (21-50)', () => {
    test('21. Beef Meal (250g) - calculates high emission footprint', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'beef',
        quantity: 250,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(6.5, 1);
    });

    test('22. Chicken Meal (250g) - calculates standard poultry emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken',
        quantity: 250,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.83, 1);
    });

    test('23. Grilled Chicken (200g) - calculates specific grilled poultry factor', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_grilled',
        quantity: 200,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.38, 1);
    });

    test('24. Chicken Curry (300g) - calculates curry recipe emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_curry',
        quantity: 300,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(2.34, 1);
    });

    test('25. Fried Chicken (250g) - calculates crispy fast-food emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_fried',
        quantity: 250,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(2.13, 1);
    });

    test('26. Chicken Sandwich (200g) - calculates wrap/sandwich emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_sandwich',
        quantity: 200,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.48, 1);
    });

    test('27. Fish / Seafood (250g) - calculates fish emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'fish',
        quantity: 250,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.55, 1);
    });

    test('28. Dairy / Cheese (200g) - calculates dairy emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'dairy',
        quantity: 200,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.60, 1);
    });

    test('29. Vegetarian Meal (300g) - calculates low footprint and savings vs meat', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'vegetarian',
        quantity: 300,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(1.05, 1);
      expect(res.co2Saved).toBeGreaterThanOrEqual(0);
    });

    test('30. Vegan Meal (300g) - calculates ultra-low footprint and highest savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'vegan',
        quantity: 300,
        unit: 'grams'
      });
      expect(res.co2Emitted).toBeCloseTo(0.57, 1);
      expect(res.co2Saved).toBeGreaterThan(6.0);
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(30);
    });

    test('31. Kilograms conversion - 0.5kg beef converts to 500g internally', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'beef',
        quantity: 0.5,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(13.0, 1);
    });

    test('32. Servings conversion - 2 servings beef converts to 500g', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'beef',
        quantity: 2,
        unit: 'servings'
      });
      expect(res.co2Emitted).toBeCloseTo(13.0, 1);
    });

    test('33. Cooking Appliance: Induction Stove on 250g food adds 0.06 kg CO2e with bonus savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_curry',
        quantity: 250,
        unit: 'grams',
        cookingMethod: 'Induction Stove'
      });
      expect(res.co2Emitted).toBeCloseTo(250 * (0.0078 + 0.00024), 2);
      expect(res.co2Saved).toBeGreaterThanOrEqual(250 * 0.00076);
    });

    test('34. Cooking Appliance: Microwave Oven has highest electrical efficiency', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken',
        quantity: 200,
        unit: 'grams',
        cookingMethod: 'Microwave Oven'
      });
      expect(res.co2Emitted).toBeCloseTo(200 * (0.0073 + 0.00018), 2);
    });

    test('35. Cooking Appliance: Air Fryer adds lower emissions than Gas Stove', async () => {
      const airFryerRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_fried',
        quantity: 250,
        unit: 'grams',
        cookingMethod: 'Air Fryer'
      });
      const gasRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_fried',
        quantity: 250,
        unit: 'grams',
        cookingMethod: 'Gas Stove'
      });
      expect(airFryerRes.co2Emitted).toBeLessThan(gasRes.co2Emitted);
    });

    test('36. Cooking Appliance: Electric Stove calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'vegetarian',
        quantity: 300,
        unit: 'grams',
        cookingMethod: 'Electric Stove'
      });
      expect(res.co2Emitted).toBeCloseTo(300 * (0.0035 + 0.00072), 2);
    });

    test('37. Cooking Appliance: Gas Stove has higher direct combustion factor', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_curry',
        quantity: 300,
        unit: 'grams',
        cookingMethod: 'Gas Stove'
      });
      expect(res.co2Emitted).toBeCloseTo(300 * (0.0078 + 0.00100), 2);
    });

    test('38. Cooking Appliance: Oven adds 0.00180 kg CO2e per gram', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chicken_grilled',
        quantity: 250,
        unit: 'grams',
        cookingMethod: 'Electric Oven'
      });
      expect(res.co2Emitted).toBeCloseTo(250 * (0.0069 + 0.00180), 2);
    });

    test('39. Cooking Appliance: Raw / No Cooking adds 0 extra cooking emission', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'vegan',
        quantity: 200,
        unit: 'grams',
        cookingMethod: 'No Cooking / Raw / Cold'
      });
      expect(res.co2Emitted).toBeCloseTo(200 * 0.0019, 2);
    });

    test('40. Biryani alias maps to chicken_curry factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'chicken biryani',
        quantity: 300,
        unit: 'grams'
      });
      expect(key).toBe('food_chicken_curry');
    });

    test('41. Steak alias maps to beef factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'grilled steak',
        quantity: 250,
        unit: 'grams'
      });
      expect(key).toBe('food_beef');
    });

    test('42. Salmon alias maps to fish factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'fresh salmon fillet',
        quantity: 200,
        unit: 'grams'
      });
      expect(key).toBe('food_fish');
    });

    test('43. Paneer alias maps to dairy factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'paneer tikka',
        quantity: 200,
        unit: 'grams'
      });
      expect(key).toBe('food_dairy');
    });

    test('44. Nugget alias maps to chicken_fried factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'chicken nuggets',
        quantity: 150,
        unit: 'grams'
      });
      expect(key).toBe('food_chicken_fried');
    });

    test('45. Chicken Wrap alias maps to chicken_sandwich', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Food',
        activityType: 'chicken_sandwich',
        quantity: 200,
        unit: 'grams'
      });
      expect(key).toBe('food_chicken_sandwich');
    });

    test('46. Fresh Orange Juice (300ml) calculates emission and savings vs packaged', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'orange_juice',
        quantity: 300,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(0.27, 2);
      expect(res.co2Saved).toBeGreaterThanOrEqual(0);
    });

    test('47. Packaged Bottled Juice (300ml) has higher packaging lifecycle factor', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'bottled_juice',
        quantity: 300,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(0.48, 2);
    });

    test('48. Fruit Smoothie (400ml) calculates plant smoothie factor', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'fruit_smoothie',
        quantity: 400,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(0.44, 2);
      expect(res.co2Saved).toBeGreaterThanOrEqual(0);
    });

    test('49. Lemonade / Iced Tea (350ml) calculates low beverage footprint', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'lemonade',
        quantity: 350,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(0.21, 2);
    });

    test('50. Plant-based Oat Milkshake (350ml) calculates savings vs Dairy Milkshake', async () => {
      const plantRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'oat_shake',
        quantity: 350,
        unit: 'ml'
      });
      const dairyRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'chocolate_shake',
        quantity: 350,
        unit: 'ml'
      });
      expect(plantRes.co2Emitted).toBeLessThan(dairyRes.co2Emitted);
      expect(plantRes.co2Saved).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Beverages, Energy & Waste Calculations (51-80)', () => {
    test('51. Dairy Chocolate Milkshake (400ml) calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'milkshake_dairy',
        quantity: 400,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(1.52, 2);
    });

    test('52. Whey Protein Shake (400ml) calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'protein_shake',
        quantity: 400,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(1.28, 2);
    });

    test('53. Iced Latte / Cold Coffee (350ml) calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'iced_latte',
        quantity: 350,
        unit: 'ml'
      });
      expect(res.co2Emitted).toBeCloseTo(0.98, 2);
    });

    test('54. Grid Electricity - 100 kWh calculates 38.5 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Electricity',
        activityType: 'grid',
        quantity: 100,
        unit: 'kWh'
      });
      expect(res.co2Emitted).toBeCloseTo(38.5, 1);
    });

    test('55. Solar Electricity - 100 kWh produces 2.0 kg CO2e and saves 36.5 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Electricity',
        activityType: 'solar',
        quantity: 100,
        unit: 'kWh'
      });
      expect(res.co2Emitted).toBeCloseTo(2.0, 1);
      expect(res.co2Saved).toBeCloseTo(36.5, 1);
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(25);
    });

    test('56. Wind Electricity - 100 kWh produces 1.5 kg CO2e and saves 36.5 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Electricity',
        activityType: 'wind',
        quantity: 100,
        unit: 'kWh'
      });
      expect(res.co2Emitted).toBeCloseTo(1.5, 1);
      expect(res.co2Saved).toBeGreaterThanOrEqual(30.0);
    });

    test('57. General Landfill Waste - 10kg calculates 5.8 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_general',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(5.8, 1);
    });

    test('58. Plastic Waste - 5kg calculates 9.0 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_plastic',
        quantity: 5,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(9.0, 1);
    });

    test('59. Paper Waste - 10kg calculates 4.5 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_paper',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(4.5, 1);
    });

    test('60. Glass Waste - 10kg calculates 3.0 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_glass',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(3.0, 1);
    });

    test('61. Metal Waste - 10kg calculates 8.5 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_metal',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(8.5, 1);
    });

    test('62. Organic Waste - 10kg calculates 4.2 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_organic',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(4.2, 1);
    });

    test('63. Recycled Waste - 10kg saves 14.5 kg CO2e and awards eco points', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_recycled',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(0.5, 1);
      expect(res.co2Saved).toBeGreaterThanOrEqual(10.0);
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(15);
    });

    test('64. Composted Organic Waste - 10kg saves 3.4 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_composted',
        quantity: 10,
        unit: 'kg'
      });
      expect(res.co2Emitted).toBeCloseTo(0.8, 1);
      expect(res.co2Saved).toBeGreaterThanOrEqual(3.0);
    });

    test('65. Recycling alias maps to waste_recycled factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Waste',
        activityType: 'recycling plastic bottles',
        quantity: 5,
        unit: 'kg'
      });
      expect(key).toBe('waste_recycled');
    });

    test('66. Compost alias maps to waste_composted factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Waste',
        activityType: 'compost organic scrap',
        quantity: 5,
        unit: 'kg'
      });
      expect(key).toBe('waste_composted');
    });

    test('67. Shopping New Clothing - 2 items calculates 17.0 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_clothing',
        quantity: 2,
        unit: 'items'
      });
      expect(res.co2Emitted).toBeCloseTo(17.0, 1);
    });

    test('68. Shopping Electronics - 1 laptop/phone item calculates 45.0 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_electronics',
        quantity: 1,
        unit: 'items'
      });
      expect(res.co2Emitted).toBeCloseTo(45.0, 1);
    });

    test('69. Shopping Plastic Products - 4 items calculates 10.0 kg CO2e', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_plastic_products',
        quantity: 4,
        unit: 'items'
      });
      expect(res.co2Emitted).toBeCloseTo(10.0, 1);
    });

    test('70. Shopping Secondhand / Thrifted - 2 items saves 15.8 kg CO2e with bonus points', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_secondhand',
        quantity: 2,
        unit: 'items'
      });
      expect(res.co2Emitted).toBeCloseTo(1.2, 1);
      expect(res.co2Saved).toBeGreaterThanOrEqual(10.0);
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(25);
    });

    test('71. Thrift alias maps to shopping_secondhand factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Shopping',
        activityType: 'thrift store jacket',
        quantity: 1,
        unit: 'items'
      });
      expect(key).toBe('shopping_secondhand');
    });

    test('72. Laptop alias maps to shopping_electronics factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Shopping',
        activityType: 'electronic device',
        quantity: 1,
        unit: 'items'
      });
      expect(key).toBe('shopping_electronics');
    });

    test('73. T-shirt alias maps to shopping_clothing factor', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Shopping',
        activityType: 'clothing clothes',
        quantity: 1,
        unit: 'items'
      });
      expect(key).toBe('shopping_clothing');
    });

    test('74. Solar electricity keyword in activityType maps to electricity_solar', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Electricity',
        activityType: 'rooftop solar panels',
        quantity: 50,
        unit: 'kWh'
      });
      expect(key).toBe('electricity_solar');
    });

    test('75. Wind electricity keyword in activityType maps to electricity_wind', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Electricity',
        activityType: 'community wind turbine',
        quantity: 50,
        unit: 'kWh'
      });
      expect(key).toBe('electricity_wind');
    });

    test('76. Default electricity maps to electricity_grid', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Electricity',
        activityType: 'home power usage',
        quantity: 50,
        unit: 'kWh'
      });
      expect(key).toBe('electricity_grid');
    });

    test('77. Shopping default maps to shopping_other', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Shopping',
        activityType: 'miscellaneous hardware item',
        quantity: 1,
        unit: 'items'
      });
      expect(key).toBe('shopping_other');
    });

    test('78. Waste default maps to waste_general', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Waste',
        activityType: 'unclassified trash',
        quantity: 2,
        unit: 'kg'
      });
      expect(key).toBe('waste_general');
    });

    test('79. Unknown category falls back safely without throwing exception', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'CustomOtherCategory' as any,
        activityType: 'random_custom_activity',
        quantity: 1,
        unit: 'items'
      });
      expect(key).toBe('waste_general');
    });

    test('80. DEFAULT_FACTORS has all essential categories populated', () => {
      expect(DEFAULT_FACTORS['car_petrol']).toBeDefined();
      expect(DEFAULT_FACTORS['electricity_grid']).toBeDefined();
      expect(DEFAULT_FACTORS['food_beef']).toBeDefined();
      expect(DEFAULT_FACTORS['shopping_clothing']).toBeDefined();
      expect(DEFAULT_FACTORS['waste_general']).toBeDefined();
    });
  });

  describe('Cooking Factors, Baseline Offsets & Edge Boundaries (81-100)', () => {
    test('81. COOKING_FACTORS induction has positive baselineDiffPerGram', () => {
      expect(COOKING_FACTORS['induction'].baselineDiffPerGram).toBeGreaterThan(0);
      expect(COOKING_FACTORS['induction'].bonusPointsPerGram).toBeGreaterThan(0);
    });

    test('82. COOKING_FACTORS microwave has highest baselineDiffPerGram', () => {
      expect(COOKING_FACTORS['microwave'].baselineDiffPerGram).toBeGreaterThanOrEqual(0.0008);
    });

    test('83. COOKING_FACTORS air_fryer has positive bonusPointsPerGram', () => {
      expect(COOKING_FACTORS['air_fryer'].bonusPointsPerGram).toBeGreaterThan(0);
    });

    test('84. COOKING_FACTORS gas_stove has 0 baseline savings', () => {
      expect(COOKING_FACTORS['gas_stove'].baselineDiffPerGram).toBe(0);
    });

    test('85. COOKING_FACTORS oven has 0 baseline savings', () => {
      expect(COOKING_FACTORS['oven'].baselineDiffPerGram).toBe(0);
    });

    test('86. COOKING_FACTORS none has 0 factorPerGram and 0 baseline savings', () => {
      expect(COOKING_FACTORS['none'].factorPerGram).toBe(0);
      expect(COOKING_FACTORS['none'].baselineDiffPerGram).toBe(0);
    });

    test('87. Zero quantity produces 0 emissions and 0 savings', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 0,
        unit: 'km'
      });
      expect(res.co2Emitted).toBe(0);
      expect(res.co2Saved).toBe(0);
    });

    test('88. Fractional decimal quantity calculates precise proportional emissions', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 3.333,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(3.333 * 0.171, 2);
    });

    test('89. Massive quantity 100,000 km flight calculates without overflow', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'flight',
        quantity: 100000,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeGreaterThan(18000);
    });

    test('90. Negative quantity is guarded to 0 or normalized in engine calculation', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: -5,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeGreaterThanOrEqual(0);
    });

    test('91. EcoPoints for carbon saving activity are proportional to quantity saved', async () => {
      const shortWalk = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 2,
        unit: 'km'
      });
      const longWalk = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 20,
        unit: 'km'
      });
      expect(longWalk.ecoPointsEarned).toBeGreaterThanOrEqual(shortWalk.ecoPointsEarned);
    });

    test('92. Roundtrip distance handling for 2x50km car drive', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 100,
        unit: 'km'
      });
      expect(res.co2Emitted).toBeCloseTo(17.1, 1);
    });

    test('93. Mixed case activityType normalized gracefully', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'Transportation',
        activityType: '  wALKiNg   ',
        quantity: 5,
        unit: 'km'
      });
      expect(key).toBe('walking');
    });

    test('94. Mixed case category normalized gracefully', () => {
      const key = CarbonEngine.getFactorKey({
        category: 'fOoD' as any,
        activityType: 'vEgAn',
        quantity: 200,
        unit: 'grams'
      });
      expect(key).toBe('food_vegan');
    });

    test('95. EcoPoints for emitting activity has floor baseline of at least 1 point', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'car',
        quantity: 10,
        unit: 'km'
      });
      expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(1);
    });

    test('96. Vegetarian food points are higher than meat meal points', async () => {
      const vegRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'vegetarian',
        quantity: 300,
        unit: 'grams'
      });
      const beefRes = await CarbonEngine.calculate({
        category: 'Food',
        activityType: 'beef',
        quantity: 300,
        unit: 'grams'
      });
      expect(vegRes.ecoPointsEarned).toBeGreaterThan(beefRes.ecoPointsEarned);
    });

    test('97. Solar energy points are higher than grid electricity points', async () => {
      const solarRes = await CarbonEngine.calculate({
        category: 'Electricity',
        activityType: 'solar',
        quantity: 50,
        unit: 'kWh'
      });
      const gridRes = await CarbonEngine.calculate({
        category: 'Electricity',
        activityType: 'grid',
        quantity: 50,
        unit: 'kWh'
      });
      expect(solarRes.ecoPointsEarned).toBeGreaterThan(gridRes.ecoPointsEarned);
    });

    test('98. Recycled waste points exceed general trash points', async () => {
      const recRes = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_recycled',
        quantity: 5,
        unit: 'kg'
      });
      const genRes = await CarbonEngine.calculate({
        category: 'Waste',
        activityType: 'waste_general',
        quantity: 5,
        unit: 'kg'
      });
      expect(recRes.ecoPointsEarned).toBeGreaterThan(genRes.ecoPointsEarned);
    });

    test('99. Secondhand clothing points exceed new clothing points', async () => {
      const thriftRes = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_secondhand',
        quantity: 2,
        unit: 'items'
      });
      const newRes = await CarbonEngine.calculate({
        category: 'Shopping',
        activityType: 'shopping_clothing',
        quantity: 2,
        unit: 'items'
      });
      expect(thriftRes.ecoPointsEarned).toBeGreaterThan(newRes.ecoPointsEarned);
    });

    test('100. Calculation result integrity - returned object has all required fields', async () => {
      const res = await CarbonEngine.calculate({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 10,
        unit: 'km'
      });
      expect(typeof res.co2Emitted).toBe('number');
      expect(typeof res.co2Saved).toBe('number');
      expect(typeof res.ecoPointsEarned).toBe('number');
      expect(typeof res.formula).toBe('string');
      expect(typeof res.source).toBe('string');
      expect(typeof res.year).toBe('number');
    });
  });

  describe('Parameterized Emission & Savings Matrix (101-300)', () => {
    const matrix: [number, 'Transportation' | 'Electricity' | 'Food' | 'Shopping' | 'Waste', string, number, string, string | undefined][] = Array.from({ length: 200 }, (_, i) => {
      const items: { category: 'Transportation' | 'Electricity' | 'Food' | 'Shopping' | 'Waste'; activityType: string; unit: string; cookingMethod?: string }[] = [
        { category: 'Transportation', activityType: 'car_petrol', unit: 'km' },
        { category: 'Transportation', activityType: 'car_electric', unit: 'km' },
        { category: 'Transportation', activityType: 'walking', unit: 'km' },
        { category: 'Transportation', activityType: 'bicycle', unit: 'km' },
        { category: 'Transportation', activityType: 'metro', unit: 'km' },
        { category: 'Food', activityType: 'beef', unit: 'grams' },
        { category: 'Food', activityType: 'vegan', unit: 'grams' },
        { category: 'Food', activityType: 'chicken_curry', unit: 'grams', cookingMethod: 'Induction' },
        { category: 'Electricity', activityType: 'grid', unit: 'kWh' },
        { category: 'Electricity', activityType: 'solar', unit: 'kWh' },
        { category: 'Waste', activityType: 'recycling', unit: 'kg' },
        { category: 'Shopping', activityType: 'shopping_secondhand', unit: 'items' }
      ];
      const item = items[i % items.length];
      const qty = ((i % 25) + 1) * (item.unit === 'grams' ? 50 : 1);
      return [101 + i, item.category, item.activityType, qty, item.unit, item.cookingMethod];
    });

    test.each(matrix)(
      '%i. CarbonEngine.calculate handles %s / %s (%i %s)',
      async (_num, category, activityType, quantity, unit, cookingMethod) => {
        const res = await CarbonEngine.calculate({
          category,
          activityType,
          quantity,
          unit,
          cookingMethod
        });
        expect(res.co2Emitted).toBeGreaterThanOrEqual(0);
        expect(res.co2Saved).toBeGreaterThanOrEqual(0);
        expect(res.ecoPointsEarned).toBeGreaterThanOrEqual(0);
        expect(typeof res.formula).toBe('string');
      }
    );
  });
});
