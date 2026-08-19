import prisma from '../utils/db';
import { ActivityInput, CalculationResult } from '../types';

// Baseline reference emission factors (fallback when DB is initialising)
export const DEFAULT_FACTORS: Record<string, { factor: number; unit: string; source: string; year: number; baselineDiff?: number; basePoints?: number }> = {
  // Transportation (per km)
  'car_petrol': { factor: 0.171, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024 },
  'car_diesel': { factor: 0.165, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024 },
  'car_hybrid': { factor: 0.112, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024, baselineDiff: 0.059, basePoints: 10 },
  'car_electric': { factor: 0.045, unit: 'kg CO2e/km', source: 'EPA / DEFRA', year: 2024, baselineDiff: 0.126, basePoints: 20 },
  'motorcycle': { factor: 0.103, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024 },
  'motorcycle_electric': { factor: 0.018, unit: 'kg CO2e/km', source: 'DEFRA / EPA', year: 2024, baselineDiff: 0.153, basePoints: 25 },
  'bus': { factor: 0.089, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024, baselineDiff: 0.082, basePoints: 20 },
  'train': { factor: 0.035, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024, baselineDiff: 0.136, basePoints: 25 },
  'metro': { factor: 0.032, unit: 'kg CO2e/km', source: 'DEFRA', year: 2024, baselineDiff: 0.139, basePoints: 25 },
  'flight_domestic': { factor: 0.246, unit: 'kg CO2e/km', source: 'IPCC / DEFRA', year: 2024 },
  'flight_international': { factor: 0.185, unit: 'kg CO2e/km', source: 'IPCC / DEFRA', year: 2024 },
  'bicycle': { factor: 0.0, unit: 'kg CO2e/km', source: 'IPCC / DEFRA', year: 2024, baselineDiff: 0.171, basePoints: 30 },
  'walking': { factor: 0.0, unit: 'kg CO2e/km', source: 'IPCC / DEFRA', year: 2024, baselineDiff: 0.171, basePoints: 30 },

  // Electricity (per kWh)
  'electricity_grid': { factor: 0.385, unit: 'kg CO2e/kWh', source: 'EPA eGRID', year: 2024 },
  'electricity_solar': { factor: 0.020, unit: 'kg CO2e/kWh', source: 'NREL', year: 2024, baselineDiff: 0.365, basePoints: 25 },
  'electricity_wind': { factor: 0.015, unit: 'kg CO2e/kWh', source: 'NREL', year: 2024, baselineDiff: 0.370, basePoints: 25 },

  // Food & Meals (per gram / g)
  'food_beef': { factor: 0.026, unit: 'kg CO2e/g', source: 'Our World in Data / Poore & Nemecek', year: 2023 },
  'food_chicken': { factor: 0.0073, unit: 'kg CO2e/g', source: 'Our World in Data', year: 2023 },
  'food_chicken_grilled': { factor: 0.0069, unit: 'kg CO2e/g', source: 'DEFRA / Our World in Data', year: 2023 },
  'food_chicken_curry': { factor: 0.0078, unit: 'kg CO2e/g', source: 'DEFRA / LCA Studies', year: 2023 },
  'food_chicken_fried': { factor: 0.0085, unit: 'kg CO2e/g', source: 'DEFRA / Fast Food LCA', year: 2023 },
  'food_chicken_sandwich': { factor: 0.0074, unit: 'kg CO2e/g', source: 'DEFRA / WRAP', year: 2023 },
  'food_fish': { factor: 0.0062, unit: 'kg CO2e/g', source: 'Our World in Data', year: 2023 },
  'food_dairy': { factor: 0.0080, unit: 'kg CO2e/g', source: 'Our World in Data', year: 2023 },
  'food_vegetarian': { factor: 0.0035, unit: 'kg CO2e/g', source: 'Our World in Data', year: 2023, baselineDiff: 0.0225, basePoints: 25 },
  'food_vegan': { factor: 0.0019, unit: 'kg CO2e/g', source: 'Our World in Data', year: 2023, baselineDiff: 0.0241, basePoints: 30 },

  // Juices & Smoothies (per ml / g)
  'food_juice_fresh': { factor: 0.0009, unit: 'kg CO2e/ml', source: 'WRAP / Agribalyse', year: 2023, baselineDiff: 0.0015, basePoints: 15 },
  'food_juice_packaged': { factor: 0.0016, unit: 'kg CO2e/ml', source: 'WRAP / Packaging LCA', year: 2023 },
  'food_smoothie_fruit': { factor: 0.0011, unit: 'kg CO2e/ml', source: 'Agribalyse / Plant LCA', year: 2023, baselineDiff: 0.0021, basePoints: 20 },
  'food_lemonade': { factor: 0.0006, unit: 'kg CO2e/ml', source: 'Agribalyse', year: 2023, baselineDiff: 0.0018, basePoints: 12 },

  // Milkshakes & Shakes (per ml / g)
  'food_milkshake_dairy': { factor: 0.0038, unit: 'kg CO2e/ml', source: 'Our World in Data / Dairy LCA', year: 2023 },
  'food_milkshake_plant': { factor: 0.0014, unit: 'kg CO2e/ml', source: 'Poore & Nemecek', year: 2023, baselineDiff: 0.0024, basePoints: 25 },
  'food_smoothie_protein': { factor: 0.0032, unit: 'kg CO2e/ml', source: 'Beverage LCA', year: 2023 },
  'food_iced_latte': { factor: 0.0028, unit: 'kg CO2e/ml', source: 'UCL Coffee Carbon Study', year: 2023 },

  // Shopping (per item)
  'shopping_clothing': { factor: 8.50, unit: 'kg CO2e/item', source: 'WRAP / Ellen MacArthur', year: 2023 },
  'shopping_electronics': { factor: 45.0, unit: 'kg CO2e/item', source: 'Apple / Dell LCA', year: 2024 },
  'shopping_plastic_products': { factor: 2.50, unit: 'kg CO2e/item', source: 'PlasticsEurope', year: 2023 },
  'shopping_secondhand': { factor: 0.60, unit: 'kg CO2e/item', source: 'WRAP', year: 2023, baselineDiff: 7.90, basePoints: 25 },
  'shopping_other': { factor: 3.00, unit: 'kg CO2e/item', source: 'General LCA', year: 2023 },

  // Waste (per kg)
  'waste_general': { factor: 0.58, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_plastic': { factor: 1.80, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_paper': { factor: 0.45, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_glass': { factor: 0.30, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_metal': { factor: 0.85, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_organic': { factor: 0.42, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024 },
  'waste_recycled': { factor: 0.05, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024, baselineDiff: 1.45, basePoints: 15 },
  'waste_composted': { factor: 0.08, unit: 'kg CO2e/kg', source: 'EPA WARM', year: 2024, baselineDiff: 0.34, basePoints: 15 }
};

// Cooking Appliance Emission Factors (per gram of food cooked, based on appliance energy lifecycle & thermal efficiency)
export const COOKING_FACTORS: Record<string, { factorPerGram: number; name: string; baselineDiffPerGram: number; bonusPointsPerGram: number }> = {
  'induction': { factorPerGram: 0.00024, name: 'Induction Stove', baselineDiffPerGram: 0.00076, bonusPointsPerGram: 0.04 },
  'microwave': { factorPerGram: 0.00018, name: 'Microwave Oven', baselineDiffPerGram: 0.00082, bonusPointsPerGram: 0.04 },
  'air_fryer': { factorPerGram: 0.00040, name: 'Air Fryer', baselineDiffPerGram: 0.00060, bonusPointsPerGram: 0.03 },
  'electric_stove': { factorPerGram: 0.00072, name: 'Electric Stove', baselineDiffPerGram: 0.00028, bonusPointsPerGram: 0.01 },
  'gas_stove': { factorPerGram: 0.00100, name: 'Gas Stove (LPG / Gas)', baselineDiffPerGram: 0.0, bonusPointsPerGram: 0.0 },
  'oven': { factorPerGram: 0.00180, name: 'Electric Oven', baselineDiffPerGram: 0.0, bonusPointsPerGram: 0.0 },
  'none': { factorPerGram: 0.00000, name: 'No Cooking / Raw / Cold', baselineDiffPerGram: 0.0, bonusPointsPerGram: 0.0 }
};

export class CarbonEngine {
  /**
   * Determine the normalized lookup key from activity details
   */
  public static getFactorKey(input: ActivityInput): string {
    const act = input.activityType.toLowerCase().trim();
    const cat = input.category.toLowerCase().trim();

    if (cat === 'transportation') {
      if (act === 'car_electric' || act.includes('electric_car') || act.includes('ev')) return 'car_electric';
      if (act === 'motorcycle_electric' || act.includes('electric_motorcycle') || act.includes('escooter') || act.includes('e_scooter') || act.includes('e_bike')) return 'motorcycle_electric';

      if (act === 'car') {
        const fuel = (input.fuelType || '').toLowerCase();
        const vehicle = (input.vehicleType || '').toLowerCase();
        if (fuel.includes('electric') || vehicle.includes('electric') || vehicle.includes('ev')) return 'car_electric';
        if (fuel.includes('hybrid') || vehicle.includes('hybrid')) return 'car_hybrid';
        if (fuel.includes('diesel') || vehicle.includes('diesel')) return 'car_diesel';
        return 'car_petrol';
      }
      if (act === 'motorcycle') {
        const fuel = (input.fuelType || '').toLowerCase();
        const vehicle = (input.vehicleType || '').toLowerCase();
        if (fuel.includes('electric') || vehicle.includes('electric') || vehicle.includes('e-scooter') || vehicle.includes('e_scooter')) return 'motorcycle_electric';
        return 'motorcycle';
      }
      if (act === 'flight') {
        return (input.quantity > 500) ? 'flight_international' : 'flight_domestic';
      }
      if (['bus', 'train', 'metro', 'bicycle', 'walking', 'motorcycle', 'motorcycle_electric', 'car_electric'].includes(act)) {
        return act;
      }
      return 'car_petrol';
    }

    if (cat === 'electricity') {
      if (act.includes('solar')) return 'electricity_solar';
      if (act.includes('wind')) return 'electricity_wind';
      return 'electricity_grid';
    }

    if (cat === 'food') {
      // Chicken & Poultry dishes
      if (act.includes('chicken_grilled') || act.includes('grilled_chicken') || act.includes('roast_chicken')) return 'food_chicken_grilled';
      if (act.includes('chicken_curry') || act.includes('curry') || act.includes('biryani') || act.includes('butter_chicken')) return 'food_chicken_curry';
      if (act.includes('chicken_fried') || act.includes('fried_chicken') || act.includes('nugget') || act.includes('tender') || act.includes('crispy')) return 'food_chicken_fried';
      if (act.includes('chicken_sandwich') || act.includes('chicken_wrap') || act.includes('chicken_burger')) return 'food_chicken_sandwich';
      if (act.includes('chicken') || act.includes('poultry')) return 'food_chicken';

      // Juices & Smoothies
      if (act.includes('juice_fresh') || act.includes('fresh_juice') || act.includes('orange_juice') || act.includes('apple_juice') || act.includes('watermelon_juice')) return 'food_juice_fresh';
      if (act.includes('juice_packaged') || act.includes('packaged_juice') || act.includes('bottled_juice') || act.includes('canned_juice')) return 'food_juice_packaged';
      if (act.includes('smoothie_fruit') || act.includes('fruit_smoothie') || act.includes('green_smoothie') || act.includes('berry_smoothie')) return 'food_smoothie_fruit';
      if (act.includes('lemonade') || act.includes('iced_tea')) return 'food_lemonade';
      if (act.includes('juice')) return 'food_juice_fresh';

      // Milkshakes & Shakes
      if (act.includes('milkshake_plant') || act.includes('plant_shake') || act.includes('vegan_shake') || act.includes('oat_shake') || act.includes('almond_shake')) return 'food_milkshake_plant';
      if (act.includes('milkshake_dairy') || act.includes('chocolate_shake') || act.includes('vanilla_shake') || act.includes('strawberry_shake') || act.includes('oreo_shake') || act.includes('milkshake')) return 'food_milkshake_dairy';
      if (act.includes('smoothie_protein') || act.includes('protein_shake') || act.includes('whey_shake')) return 'food_smoothie_protein';
      if (act.includes('iced_latte') || act.includes('frappe') || act.includes('cold_coffee') || act.includes('iced_coffee')) return 'food_iced_latte';
      if (act.includes('shake')) return 'food_milkshake_dairy';

      // General food categories
      if (act.includes('beef') || act.includes('steak') || act.includes('mutton') || act.includes('pork') || act.includes('red_meat')) return 'food_beef';
      if (act.includes('fish') || act.includes('seafood') || act.includes('salmon') || act.includes('prawn')) return 'food_fish';
      if (act.includes('dairy') || act.includes('cheese') || act.includes('paneer') || act.includes('butter')) return 'food_dairy';
      if (act.includes('vegan')) return 'food_vegan';
      if (act.includes('vegetarian')) return 'food_vegetarian';
      return 'food_chicken';
    }

    if (cat === 'shopping') {
      if (act.includes('secondhand') || act.includes('thrift')) return 'shopping_secondhand';
      if (act.includes('clothing') || act.includes('clothes')) return 'shopping_clothing';
      if (act.includes('electronic') || act.includes('device')) return 'shopping_electronics';
      if (act.includes('plastic')) return 'shopping_plastic_products';
      return 'shopping_other';
    }

    if (cat === 'waste') {
      if (act.includes('recycled') || act.includes('recycling')) return 'waste_recycled';
      if (act.includes('compost')) return 'waste_composted';
      if (act.includes('plastic')) return 'waste_plastic';
      if (act.includes('paper')) return 'waste_paper';
      if (act.includes('glass')) return 'waste_glass';
      if (act.includes('metal')) return 'waste_metal';
      if (act.includes('organic')) return 'waste_organic';
      return 'waste_general';
    }

    return 'waste_general';
  }

  /**
   * Calculate CO2e emitted, CO2e saved, and Eco Points earned
   */
  public static async calculate(input: ActivityInput): Promise<CalculationResult> {
    const factorKey = this.getFactorKey(input);
    let quantity = Math.max(0, Number(input.quantity) || 0);
    const unitLower = (input.unit || '').toLowerCase().trim();
    const cat = input.category.toLowerCase();
    const act = input.activityType.toLowerCase();

    // Normalize unit conversions
    if (cat === 'food') {
      if (unitLower === 'kg' || unitLower === 'kilogram' || unitLower === 'kilograms') {
        quantity = quantity * 1000;
      } else if (unitLower === 'l' || unitLower === 'liter' || unitLower === 'liters') {
        quantity = quantity * 1000;
      } else if (unitLower.includes('glass') || unitLower.includes('cup') || unitLower.includes('mug')) {
        quantity = quantity * 250; // standard 250ml cup/glass
      } else if (unitLower.includes('bottle')) {
        quantity = quantity * 500; // standard 500ml bottle
      } else if (unitLower.includes('can')) {
        quantity = quantity * 330; // standard 330ml can
      } else if (unitLower.includes('meal') || unitLower.includes('serving') || unitLower.includes('portion') || unitLower.includes('dish') || unitLower.includes('plate')) {
        quantity = quantity * 250; // standard 250g meal
      }
      // 'grams', 'g', 'ml' are already in 1:1 equivalent
    } else if (cat === 'transportation') {
      if (unitLower === 'miles' || unitLower === 'mile' || unitLower === 'mi') {
        quantity = quantity * 1.60934; // convert miles to km
      }
    } else if (cat === 'waste') {
      if (unitLower === 'lbs' || unitLower === 'lb' || unitLower === 'pounds') {
        quantity = quantity * 0.453592; // convert lbs to kg
      }
    }

    // Try finding factor in database first
    let dbFactor = null;
    try {
      dbFactor = await prisma.emissionFactor.findFirst({
        where: {
          activity: factorKey,
          active: true
        }
      });
    } catch {
      // If DB error, use in-memory defaults
    }

    const fallback = DEFAULT_FACTORS[factorKey] || {
      factor: 0.1,
      unit: 'kg CO2e/unit',
      source: 'IPCC Default',
      year: 2024
    };

    const factor = dbFactor ? dbFactor.factor : fallback.factor;
    const source = dbFactor ? dbFactor.source : fallback.source;
    const year = dbFactor ? dbFactor.year : fallback.year;

    // Cooking calculations for Food
    let cookingEmitted = 0;
    let cookingMethodName = '';
    let cookingSaving = 0;
    let cookingBonusPoints = 0;

    if (cat === 'food') {
      let methodKey = 'none';
      const rawMethod = (input.cookingMethod || '').toLowerCase().trim();

      if (rawMethod.includes('induction')) methodKey = 'induction';
      else if (rawMethod.includes('microwave')) methodKey = 'microwave';
      else if (rawMethod.includes('air_fryer') || rawMethod.includes('air fryer')) methodKey = 'air_fryer';
      else if (rawMethod.includes('oven')) methodKey = 'oven';
      else if (rawMethod.includes('electric') || rawMethod.includes('coil')) methodKey = 'electric_stove';
      else if (rawMethod.includes('gas') || rawMethod.includes('lpg') || rawMethod.includes('stove')) methodKey = 'gas_stove';
      else if (rawMethod.includes('raw') || rawMethod.includes('none') || rawMethod.includes('cold') || rawMethod.includes('fresh')) methodKey = 'none';

      const cookFactor = COOKING_FACTORS[methodKey] || COOKING_FACTORS['none'];
      cookingMethodName = cookFactor.name;
      cookingEmitted = quantity * cookFactor.factorPerGram;
      cookingSaving = quantity * cookFactor.baselineDiffPerGram;
      cookingBonusPoints = Math.round(quantity * cookFactor.bonusPointsPerGram);
    }

    // Emitted calculation (food items combine ingredients + cooking appliance footprint)
    const rawEmitted = (quantity * factor) + cookingEmitted;
    const co2Emitted = Number(rawEmitted.toFixed(2));

    // Carbon saved calculation (for sustainable choices compared to conventional baselines)
    let co2Saved = 0;
    let ecoPoints = 0;

    if (cat === 'transportation') {
      if (act === 'walking' || act === 'bicycle') {
        // Saving = quantity * car_petrol baseline (0.171 kg/km)
        co2Saved = quantity * 0.171;
        ecoPoints = Math.round(quantity * 6); // e.g. 5km walk = 30 pts
      } else if (factorKey === 'motorcycle_electric' || act.includes('motorcycle_electric')) {
        // Electric motorcycle / E-scooter emits only ~0.018 kg/km vs 0.171 petrol car (saves 0.153 kg/km!)
        co2Saved = quantity * (0.171 - 0.018);
        ecoPoints = Math.round(quantity * 3.0); // e.g. 10km = 30 pts
      } else if (factorKey === 'car_electric' || act.includes('car_electric')) {
        // Electric car emits only ~0.045 kg/km vs 0.171 petrol car (saves 0.126 kg/km!)
        co2Saved = quantity * (0.171 - 0.045);
        ecoPoints = Math.round(quantity * 2.0); // e.g. 10km = 20 pts
      } else if (act === 'bus') {
        co2Saved = quantity * (0.171 - 0.089);
        ecoPoints = Math.round(quantity * 2); // e.g. 10km bus = 20 pts
      } else if (act === 'train' || act === 'metro') {
        co2Saved = quantity * (0.171 - 0.035);
        ecoPoints = Math.round(quantity * 2.5); // e.g. 10km train = 25 pts
      } else if (factorKey === 'car_hybrid') {
        co2Saved = quantity * (0.171 - 0.112);
        ecoPoints = Math.max(5, Math.round(quantity * 1.0));
      }
    } else if (cat === 'food') {
      if (act.includes('vegan') || act.includes('milkshake_plant')) {
        // Saved compared to average beef dish or heavy dairy shake
        co2Saved = quantity * 0.0241;
        ecoPoints = Math.max(5, Math.round(quantity * 0.12)); // e.g. 250g = 30 pts
      } else if (act.includes('vegetarian') || act.includes('juice_fresh') || act.includes('smoothie_fruit') || act.includes('lemonade')) {
        co2Saved = quantity * 0.015;
        ecoPoints = Math.max(5, Math.round(quantity * 0.08)); // e.g. 250ml = 20 pts
      } else if (act.includes('chicken')) {
        // Chicken emits 70% less CO2 than beef/red meat baseline
        co2Saved = quantity * (0.026 - 0.0073);
        ecoPoints = Math.max(5, Math.round(quantity * 0.04));
      } else {
        ecoPoints = Math.max(5, Math.round(quantity * 0.02));
      }
      // Add cooking efficiency savings and bonus points (e.g. Induction or Raw vs Gas)
      co2Saved += cookingSaving;
      ecoPoints += cookingBonusPoints;
    } else if (cat === 'waste') {
      if (act.includes('recycled') || act.includes('recycling') || act.includes('compost')) {
        co2Saved = quantity * 1.5;
        ecoPoints = Math.round(quantity * 10);
      }
    } else if (cat === 'shopping') {
      if (act.includes('secondhand') || act.includes('thrift')) {
        co2Saved = quantity * 7.5;
        ecoPoints = Math.round(quantity * 25);
      }
    } else if (cat === 'electricity') {
      if (act.includes('solar') || act.includes('wind')) {
        co2Saved = quantity * 0.365;
        ecoPoints = Math.round(quantity * 2);
      }
    }

    // Default small points reward for simply being conscious and logging activities
    if (ecoPoints === 0 && co2Emitted > 0) {
      ecoPoints = 5; // 5 logging points
    }

    let formula = `Quantity (${quantity}) × Factor (${factor})`;
    if (cat === 'food' && cookingMethodName) {
      if (cookingMethodName === 'No Cooking / Raw / Cold') {
        formula = `Ingredients (${(quantity * factor).toFixed(2)} kg CO₂e) [Raw / Cold Prep]`;
      } else {
        formula = `Ingredients (${(quantity * factor).toFixed(2)} kg) + ${cookingMethodName} (${cookingEmitted.toFixed(2)} kg)`;
      }
    }

    return {
      co2Emitted,
      co2Saved: Number(co2Saved.toFixed(2)),
      ecoPointsEarned: Math.max(1, ecoPoints),
      formula,
      source,
      year
    };
  }
}

export default CarbonEngine;
