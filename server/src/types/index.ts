import { Request } from 'express';
import { TokenPayload } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

export type ActivityCategory = 'Transportation' | 'Electricity' | 'Food' | 'Shopping' | 'Waste';

export interface ActivityInput {
  category: ActivityCategory;
  activityType: string;
  quantity: number;
  unit: string;
  vehicleType?: string;
  fuelType?: string;
  cookingMethod?: string;
  notes?: string;
  activityDate?: string;
}

export interface CalculationResult {
  co2Emitted: number; // in kg CO2e
  co2Saved: number;   // in kg CO2e
  ecoPointsEarned: number;
  formula: string;
  source: string;
  year: number;
}
