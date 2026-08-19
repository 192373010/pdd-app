import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const newFactors = [
    { category: 'Transportation', activity: 'car_electric', unit: 'kg CO2e/km', factor: 0.045, region: 'Global', source: 'EPA / DEFRA', year: 2024, isSavingFactor: true },
    { category: 'Transportation', activity: 'motorcycle_electric', unit: 'kg CO2e/km', factor: 0.018, region: 'Global', source: 'DEFRA / EPA', year: 2024, isSavingFactor: true },
    { category: 'Food', activity: 'food_chicken_grilled', unit: 'kg CO2e/g', factor: 0.0069, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_curry', unit: 'kg CO2e/g', factor: 0.0078, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_fried', unit: 'kg CO2e/g', factor: 0.0085, region: 'Global', source: 'DEFRA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_chicken_sandwich', unit: 'kg CO2e/g', factor: 0.0074, region: 'Global', source: 'DEFRA / WRAP', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_juice_fresh', unit: 'kg CO2e/ml', factor: 0.0009, region: 'Global', source: 'WRAP / Agribalyse', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_juice_packaged', unit: 'kg CO2e/ml', factor: 0.0016, region: 'Global', source: 'WRAP Packaging LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_smoothie_fruit', unit: 'kg CO2e/ml', factor: 0.0011, region: 'Global', source: 'Agribalyse', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_lemonade', unit: 'kg CO2e/ml', factor: 0.0006, region: 'Global', source: 'Agribalyse', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_milkshake_dairy', unit: 'kg CO2e/ml', factor: 0.0038, region: 'Global', source: 'Our World in Data Dairy LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_milkshake_plant', unit: 'kg CO2e/ml', factor: 0.0014, region: 'Global', source: 'Poore & Nemecek', year: 2023, isSavingFactor: true },
    { category: 'Food', activity: 'food_smoothie_protein', unit: 'kg CO2e/ml', factor: 0.0032, region: 'Global', source: 'Beverage LCA', year: 2023, isSavingFactor: false },
    { category: 'Food', activity: 'food_iced_latte', unit: 'kg CO2e/ml', factor: 0.0028, region: 'Global', source: 'UCL Coffee LCA', year: 2023, isSavingFactor: false }
  ];

  for (const f of newFactors) {
    const existing = await prisma.emissionFactor.findFirst({
      where: { category: f.category, activity: f.activity }
    });
    if (!existing) {
      await prisma.emissionFactor.create({ data: f });
      console.log(`Inserted factor: ${f.activity}`);
    } else {
      await prisma.emissionFactor.update({
        where: { id: existing.id },
        data: f
      });
      console.log(`Updated factor: ${f.activity}`);
    }
  }

  console.log('✅ All food emission factors synchronized successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
