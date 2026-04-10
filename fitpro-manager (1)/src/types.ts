export interface Student {
  id: string;
  name: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  goal: string;
}

export interface Evaluation {
  id: string;
  studentId: string;
  date: string;
  weight: number;
  height: number;
  imc: number;
  bodyFat: number;
  leanMass: number;
  measures: {
    arm: number;
    chest: number;
    waist: number;
    hips: number;
    leg: number;
  };
  performance?: {
    deadlift: number;
    pullups: number;
    benchPress: number;
    squat: number;
    vo2Max: number;
  };
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  load: string;
  notes: string;
}

export interface Workout {
  id: string;
  studentId: string;
  division: string; // A, B, C...
  exercises: Exercise[];
  updatedAt: string;
}
