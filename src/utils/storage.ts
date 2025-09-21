import { AppData, Student, Intervention, PNIEvaluation } from '../types';
import { calculateRiskScore } from './riskModel';

const STORAGE_KEY = 'eficiencia_terminal_uv';
const PNI_STORAGE_KEY = 'eficiencia_terminal_uv_pni';

export function saveAppData(data: Partial<AppData>): void {
  const currentData = getAppData();
  const updatedData: AppData = {
    ...currentData,
    ...data,
    lastUpdated: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
}

export function getAppData(): AppData {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error parsing stored data:', error);
      // Si hay error, usar datos por defecto
    }
  }
  
  // Datos de ejemplo
  const exampleStudents: Student[] = [
    {
      student_id: 'EST001',
      nombre: 'María González López',
      programa: 'Ingeniería en Sistemas',
      semestre: 6,
      promedio: 8.5,
      materias_reprobadas: 1,
      asistencia_pct: 85,
      lms_actividad_pct: 90,
      socioeconomico_flag: false,
      beca_flag: true,
      tutorias_recibidas: 2,
      genero: 'Femenino'
    },
    {
      student_id: 'EST002',
      nombre: 'Carlos Rodríguez Pérez',
      programa: 'Administración',
      semestre: 4,
      promedio: 6.8,
      materias_reprobadas: 3,
      asistencia_pct: 65,
      lms_actividad_pct: 45,
      socioeconomico_flag: true,
      beca_flag: false,
      tutorias_recibidas: 1,
      genero: 'Masculino'
    },
    {
      student_id: 'EST003',
      nombre: 'Ana Martínez Silva',
      programa: 'Psicología',
      semestre: 8,
      promedio: 9.2,
      materias_reprobadas: 0,
      asistencia_pct: 95,
      lms_actividad_pct: 88,
      socioeconomico_flag: false,
      beca_flag: true,
      tutorias_recibidas: 3,
      genero: 'Femenino'
    },
    {
      student_id: 'EST004',
      nombre: 'Luis Fernando Castro',
      programa: 'Ingeniería Civil',
      semestre: 5,
      promedio: 7.1,
      materias_reprobadas: 2,
      asistencia_pct: 78,
      lms_actividad_pct: 72,
      socioeconomico_flag: true,
      beca_flag: true,
      tutorias_recibidas: 2,
      genero: 'Masculino'
    },
    {
      student_id: 'EST005',
      nombre: 'Patricia Hernández Ruiz',
      programa: 'Contaduría',
      semestre: 3,
      promedio: 5.9,
      materias_reprobadas: 4,
      asistencia_pct: 55,
      lms_actividad_pct: 38,
      socioeconomico_flag: true,
      beca_flag: false,
      tutorias_recibidas: 0,
      genero: 'Femenino'
    }
  ];

  // Calcular risk scores para los datos de ejemplo
  const studentsWithRisk = exampleStudents.map(student => {
    const { risk_score, risk_level } = calculateRiskScore(student);
    return { ...student, risk_score, risk_level };
  });

  return {
    students: studentsWithRisk,
    interventions: [],
    lastUpdated: new Date().toISOString()
  };
}

export function addIntervention(intervention: Omit<Intervention, 'id' | 'created_at'>): void {
  const data = getAppData();
  const newIntervention: Intervention = {
    ...intervention,
    id: Date.now().toString(),
    created_at: new Date().toISOString()
  };
  
  data.interventions.push(newIntervention);
  saveAppData(data);
}

export function updateStudents(students: Student[]): void {
  const studentsWithRisk = students.map(student => {
    const { risk_score, risk_level } = calculateRiskScore(student);
    return { ...student, risk_score, risk_level };
  });
  
  saveAppData({ students: studentsWithRisk });
}

export function exportToJSON(): string {
  const data = getAppData();
  return JSON.stringify(data, null, 2);
}

export function exportRiskStudentsToCSV(): string {
  const data = getAppData();
  const riskStudents = data.students.filter(s => s.risk_level === 'Alto' || s.risk_level === 'Medio');
  
  const headers = [
    'student_id', 'nombre', 'programa', 'semestre', 'promedio', 
    'materias_reprobadas', 'asistencia_pct', 'risk_level', 'risk_score',
    'ultima_intervencion'
  ];
  
  const rows = riskStudents.map(student => {
    const lastIntervention = data.interventions
      .filter(i => i.student_id === student.student_id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
    
    return [
      student.student_id,
      student.nombre,
      student.programa,
      student.semestre,
      student.promedio,
      student.materias_reprobadas,
      student.asistencia_pct,
      student.risk_level,
      student.risk_score?.toFixed(3) || '0',
      lastIntervention?.description || 'Sin intervenciones'
    ];
  });
  
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

// PNI Storage functions
export function savePNIEvaluation(pni: Omit<PNIEvaluation, 'lastUpdated'>): void {
  const evaluation: PNIEvaluation = {
    ...pni,
    lastUpdated: new Date().toISOString()
  };
  localStorage.setItem(PNI_STORAGE_KEY, JSON.stringify(evaluation));
}

export function getPNIEvaluation(): PNIEvaluation {
  const stored = localStorage.getItem(PNI_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  
  return {
    positivo: [],
    negativo: [],
    incognita: [],
    lastUpdated: new Date().toISOString()
  };
}