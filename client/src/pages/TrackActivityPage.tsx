import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CalculationResult } from '../types';
import { triggerEcoConfetti } from '../components/common/ConfettiEffect';
import Modal from '../components/common/Modal';
import {
  Car,
  Zap,
  Utensils,
  ShoppingBag,
  Trash2,
  Sparkles,
  ArrowRight,
  Info,
  CheckCircle2,
  Calendar,
  Layers,
  Leaf
} from 'lucide-react';

export const TrackActivityPage: React.FC = () => {
  const navigate = useNavigate();

  const [category, setCategory] = useState<'Transportation' | 'Electricity' | 'Food' | 'Shopping' | 'Waste'>('Transportation');
  const [activityType, setActivityType] = useState('car');
  const [quantity, setQuantity] = useState<number | ''>(10);
  const [unit, setUnit] = useState('km');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [fuelType, setFuelType] = useState('Petrol');
  const [cookingMethod, setCookingMethod] = useState('Induction Stove');
  const [notes, setNotes] = useState('');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().split('T')[0]);

  const [preview, setPreview] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Success Modal State
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastSubmissionResult, setLastSubmissionResult] = useState<any>(null);

  // Reset defaults when category changes
  useEffect(() => {
    switch (category) {
      case 'Transportation':
        setActivityType('car');
        setUnit('km');
        setQuantity(10);
        break;
      case 'Electricity':
        setActivityType('electricity_grid');
        setUnit('kWh');
        setQuantity(25);
        break;
      case 'Food':
        setActivityType('vegan');
        setUnit('grams');
        setQuantity(250);
        setCookingMethod('Induction Stove');
        break;
      case 'Shopping':
        setActivityType('secondhand');
        setUnit('items');
        setQuantity(1);
        break;
      case 'Waste':
        setActivityType('waste_recycled');
        setUnit('kg');
        setQuantity(3);
        break;
    }
  }, [category]);

  // Fetch real-time calculation preview whenever inputs change
  useEffect(() => {
    if (!quantity || Number(quantity) <= 0) {
      setPreview(null);
      return;
    }

    const fetchPreview = async () => {
      try {
        setIsCalculating(true);
        const res = await api.post('/activities/preview', {
          category,
          activityType,
          quantity: Number(quantity),
          unit,
          vehicleType,
          fuelType,
          cookingMethod: category === 'Food' ? cookingMethod : undefined
        });
        if (res.data.success) {
          setPreview(res.data.result);
        }
      } catch (err) {
        console.error('Preview error:', err);
      } finally {
        setIsCalculating(false);
      }
    };

    const timeout = setTimeout(fetchPreview, 250);
    return () => clearTimeout(timeout);
  }, [category, activityType, quantity, unit, vehicleType, fuelType, cookingMethod]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quantity || Number(quantity) <= 0) return;

    setIsSubmitting(true);
    try {
      const res = await api.post('/activities', {
        category,
        activityType,
        quantity: Number(quantity),
        unit,
        vehicleType: category === 'Transportation' ? vehicleType : undefined,
        fuelType: category === 'Transportation' ? fuelType : undefined,
        cookingMethod: category === 'Food' ? cookingMethod : undefined,
        notes,
        activityDate
      });

      if (res.data.success) {
        triggerEcoConfetti();
        setLastSubmissionResult(res.data);
        setShowSuccessModal(true);
      }
    } catch (err) {
      console.error('Failed to submit activity:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    { id: 'Transportation', label: 'Transportation', icon: Car, color: 'text-forest-800 bg-emerald-50' },
    { id: 'Electricity', label: 'Electricity', icon: Zap, color: 'text-amber-600 bg-amber-50' },
    { id: 'Food', label: 'Food & Meals', icon: Utensils, color: 'text-emerald-600 bg-emerald-50' },
    { id: 'Shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-indigo-600 bg-indigo-50' },
    { id: 'Waste', label: 'Waste & Recycling', icon: Trash2, color: 'text-pink-600 bg-pink-50' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Track Carbon Activity</h2>
        <p className="mt-1 text-sm text-gray-500">
          Log your activities to calculate estimated CO₂e emissions and earn Eco Points.
        </p>
      </div>

      {/* Category Select Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id as any)}
              className={`flex flex-col items-center justify-center p-4 rounded-3xl border transition-all duration-200 ${
                isSelected
                  ? 'border-forest-800 bg-forest-800 text-white shadow-md shadow-forest-800/20 scale-[1.02]'
                  : 'border-emerald-100 bg-white text-[#172018] hover:border-emerald-300 hover:bg-emerald-50/30'
              }`}
            >
              <div className={`p-2.5 rounded-2xl mb-2 ${isSelected ? 'bg-white/20 text-white' : cat.color}`}>
                <Icon size={22} />
              </div>
              <span className="text-xs font-bold text-center">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form & Live Calculation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dynamic Input Form (2 cols) */}
        <div className="lg:col-span-2 rounded-3xl border border-emerald-100/80 bg-white p-6 sm:p-8 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category Specific Sub-Options */}
            {category === 'Transportation' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Transportation Mode
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => {
                      const val = e.target.value;
                      setActivityType(val);
                      if (val === 'car_electric') {
                        setVehicleType('Electric Vehicle');
                        setFuelType('Electric');
                      } else if (val === 'motorcycle_electric') {
                        setVehicleType('Electric Motorcycle');
                        setFuelType('Electric');
                      } else if (val === 'car') {
                        setVehicleType('Sedan');
                        setFuelType('Petrol');
                      } else if (val === 'motorcycle') {
                        setVehicleType('Petrol Motorcycle');
                        setFuelType('Petrol');
                      }
                    }}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                  >
                    <optgroup label="⚡ Clean & Electric Vehicles">
                      <option value="car_electric">⚡ Electric Car (EV / Battery Electric)</option>
                      <option value="motorcycle_electric">⚡ Electric Motorcycle / E-Scooter / E-Bike</option>
                    </optgroup>

                    <optgroup label="🚲 Zero Emission Human Powered">
                      <option value="bicycle">🚲 Bicycle / Cycling (Zero Emissions)</option>
                      <option value="walking">🚶 Walking / Running (Zero Emissions)</option>
                    </optgroup>

                    <optgroup label="🚆 Public Transit & Shared">
                      <option value="metro">🚇 Subway / Metro Rail</option>
                      <option value="train">🚆 Train / Commuter Rail</option>
                      <option value="bus">🚌 Bus (Public Transit)</option>
                    </optgroup>

                    <optgroup label="🚗 Conventional / Fossil Fuel Vehicles">
                      <option value="car">🚗 Gasoline / Diesel / Hybrid Car</option>
                      <option value="motorcycle">🏍️ Petrol Motorcycle / Gas Scooter</option>
                      <option value="flight">✈️ Flight (Air Travel)</option>
                    </optgroup>
                  </select>
                </div>

                {activityType === 'car_electric' && (
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4">
                    <p className="text-xs font-bold text-forest-800 flex items-center gap-1.5">
                      <Leaf size={14} className="text-emerald-600" />
                      Zero Tailpipe Emissions • Saves ~0.126 kg CO₂e per km vs Petrol Cars
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">EV Model / Body Style</label>
                        <select
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value)}
                          className="w-full rounded-xl border border-emerald-200 bg-white p-2.5 text-xs font-semibold text-[#172018] outline-none"
                        >
                          <option value="Electric Sedan">Electric Sedan (Tesla Model 3, Leaf)</option>
                          <option value="Electric SUV">Electric SUV / Crossover (Model Y, Ioniq 5)</option>
                          <option value="Compact EV">Compact City EV</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">Power Grid Source</label>
                        <select
                          value={fuelType}
                          onChange={(e) => setFuelType(e.target.value)}
                          className="w-full rounded-xl border border-emerald-200 bg-white p-2.5 text-xs font-semibold text-[#172018] outline-none"
                        >
                          <option value="Electric">Standard EV Charging (0.045 kg/km)</option>
                          <option value="Solar-Powered EV">100% Solar-Powered Charging (Clean)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activityType === 'motorcycle_electric' && (
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4">
                    <p className="text-xs font-bold text-forest-800 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-emerald-600" />
                      Ultra-Efficient Urban Mobility • Saves ~0.153 kg CO₂e per km vs Petrol Cars
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">E-Ride Type</label>
                        <select
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value)}
                          className="w-full rounded-xl border border-emerald-200 bg-white p-2.5 text-xs font-semibold text-[#172018] outline-none"
                        >
                          <option value="Electric Motorcycle">Electric Motorcycle (Zero, LiveWire, Ola, Ather)</option>
                          <option value="Electric Scooter">Electric Scooter / Moped (E-Scooter)</option>
                          <option value="E-Bike">Electric Bicycle (Pedal Assist E-Bike)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">Power Source</label>
                        <select
                          value={fuelType}
                          onChange={(e) => setFuelType(e.target.value)}
                          className="w-full rounded-xl border border-emerald-200 bg-white p-2.5 text-xs font-semibold text-[#172018] outline-none"
                        >
                          <option value="Electric">Battery Electric (0.018 kg/km)</option>
                          <option value="Solar Charged">Solar-Charged Battery</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activityType === 'car' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                        Vehicle Type
                      </label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                      >
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="Hybrid Hatchback">Hybrid Vehicle</option>
                        <option value="Compact Car">Compact City Car</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                        Fuel Type
                      </label>
                      <select
                        value={fuelType}
                        onChange={(e) => setFuelType(e.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                      >
                        <option value="Petrol">Petrol / Gasoline</option>
                        <option value="Diesel">Diesel</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>
                  </div>
                )}

                {activityType === 'motorcycle' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                        Engine Size & Type
                      </label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                      >
                        <option value="Standard Motorcycle">Standard Motorcycle (150cc - 400cc)</option>
                        <option value="Moped / Gas Scooter">Moped / Gas Scooter (50cc - 125cc)</option>
                        <option value="Heavy Motorcycle">Heavy Motorcycle (500cc+)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                        Fuel
                      </label>
                      <select
                        value={fuelType}
                        onChange={(e) => setFuelType(e.target.value)}
                        className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                      >
                        <option value="Petrol">Petrol / Gasoline</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {category === 'Electricity' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Electricity Source
                </label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                >
                  <option value="electricity_grid">⚡ Grid Electricity (National Avg)</option>
                  <option value="electricity_solar">☀️ Solar Power (Clean)</option>
                  <option value="electricity_wind">💨 Wind Energy (Clean)</option>
                </select>
              </div>
            )}

            {category === 'Food' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Meal / Food / Beverage Item
                </label>
                <select
                  value={activityType}
                  onChange={(e) => {
                    const selected = e.target.value;
                    setActivityType(selected);
                    const isDrinkItem = selected.includes('juice') || selected.includes('milkshake') || selected.includes('smoothie') || selected.includes('lemonade') || selected.includes('latte');
                    if (isDrinkItem) {
                      if (unit === 'grams') setUnit('ml');
                      setQuantity(300);
                      setCookingMethod('No Cooking (Cold / Raw / Fresh)');
                    } else {
                      if (unit === 'ml') setUnit('grams');
                      setQuantity(250);
                      if (cookingMethod.includes('No Cooking')) {
                        setCookingMethod('Induction Stove');
                      }
                    }
                  }}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                >
                  <optgroup label="🍗 Chicken & Poultry Dishes">
                    <option value="chicken_curry">🍛 Chicken Curry / Butter Chicken / Biryani</option>
                    <option value="chicken_grilled">🍗 Grilled / Roasted Chicken Breast & Dishes</option>
                    <option value="chicken_fried">🍗 Fried Chicken / Crispy Tenders / Nuggets</option>
                    <option value="chicken_sandwich">🥪 Chicken Sandwich / Wrap / Burger</option>
                    <option value="chicken">🍗 General Chicken / Poultry Portion</option>
                  </optgroup>

                  <optgroup label="🍹 Fresh Juices & Refreshers">
                    <option value="juice_fresh">🍊 Fresh Squeezed Fruit Juice (Orange, Apple, etc.)</option>
                    <option value="smoothie_fruit">🥤 Pure Fruit & Green Smoothie</option>
                    <option value="lemonade">🍋 Fresh Lemonade / Iced Tea</option>
                    <option value="juice_packaged">🧃 Packaged / Bottled Fruit Juice</option>
                  </optgroup>

                  <optgroup label="🥤 Milkshakes & Beverages">
                    <option value="milkshake_dairy">🥤 Classic Dairy Milkshake (Chocolate, Vanilla, Strawberry)</option>
                    <option value="milkshake_plant">🌱 Plant-Milk Milkshake (Oat / Almond / Soy Shake - Low Carbon)</option>
                    <option value="smoothie_protein">🥛 Protein Shake / Whey Shake</option>
                    <option value="iced_latte">☕ Iced Latte / Frappé / Cold Coffee</option>
                  </optgroup>

                  <optgroup label="🥗 Plant-Based & Vegetarian">
                    <option value="vegan">🌱 100% Vegan Plant-Based Meal</option>
                    <option value="vegetarian">🥗 Vegetarian Meal / Paneer / Eggs</option>
                  </optgroup>

                  <optgroup label="🥩 Other Proteins & Dairy">
                    <option value="fish">🐟 Fish / Seafood Dish</option>
                    <option value="dairy">🧀 Cheese / Dairy Products</option>
                    <option value="beef">🥩 Beef / Steak / Red Meat</option>
                  </optgroup>
                </select>

                {/* Quick Presets for Food or Drink */}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(activityType.includes('juice') || activityType.includes('milkshake') || activityType.includes('smoothie') || activityType.includes('lemonade') || activityType.includes('latte')) ? (
                    [
                      { label: '250 ml (1 Glass/Cup)', val: 250, u: 'ml' },
                      { label: '350 ml (Regular Cup)', val: 350, u: 'ml' },
                      { label: '500 ml (Large / Pint)', val: 500, u: 'ml' },
                      { label: '1000 ml (1 Liter)', val: 1000, u: 'ml' }
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => {
                          setQuantity(preset.val);
                          setUnit(preset.u);
                        }}
                        className={`rounded-xl px-2.5 py-1 text-[11px] font-bold border transition ${
                          quantity === preset.val && unit === preset.u
                            ? 'bg-forest-800 text-white border-forest-800'
                            : 'bg-emerald-50/60 text-forest-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))
                  ) : (
                    [
                      { label: '150g (Small / Snack)', val: 150, u: 'grams' },
                      { label: '250g (Standard Meal)', val: 250, u: 'grams' },
                      { label: '350g (Large Meal)', val: 350, u: 'grams' },
                      { label: '500g (Sharing / Pack)', val: 500, u: 'grams' }
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => {
                          setQuantity(preset.val);
                          setUnit(preset.u);
                        }}
                        className={`rounded-xl px-2.5 py-1 text-[11px] font-bold border transition ${
                          quantity === preset.val && unit === preset.u
                            ? 'bg-forest-800 text-white border-forest-800'
                            : 'bg-emerald-50/60 text-forest-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))
                  )}
                </div>

                {/* Cooking Method / Appliance Selection */}
                <div className="mt-4 pt-4 border-t border-emerald-100/80">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                      🍳 Cooking Method / Cooking Appliance
                    </label>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                      Efficiency Factor
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <select
                      value={cookingMethod}
                      onChange={(e) => setCookingMethod(e.target.value)}
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-bold text-[#172018] outline-none focus:border-forest-800 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                    >
                      <optgroup label="⚡ Clean & High-Efficiency Electric Cooking">
                        <option value="Induction Stove">⚡ Induction Stove (High Efficiency ~85-90% - Low Carbon)</option>
                        <option value="Microwave Oven">📻 Microwave Oven (Fast Targeted Heating - Low Carbon)</option>
                        <option value="Air Fryer">💨 Air Fryer (Convection Countertop - Efficient)</option>
                      </optgroup>

                      <optgroup label="🔥 Conventional / Fossil Fuel Cooking">
                        <option value="Electric Stove">⚡ Electric Stove (Radiant / Coil Cooktop)</option>
                        <option value="Gas Stove">🔥 Gas Stove / LPG (Fossil Flame)</option>
                        <option value="Electric Oven">♨️ Electric / Conventional Oven (Baking & Roasting)</option>
                      </optgroup>

                      <optgroup label="🥗 Zero Cooking Energy">
                        <option value="No Cooking (Cold / Raw / Fresh)">🥗 No Cooking / Cold Prep / Fresh Salad / Cold Drink (0 kg CO₂e)</option>
                      </optgroup>
                    </select>

                    {/* Informative Tip Box */}
                    <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3 text-xs text-forest-900">
                      {cookingMethod.includes('Induction') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">⚡</span>
                          <span>
                            <strong>Induction Cooktop:</strong> Magnetic electromagnetic heating transfers ~85–90% of heat directly to cookware, saving <strong>~0.19 kg CO₂e</strong> per meal vs gas stoves!
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('Oven') && !cookingMethod.includes('Microwave') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">♨️</span>
                          <span>
                            <strong>Electric Oven:</strong> High preheating and prolonged baking cycles consume 1.5–2.5 kWh per session (+0.45 kg CO₂e/serving).
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('Gas') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">🔥</span>
                          <span>
                            <strong>Gas Stove (LPG / Natural Gas):</strong> Direct fossil combustion loses ~60% heat to the surrounding air (+0.25 kg CO₂e/serving).
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('Electric Stove') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">⚡</span>
                          <span>
                            <strong>Electric Stove:</strong> Standard radiant / coil cooktop (~70% thermal efficiency, +0.18 kg CO₂e/serving).
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('Microwave') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">📻</span>
                          <span>
                            <strong>Microwave Oven:</strong> Targets moisture molecules directly, cooking in minutes with up to 80% less energy than standard ovens.
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('Air Fryer') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">💨</span>
                          <span>
                            <strong>Air Fryer:</strong> Compact convection chamber circulates rapid hot air, using ~50% less energy than a full-size electric oven.
                          </span>
                        </p>
                      )}
                      {cookingMethod.includes('No Cooking') && (
                        <p className="flex items-start gap-2">
                          <span className="text-base">🥗</span>
                          <span>
                            <strong>Raw / Cold Prep:</strong> 100% clean preparation without heating energy. Zero cooking emissions added!
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {category === 'Shopping' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Shopping Item Category
                </label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                >
                  <option value="secondhand">♻️ Secondhand / Thrifted Item (Saved Impact)</option>
                  <option value="clothing">👕 Brand New Clothing / Apparel</option>
                  <option value="electronics">📱 Electronic Device / Gadget</option>
                  <option value="plastic">🥤 Plastic Products / Packaging</option>
                  <option value="other">📦 Other General Goods</option>
                </select>
              </div>
            )}

            {category === 'Waste' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Waste Material & Disposal Method
                </label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                >
                  <option value="waste_recycled">♻️ Recycled Mixed Waste (Plastic/Glass/Paper)</option>
                  <option value="waste_composted">🍂 Organic Compost / Food Scraps</option>
                  <option value="waste_general">🗑️ General Landfill Waste</option>
                  <option value="waste_plastic">🛢️ Plastic Waste to Landfill</option>
                  <option value="waste_metal">🥫 Metal Waste</option>
                </select>
              </div>
            )}

            {/* Quantity and Unit Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Quantity / Amount
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="e.g. 15"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-bold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Unit of Measurement
                </label>
                {category === 'Food' ? (
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-bold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                  >
                    <option value="grams">Grams (g)</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="glasses">Glasses / Cups (250 ml)</option>
                    <option value="bottles">Bottles (500 ml)</option>
                    <option value="meals">Meals / Portions (250 g)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="L">Liters (L)</option>
                  </select>
                ) : category === 'Transportation' ? (
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-bold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                  >
                    <option value="km">Kilometers (km)</option>
                    <option value="miles">Miles (mi)</option>
                  </select>
                ) : category === 'Waste' ? (
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-bold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                  >
                    <option value="kg">Kilograms (kg)</option>
                    <option value="lbs">Pounds (lbs)</option>
                    <option value="items">Items / Bags</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    readOnly
                    value={unit}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-100 p-3.5 text-sm font-semibold text-gray-600 cursor-not-allowed"
                  />
                )}
              </div>
            </div>

            {/* Date and Optional Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Activity Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm font-semibold text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Morning commute to office"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3.5 text-sm text-[#172018] outline-none focus:border-forest-800 focus:bg-white"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !quantity}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-800 py-4 text-base font-bold text-white shadow-xl shadow-forest-800/20 hover:bg-forest-900 transition hover:scale-[1.01] disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="h-6 w-6 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Record Activity & Earn Points</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Calculation Preview Card (1 col) */}
        <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/90 to-white p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <Sparkles size={14} className="text-forest-800" />
                Live Calculation Preview
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Estimated CO₂e</span>
            </div>

            {preview ? (
              <div className="space-y-5">
                {/* Estimated CO2e Emitted */}
                <div className="rounded-2xl bg-white p-4 border border-emerald-100 shadow-sm">
                  <p className="text-xs font-medium text-gray-500">Estimated Emissions</p>
                  <p className="text-3xl font-black text-forest-900 mt-1">
                    {preview.co2Emitted} <span className="text-sm font-semibold text-gray-600">kg CO₂e</span>
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">Formula: {preview.formula}</p>
                </div>

                {/* Carbon Saved if Green choice */}
                {preview.co2Saved > 0 && (
                  <div className="rounded-2xl bg-emerald-100/60 p-4 border border-emerald-200 shadow-sm">
                    <p className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                      <Leaf size={14} className="text-emerald-700" />
                      Carbon Prevented vs Baseline
                    </p>
                    <p className="text-2xl font-black text-emerald-800 mt-1">
                      {preview.co2Saved} <span className="text-xs font-semibold text-emerald-700">kg CO₂e saved</span>
                    </p>
                  </div>
                )}

                {/* Eco Points Reward */}
                <div className="rounded-2xl bg-forest-800 text-white p-4 shadow-md">
                  <p className="text-xs font-semibold text-emerald-200">Eco Points Reward</p>
                  <p className="text-3xl font-extrabold text-white mt-1">
                    +{preview.ecoPointsEarned} <span className="text-sm font-medium text-emerald-200">Points</span>
                  </p>
                </div>

                {/* Verified Factor Source Citation */}
                <div className="rounded-xl bg-white/70 p-3 text-[11px] text-gray-500 border border-emerald-100">
                  <span className="font-bold text-emerald-800">Source:</span> {preview.source} ({preview.year}) Lifecycle Database
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-gray-400">
                Enter quantity to view instant carbon calculation preview
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-emerald-100 text-[11px] text-gray-500 text-center">
            Calculations strictly reflect standardized scientific conversion factors.
          </div>
        </div>
      </div>

      {/* Celebration Success Modal */}
      {showSuccessModal && lastSubmissionResult && (
        <Modal
          isOpen={showSuccessModal}
          onClose={() => {
            setShowSuccessModal(false);
            navigate('/dashboard');
          }}
          title="🎉 Activity Recorded!"
        >
          <div className="text-center py-4 space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-2">
              <CheckCircle2 size={36} />
            </div>

            <h3 className="text-xl font-extrabold text-[#172018]">
              +{lastSubmissionResult.calculation?.ecoPointsEarned} Eco Points Awarded!
            </h3>

            <p className="text-xs text-gray-600 max-w-sm mx-auto">
              Your {lastSubmissionResult.activity?.category} activity was logged. Estimated emissions:{' '}
              <span className="font-bold">{lastSubmissionResult.calculation?.co2Emitted} kg CO₂e</span>.
            </p>

            {lastSubmissionResult.calculation?.co2Saved > 0 && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-forest-900">
                🌱 You prevented {lastSubmissionResult.calculation?.co2Saved} kg CO₂e with this green choice!
              </div>
            )}

            {lastSubmissionResult.unlockedBadges?.length > 0 && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900">
                🏆 New Badge Unlocked: {lastSubmissionResult.unlockedBadges.join(', ')}!
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  setQuantity(10);
                  setNotes('');
                }}
                className="flex-1 rounded-xl border border-emerald-200 bg-white py-3 text-xs font-bold text-forest-800 hover:bg-emerald-50 transition"
              >
                Log Another
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/dashboard');
                }}
                className="flex-1 rounded-xl bg-forest-800 py-3 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
              >
                View Dashboard
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TrackActivityPage;
