import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting EcoTrack Database Seeding...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.rewardRedemption.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.userChallenge.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.pointTransaction.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.emissionFactor.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing tables.');

  // 1. Seed Emission Factors
  const factors = [
    // Transportation
    { category: 'Transportation', activity: 'car_petrol', unit: 'kg CO2e/km', factor: 0.171, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: false },
    { category: 'Transportation', activity: 'car_diesel', unit: 'kg CO2e/km', factor: 0.165, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: false },
    { category: 'Transportation', activity: 'car_hybrid', unit: 'kg CO2e/km', factor: 0.112, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'car_electric', unit: 'kg CO2e/km', factor: 0.045, region: 'Global', source: 'EPA / DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'motorcycle', unit: 'kg CO2e/km', factor: 0.103, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: false },
    { category: 'Transportation', activity: 'motorcycle_electric', unit: 'kg CO2e/km', factor: 0.018, region: 'Global', source: 'DEFRA / EPA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'bus', unit: 'kg CO2e/km', factor: 0.089, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'train', unit: 'kg CO2e/km', factor: 0.035, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'metro', unit: 'kg CO2e/km', factor: 0.032, region: 'Global', source: 'DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'flight_domestic', unit: 'kg CO2e/km', factor: 0.246, region: 'Global', source: 'IPCC / DEFRA', year: 2024, isSavingFactor: false },
    { category: 'Transportation', activity: 'flight_international', unit: 'kg CO2e/km', factor: 0.185, region: 'Global', source: 'IPCC / DEFRA', year: 2024, isSavingFactor: false },
    { category: 'Transportation', activity: 'bicycle', unit: 'kg CO2e/km', factor: 0.0, region: 'Global', source: 'IPCC / DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'walking', unit: 'kg CO2e/km', factor: 0.0, region: 'Global', source: 'IPCC / DEFRA', year: 2024, isSavingFactor: true },

    // Electricity
    { category: 'Electricity', activity: 'electricity_grid', unit: 'kg CO2e/kWh', factor: 0.385, region: 'Global Avg', source: 'EPA eGRID', year: 2024, isSavingFactor: false },
    { category: 'Electricity', activity: 'electricity_solar', unit: 'kg CO2e/kWh', factor: 0.020, region: 'Global', source: 'NREL', year: 2024, isSavingFactor: true },
    { category: 'Electricity', activity: 'electricity_wind', unit: 'kg CO2e/kWh', factor: 0.015, region: 'Global', source: 'NREL', year: 2024, isSavingFactor: true },

    // Food & Meals (per gram / g or ml)
    { category: 'Food', activity: 'food_beef', unit: 'kg CO2e/g', factor: 0.026, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken', unit: 'kg CO2e/g', factor: 0.0073, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_grilled', unit: 'kg CO2e/g', factor: 0.0069, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_curry', unit: 'kg CO2e/g', factor: 0.0078, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_fried', unit: 'kg CO2e/g', factor: 0.0085, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_sandwich', unit: 'kg CO2e/g', factor: 0.0074, region: 'Global', source: 'DEFRA / WRAP', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_fish', unit: 'kg CO2e/g', factor: 0.0062, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_dairy', unit: 'kg CO2e/g', factor: 0.0080, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_vegetarian', unit: 'kg CO2e/g', factor: 0.0035, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_vegan', unit: 'kg CO2e/g', factor: 0.0019, region: 'Global', source: 'Our World in Data', year: 2023, isSavingFactor: true },

    // Juices & Beverages
    { category: 'Food', activity: 'food_juice_fresh', unit: 'kg CO2e/ml', factor: 0.0009, region: 'Global', source: 'WRAP / Agribalyse', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_juice_packaged', unit: 'kg CO2e/ml', factor: 0.0016, region: 'Global', source: 'WRAP Packaging LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_smoothie_fruit', unit: 'kg CO2e/ml', factor: 0.0011, region: 'Global', source: 'Agribalyse', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_lemonade', unit: 'kg CO2e/ml', factor: 0.0006, region: 'Global', source: 'Agribalyse', year: 2023, isSavingFactor: true },

    // Milkshakes & Shakes
    { category: 'Food', activity: 'food_milkshake_dairy', unit: 'kg CO2e/ml', factor: 0.0038, region: 'Global', source: 'Our World in Data Dairy LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_milkshake_plant', unit: 'kg CO2e/ml', factor: 0.0014, region: 'Global', source: 'Poore & Nemecek', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_smoothie_protein', unit: 'kg CO2e/ml', factor: 0.0032, region: 'Global', source: 'Beverage LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_iced_latte', unit: 'kg CO2e/ml', factor: 0.0028, region: 'Global', source: 'UCL Coffee LCA', year: 2023, isSavingFactor: false },

    // Shopping
    { category: 'Shopping', activity: 'shopping_clothing', unit: 'kg CO2e/item', factor: 8.50, region: 'Global', source: 'WRAP', year: 2023, isSavingFactor: false },
    { category: 'Shopping', activity: 'shopping_electronics', unit: 'kg CO2e/item', factor: 45.0, region: 'Global', source: 'Apple LCA', year: 2024, isSavingFactor: false },
    { category: 'Shopping', activity: 'shopping_plastic_products', unit: 'kg CO2e/item', factor: 2.50, region: 'Global', source: 'PlasticsEurope', year: 2023, isSavingFactor: false },
    { category: 'Shopping', activity: 'shopping_secondhand', unit: 'kg CO2e/item', factor: 0.60, region: 'Global', source: 'WRAP', year: 2023, isSavingFactor: true },
    { category: 'Shopping', activity: 'shopping_other', unit: 'kg CO2e/item', factor: 3.00, region: 'Global', source: 'General LCA', year: 2023, isSavingFactor: false },

    // Waste
    { category: 'Waste', activity: 'waste_general', unit: 'kg CO2e/kg', factor: 0.58, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_plastic', unit: 'kg CO2e/kg', factor: 1.80, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_paper', unit: 'kg CO2e/kg', factor: 0.45, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_glass', unit: 'kg CO2e/kg', factor: 0.30, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_metal', unit: 'kg CO2e/kg', factor: 0.85, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_organic', unit: 'kg CO2e/kg', factor: 0.42, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: false },
    { category: 'Waste', activity: 'waste_recycled', unit: 'kg CO2e/kg', factor: 0.05, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: true },
    { category: 'Waste', activity: 'waste_composted', unit: 'kg CO2e/kg', factor: 0.08, region: 'Global', source: 'EPA WARM', year: 2024, isSavingFactor: true }
  ];

  for (const f of factors) {
    await prisma.emissionFactor.create({ data: f });
  }
  console.log(`✅ Seeded ${factors.length} emission factors.`);

  // 2. Seed Achievements
  const achievements = [
    { code: 'FIRST_STEP', title: '🌱 First Step', description: 'Record your very first carbon activity.', category: 'Activity', icon: '🌱', activityThreshold: 1 },
    { code: 'GREEN_TRAVELER', title: '🚲 Green Traveler', description: 'Complete 10 sustainable transportation activities.', category: 'Activity', icon: '🚲', activityThreshold: 10 },
    { code: 'RECYCLING_HERO', title: '♻️ Recycling Hero', description: 'Recycle 20 kg of household waste.', category: 'Savings', icon: '♻️', activityThreshold: 5 },
    { code: 'STREAK_7', title: '🔥 7-Day Streak', description: 'Track sustainable actions for 7 consecutive days.', category: 'Streak', icon: '🔥', streakThreshold: 7 },
    { code: 'CARBON_CUTTER', title: '🌍 Carbon Cutter', description: 'Prevent over 25 kg of CO₂e emissions through green choices.', category: 'Savings', icon: '🌍', co2Threshold: 25.0 },
    { code: 'ECO_CHAMPION', title: '🏆 Eco Champion', description: 'Accumulate 5,000 lifetime Eco Points.', category: 'Points', icon: '🏆', pointsThreshold: 5000 },
    { code: 'CHALLENGE_MASTER', title: '🎯 Challenge Master', description: 'Complete and claim 3 sustainability challenges.', category: 'Activity', icon: '🎯', activityThreshold: 3 },
    { code: 'PLANT_POWER', title: '🥗 Plant Power', description: 'Log 10 vegetarian or vegan meals.', category: 'Activity', icon: '🥗', activityThreshold: 10 },
    { code: 'ECO_SHOPPER', title: '🛍️ Conscious Consumer', description: 'Log 5 secondhand or thrift items instead of buying new.', category: 'Savings', icon: '🛍️', activityThreshold: 5 }
  ];

  const createdAchievements: Record<string, string> = {};
  for (const ach of achievements) {
    const created = await prisma.achievement.create({ data: ach });
    createdAchievements[ach.code] = created.id;
  }
  console.log(`✅ Seeded ${achievements.length} achievements.`);

  // 3. Seed Challenges
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const challenges = [
    {
      title: '🚲 Walk or Cycle 20 km',
      description: 'Replace short driving trips by walking or cycling 20 km this week.',
      category: 'Transportation',
      targetQuantity: 20,
      unit: 'km',
      rewardPoints: 100,
      difficulty: 'EASY',
      startDate: now,
      endDate: nextMonth,
      icon: '🚲'
    },
    {
      title: '🚌 Public Transit Pioneer',
      description: 'Use public transport (bus, train, metro) 5 times to cut commuting emissions.',
      category: 'Transportation',
      targetQuantity: 5,
      unit: 'trips',
      rewardPoints: 150,
      difficulty: 'MEDIUM',
      startDate: now,
      endDate: nextMonth,
      icon: '🚌'
    },
    {
      title: '♻️ Recycle 5 kg of Waste',
      description: 'Divert plastic, metal, paper, or glass from landfills by recycling 5 kg.',
      category: 'Waste',
      targetQuantity: 5,
      unit: 'kg',
      rewardPoints: 100,
      difficulty: 'EASY',
      startDate: now,
      endDate: nextMonth,
      icon: '♻️'
    },
    {
      title: '🥗 Plant-Powered Week',
      description: 'Eat 5 vegan or vegetarian meals to cut agricultural emissions.',
      category: 'Food',
      targetQuantity: 5,
      unit: 'meals',
      rewardPoints: 120,
      difficulty: 'EASY',
      startDate: now,
      endDate: nextMonth,
      icon: '🥗'
    },
    {
      title: '🛍️ Zero-Waste Shopping',
      description: 'Purchase 3 secondhand or thrifted items instead of fast fashion.',
      category: 'Shopping',
      targetQuantity: 3,
      unit: 'items',
      rewardPoints: 150,
      difficulty: 'MEDIUM',
      startDate: now,
      endDate: nextMonth,
      icon: '🛍️'
    },
    {
      title: '💡 Energy Saver Pro',
      description: 'Reduce monthly grid electricity consumption or log 15 kWh of solar power.',
      category: 'Electricity',
      targetQuantity: 15,
      unit: 'kWh',
      rewardPoints: 200,
      difficulty: 'HARD',
      startDate: now,
      endDate: nextMonth,
      icon: '💡'
    },
    {
      title: '🌍 10% Carbon Reduction',
      description: 'Prevent at least 15 kg of CO₂e emissions through cumulative green actions.',
      category: 'Habit',
      targetQuantity: 15,
      unit: 'kg CO₂e saved',
      rewardPoints: 250,
      difficulty: 'HARD',
      startDate: now,
      endDate: nextMonth,
      icon: '🌍'
    },
    {
      title: '🍎 Zero Food Waste',
      description: 'Compost 5 kg of organic scraps or finish leftovers without waste.',
      category: 'Waste',
      targetQuantity: 5,
      unit: 'kg',
      rewardPoints: 110,
      difficulty: 'EASY',
      startDate: now,
      endDate: nextMonth,
      icon: '🍎'
    }
  ];

  const createdChallenges = [];
  for (const c of challenges) {
    const created = await prisma.challenge.create({ data: c });
    createdChallenges.push(created);
  }
  console.log(`✅ Seeded ${challenges.length} challenges.`);

  // 4. Seed Rewards
  const rewards = [
    {
      title: '₹250 Sustainable Store Voucher',
      description: 'Simulated voucher code valid for eco-friendly groceries and organic stores.',
      category: 'Voucher',
      pointsRequired: 500,
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80',
      stock: 45,
      partnerName: 'GreenRoots Organic Store',
      discountCodeTemplate: 'ECO-ROOTS'
    },
    {
      title: 'Plant 1 Native Tree Seedling',
      description: 'Contribute to global reforestation. Sponsored in partnership with Eden Projects.',
      category: 'Donation',
      pointsRequired: 300,
      imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=500&q=80',
      stock: 500,
      partnerName: 'Eden Reforestation Initiative',
      discountCodeTemplate: 'ECO-TREE'
    },
    {
      title: '20% Off Stainless Steel Eco Bottle',
      description: 'Ditch single-use plastic bottles with a double-walled insulated bottle coupon.',
      category: 'Product',
      pointsRequired: 400,
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80',
      stock: 28,
      partnerName: 'HydroGreen Flasks',
      discountCodeTemplate: 'ECO-HYDRO'
    },
    {
      title: '₹500 Bamboo Apparel Coupon',
      description: 'Ethically made sustainable clothing discount voucher.',
      category: 'Voucher',
      pointsRequired: 900,
      imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=500&q=80',
      stock: 15,
      partnerName: 'BambooThreads Earthwear',
      discountCodeTemplate: 'ECO-WEAR'
    },
    {
      title: 'Solar Power Workshop Pass',
      description: 'Virtual masterclass on installing DIY home solar and battery systems.',
      category: 'Experience',
      pointsRequired: 600,
      imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=500&q=80',
      stock: 50,
      partnerName: 'SolarTech Academy',
      discountCodeTemplate: 'ECO-SOLAR'
    },
    {
      title: 'Ocean Plastic Cleanup Contribution (5 kg)',
      description: 'Remove 5 kg of plastic waste from coastlines and waterways.',
      category: 'Donation',
      pointsRequired: 450,
      imageUrl: 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=500&q=80',
      stock: 200,
      partnerName: 'CleanOceans Alliance',
      discountCodeTemplate: 'ECO-OCEAN'
    },
    {
      title: '15% Off Zero-Waste Starter Kit',
      description: 'Includes beeswax wraps, bamboo cutlery, produce bags, and metal straws.',
      category: 'Product',
      pointsRequired: 350,
      imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80',
      stock: 35,
      partnerName: 'ZeroWaste Essentials',
      discountCodeTemplate: 'ECO-KIT'
    },
    {
      title: 'Wildlife Sanctuary Support Certificate',
      description: 'Digital certificate supporting endangered species habitat protection.',
      category: 'Donation',
      pointsRequired: 750,
      imageUrl: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?w=500&q=80',
      stock: 100,
      partnerName: 'World Wildlife Trust',
      discountCodeTemplate: 'ECO-WILD'
    }
  ];

  for (const r of rewards) {
    await prisma.reward.create({ data: r });
  }
  console.log(`✅ Seeded ${rewards.length} rewards.`);

  // 5. Seed Users & Realistic Demo Activities
  const passwordHash = await bcrypt.hash('password123', 10);

  const demoUsers = [
    {
      name: 'Alex Rivera',
      email: 'demo@ecotrack.app',
      passwordHash,
      country: 'United States',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      role: 'USER',
      ecoPoints: 1240,
      level: 'Green Guardian',
      streakDays: 7,
      totalCo2Emitted: 42.6,
      totalCo2Saved: 12.8
    },
    {
      name: 'Elena Vance (Admin)',
      email: 'admin@ecotrack.app',
      passwordHash,
      country: 'Germany',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80',
      role: 'ADMIN',
      ecoPoints: 5320,
      level: 'Planet Protector',
      streakDays: 14,
      totalCo2Emitted: 28.4,
      totalCo2Saved: 46.2
    },
    {
      name: 'Liam Chen',
      email: 'liam@ecotrack.app',
      passwordHash,
      country: 'Canada',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      role: 'USER',
      ecoPoints: 2680,
      level: 'Earth Champion',
      streakDays: 9,
      totalCo2Emitted: 55.1,
      totalCo2Saved: 31.4
    },
    {
      name: 'Priya Sharma',
      email: 'priya@ecotrack.app',
      passwordHash,
      country: 'India',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80',
      role: 'USER',
      ecoPoints: 1890,
      level: 'Green Guardian',
      streakDays: 5,
      totalCo2Emitted: 34.8,
      totalCo2Saved: 22.5
    },
    {
      name: 'Sofia Martinez',
      email: 'sofia@ecotrack.app',
      passwordHash,
      country: 'Spain',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
      role: 'USER',
      ecoPoints: 850,
      level: 'Eco Explorer',
      streakDays: 3,
      totalCo2Emitted: 21.0,
      totalCo2Saved: 9.3
    }
  ];

  const createdUsers = [];
  for (const u of demoUsers) {
    const user = await prisma.user.create({ data: u });
    createdUsers.push(user);
  }
  console.log(`✅ Seeded ${createdUsers.length} users.`);

  // 6. Seed Activities for Demo User (Alex Rivera)
  const alex = createdUsers[0];

  const sampleActivities = [
    { category: 'Transportation', activityType: 'walking', quantity: 4.5, unit: 'km', co2Emitted: 0.0, co2Saved: 0.77, ecoPointsEarned: 27, notes: 'Walked to the local farmers market', daysAgo: 1 },
    { category: 'Transportation', activityType: 'bus', quantity: 12.0, unit: 'km', co2Emitted: 1.07, co2Saved: 0.98, ecoPointsEarned: 24, notes: 'Commute to office by express bus', daysAgo: 1 },
    { category: 'Food', activityType: 'vegan', quantity: 1.0, unit: 'meal', co2Emitted: 0.48, co2Saved: 5.50, ecoPointsEarned: 30, notes: 'Tofu quinoa salad lunch', daysAgo: 1 },
    { category: 'Waste', activityType: 'waste_recycled', quantity: 3.5, unit: 'kg', co2Emitted: 0.18, co2Saved: 5.25, ecoPointsEarned: 35, notes: 'Paper boxes and clean glass recycling', daysAgo: 2 },
    { category: 'Transportation', activityType: 'bicycle', quantity: 8.0, unit: 'km', co2Emitted: 0.0, co2Saved: 1.37, ecoPointsEarned: 48, notes: 'Evening bike ride around city park', daysAgo: 2 },
    { category: 'Food', activityType: 'vegetarian', quantity: 2.0, unit: 'meals', co2Emitted: 1.76, co2Saved: 8.00, ecoPointsEarned: 40, notes: 'Lentil soup dinner and Greek salad', daysAgo: 3 },
    { category: 'Shopping', activityType: 'secondhand', quantity: 1.0, unit: 'item', co2Emitted: 0.60, co2Saved: 7.50, ecoPointsEarned: 25, notes: 'Bought vintage denim jacket at thrift shop', daysAgo: 4 },
    { category: 'Electricity', activityType: 'electricity_grid', quantity: 28.0, unit: 'kWh', co2Emitted: 10.78, co2Saved: 0.0, ecoPointsEarned: 5, notes: 'Weekly residential power bill reading', daysAgo: 5 },
    { category: 'Transportation', activityType: 'car', quantity: 15.0, unit: 'km', vehicleType: 'Petrol Sedan', fuelType: 'Petrol', co2Emitted: 2.57, co2Saved: 0.0, ecoPointsEarned: 5, notes: 'Grocery haul run', daysAgo: 6 },
    { category: 'Food', activityType: 'chicken', quantity: 1.0, unit: 'meal', co2Emitted: 1.82, co2Saved: 0.0, ecoPointsEarned: 5, notes: 'Grilled chicken lunch', daysAgo: 7 },
    { category: 'Transportation', activityType: 'metro', quantity: 14.0, unit: 'km', co2Emitted: 0.45, co2Saved: 1.95, ecoPointsEarned: 35, notes: 'Downtown metro ride', daysAgo: 8 },
    { category: 'Waste', activityType: 'waste_organic', quantity: 2.0, unit: 'kg', co2Emitted: 0.84, co2Saved: 0.68, ecoPointsEarned: 20, notes: 'Composted veggie scraps in community bin', daysAgo: 9 },
    { category: 'Transportation', activityType: 'walking', quantity: 5.0, unit: 'km', co2Emitted: 0.0, co2Saved: 0.86, ecoPointsEarned: 30, notes: 'Morning cardio walk', daysAgo: 10 },
    { category: 'Transportation', activityType: 'train', quantity: 35.0, unit: 'km', co2Emitted: 1.23, co2Saved: 4.76, ecoPointsEarned: 88, notes: 'Weekend train trip to countryside', daysAgo: 12 },
    { category: 'Food', activityType: 'vegan', quantity: 2.0, unit: 'meals', co2Emitted: 0.96, co2Saved: 11.0, ecoPointsEarned: 60, notes: 'Lentil dal and vegetable stir-fry', daysAgo: 14 },
    { category: 'Electricity', activityType: 'electricity_solar', quantity: 10.0, unit: 'kWh', co2Emitted: 0.20, co2Saved: 3.65, ecoPointsEarned: 20, notes: 'Solar power system generated electricity', daysAgo: 18 }
  ];

  for (const act of sampleActivities) {
    const actDate = new Date(now.getTime() - act.daysAgo * 24 * 60 * 60 * 1000);
    await prisma.activity.create({
      data: {
        userId: alex.id,
        category: act.category,
        activityType: act.activityType,
        quantity: act.quantity,
        unit: act.unit,
        vehicleType: act.vehicleType || null,
        fuelType: act.fuelType || null,
        co2Emitted: act.co2Emitted,
        co2Saved: act.co2Saved,
        ecoPointsEarned: act.ecoPointsEarned,
        notes: act.notes,
        activityDate: actDate
      }
    });

    await prisma.pointTransaction.create({
      data: {
        userId: alex.id,
        amount: act.ecoPointsEarned,
        type: 'ACTIVITY',
        description: `Logged ${act.category} activity: ${act.notes}`,
        balanceAfter: 1240,
        createdAt: actDate
      }
    });
  }

  // 7. Seed Active User Challenge for Alex
  const firstChallenge = createdChallenges[1]; // Public Transit Pioneer (5 trips)
  await prisma.userChallenge.create({
    data: {
      userId: alex.id,
      challengeId: firstChallenge.id,
      currentProgress: 4,
      completed: false,
      claimedReward: false
    }
  });

  const secondChallenge = createdChallenges[0]; // Walk/Cycle 20km
  await prisma.userChallenge.create({
    data: {
      userId: alex.id,
      challengeId: secondChallenge.id,
      currentProgress: 17.5,
      completed: false,
      claimedReward: false
    }
  });

  // 8. Seed Badges for Alex
  await prisma.userAchievement.create({
    data: {
      userId: alex.id,
      achievementId: createdAchievements['FIRST_STEP'],
      unlockedAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000)
    }
  });

  await prisma.userAchievement.create({
    data: {
      userId: alex.id,
      achievementId: createdAchievements['GREEN_TRAVELER'],
      unlockedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
    }
  });

  await prisma.userAchievement.create({
    data: {
      userId: alex.id,
      achievementId: createdAchievements['STREAK_7'],
      unlockedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000)
    }
  });

  // 9. Seed Notifications for Alex
  await prisma.notification.create({
    data: {
      userId: alex.id,
      title: '🔥 7-Day Streak Achieved!',
      message: 'You have logged green activities for 7 consecutive days! Keep up the momentum.',
      type: 'ACHIEVEMENT',
      link: '/achievements',
      isRead: false
    }
  });

  await prisma.notification.create({
    data: {
      userId: alex.id,
      title: '🎯 Challenge Almost Complete!',
      message: 'You are 4/5 trips towards completing the "Public Transit Pioneer" challenge.',
      type: 'CHALLENGE',
      link: '/challenges',
      isRead: false
    }
  });

  await prisma.notification.create({
    data: {
      userId: alex.id,
      title: '🎉 +88 Eco Points Earned',
      message: 'Your 35 km train ride prevented 4.76 kg CO₂e compared to driving!',
      type: 'POINTS',
      link: '/footprint',
      isRead: true
    }
  });

  console.log('✅ EcoTrack Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
