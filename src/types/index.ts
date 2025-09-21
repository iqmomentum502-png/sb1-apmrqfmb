export interface Student {
  student_id: string;
  nombre: string;
  programa: string;
  semestre: number;
  promedio: number;
  materias_reprobadas: number;
  asistencia_pct: number;
  lms_actividad_pct: number;
  socioeconomico_flag: boolean;
  beca_flag: boolean;
  tutorias_recibidas: number;
  genero?: string;
  risk_score?: number;
  risk_level?: 'Alto' | 'Medio' | 'Bajo';
}

export interface Intervention {
  id: string;
  student_id: string;
  description: string;
  date: string;
  created_at: string;
}

export interface AppData {
  students: Student[];
  interventions: Intervention[];
  lastUpdated: string;
}

export interface KPIs {
  totalStudents: number;
  highRiskPercentage: number;
  mediumRiskPercentage: number;
  averageGrade: number;
  averageAttendance: number;
}

export interface Filters {
  programa: string;
  semestre: string;
  riskLevel: string;
  socioeconomico: string;
  beca: string;
}

export interface PNIEvaluation {
  positivo: string[];
  negativo: string[];
  incognita: string[];
  lastUpdated: string;
}