export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export type BmiResult = {
  bmi: number;
  category: BmiCategory;
  heightMeters: number;
  weightKg: number;
  healthyMin: number;
  healthyMax: number;
  weightToHealthy: number | null;
};

export const BMI_UNDERWEIGHT_MAX = 18.5;
export const BMI_NORMAL_MAX = 25;
export const BMI_OVERWEIGHT_MAX = 30;

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < BMI_UNDERWEIGHT_MAX) return "underweight";
  if (bmi < BMI_NORMAL_MAX) return "normal";
  if (bmi < BMI_OVERWEIGHT_MAX) return "overweight";
  return "obese";
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const heightMeters = heightCm / 100;
  const square = heightMeters * heightMeters;
  const bmi = weightKg / square;
  const healthyMin = BMI_UNDERWEIGHT_MAX * square;
  const healthyMax = 24.9 * square;
  const category = bmiCategory(bmi);

  let weightToHealthy: number | null = null;
  if (bmi < BMI_UNDERWEIGHT_MAX) weightToHealthy = healthyMin - weightKg;
  else if (bmi >= BMI_NORMAL_MAX) weightToHealthy = healthyMax - weightKg;

  return {
    bmi,
    category,
    heightMeters,
    weightKg,
    healthyMin,
    healthyMax,
    weightToHealthy,
  };
}
