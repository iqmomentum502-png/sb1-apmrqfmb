import { Student } from '../types';

export function calculateRiskScore(student: Student): { risk_score: number; risk_level: 'Alto' | 'Medio' | 'Bajo' } {
  // Detectar escala del promedio
  const isScale100 = student.promedio > 10;
  const promedioNorm = isScale100 
    ? student.promedio / 100 
    : student.promedio / 10;

  // Calcular risk_score según la fórmula especificada
  const risk_score = 
    0.35 * (1 - promedioNorm) +
    0.20 * Math.min(student.materias_reprobadas / 5, 1) +
    0.15 * (1 - student.asistencia_pct / 100) +
    0.10 * (1 - student.lms_actividad_pct / 100) +
    0.10 * (student.socioeconomico_flag ? 1 : 0) +
    0.05 * (student.beca_flag ? 0 : 1) +
    0.05 * Math.max(1 - student.tutorias_recibidas / 3, 0);

  // Clasificación
  let risk_level: 'Alto' | 'Medio' | 'Bajo';
  if (risk_score >= 0.60) {
    risk_level = 'Alto';
  } else if (risk_score >= 0.40) {
    risk_level = 'Medio';
  } else {
    risk_level = 'Bajo';
  }

  return { risk_score, risk_level };
}

export function generateInterventionSuggestions(student: Student): string[] {
  const suggestions: string[] = [];

  if (student.risk_level === 'Alto') {
    if (student.asistencia_pct < 70) {
      suggestions.push('Canalizar a tutoría académica inmediata por baja asistencia');
    }
    if (student.socioeconomico_flag) {
      suggestions.push('Revisión de apoyos económicos y becas disponibles');
    }
    if (student.materias_reprobadas > 2) {
      suggestions.push('Plan de regularización académica urgente');
    }
  }

  if (student.promedio < (student.promedio > 10 ? 60 : 6) && student.tutorias_recibidas < 2) {
    suggestions.push('Plan de regularización + tutorías semanales');
  }

  if (student.lms_actividad_pct < 50) {
    suggestions.push('Capacitación en uso de plataforma LMS y seguimiento digital');
  }

  if (student.risk_level === 'Medio' && !student.beca_flag && student.socioeconomico_flag) {
    suggestions.push('Evaluación para programas de apoyo estudiantil');
  }

  if (suggestions.length === 0) {
    suggestions.push('Continuar con seguimiento regular y monitoreo académico');
  }

  return suggestions;
}