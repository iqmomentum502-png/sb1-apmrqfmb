import { Student } from '../types';

export interface CSVParseResult {
  success: boolean;
  data?: Student[];
  errors?: string[];
}

export function parseCSV(csvContent: string): CSVParseResult {
  const errors: string[] = [];
  const lines = csvContent.trim().split('\n');
  
  if (lines.length < 2) {
    return { success: false, errors: ['El archivo CSV debe contener al menos una fila de encabezados y una fila de datos'] };
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  // Validar encabezados requeridos
  const requiredHeaders = [
    'student_id', 'nombre', 'programa', 'semestre', 'promedio', 
    'materias_reprobadas', 'asistencia_pct', 'lms_actividad_pct',
    'socioeconomico_flag', 'beca_flag', 'tutorias_recibidas'
  ];

  const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));
  if (missingHeaders.length > 0) {
    return { 
      success: false, 
      errors: [`Faltan las siguientes columnas requeridas: ${missingHeaders.join(', ')}`] 
    };
  }

  const students: Student[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    
    if (values.length < requiredHeaders.length) {
      errors.push(`Fila ${i + 1}: Número insuficiente de columnas`);
      continue;
    }

    try {
      const student: Student = {
        student_id: values[headers.indexOf('student_id')],
        nombre: values[headers.indexOf('nombre')],
        programa: values[headers.indexOf('programa')],
        semestre: parseInt(values[headers.indexOf('semestre')]),
        promedio: parseFloat(values[headers.indexOf('promedio')]),
        materias_reprobadas: parseInt(values[headers.indexOf('materias_reprobadas')]),
        asistencia_pct: parseFloat(values[headers.indexOf('asistencia_pct')]),
        lms_actividad_pct: parseFloat(values[headers.indexOf('lms_actividad_pct')]),
        socioeconomico_flag: values[headers.indexOf('socioeconomico_flag')].toLowerCase() === 'true' || values[headers.indexOf('socioeconomico_flag')] === '1',
        beca_flag: values[headers.indexOf('beca_flag')].toLowerCase() === 'true' || values[headers.indexOf('beca_flag')] === '1',
        tutorias_recibidas: parseInt(values[headers.indexOf('tutorias_recibidas')]),
      };

      // Agregar género si existe
      const generoIndex = headers.indexOf('genero');
      if (generoIndex !== -1 && values[generoIndex]) {
        student.genero = values[generoIndex];
      }

      // Validaciones
      if (!student.student_id || !student.nombre || !student.programa) {
        errors.push(`Fila ${i + 1}: Faltan campos obligatorios (student_id, nombre, programa)`);
        continue;
      }

      if (isNaN(student.semestre) || student.semestre < 1) {
        errors.push(`Fila ${i + 1}: Semestre debe ser un número mayor a 0`);
        continue;
      }

      if (isNaN(student.promedio) || student.promedio < 0) {
        errors.push(`Fila ${i + 1}: Promedio debe ser un número válido`);
        continue;
      }

      if (isNaN(student.materias_reprobadas) || student.materias_reprobadas < 0) {
        errors.push(`Fila ${i + 1}: Materias reprobadas debe ser un número mayor o igual a 0`);
        continue;
      }

      if (isNaN(student.asistencia_pct) || student.asistencia_pct < 0 || student.asistencia_pct > 100) {
        errors.push(`Fila ${i + 1}: Asistencia debe ser un porcentaje entre 0 y 100`);
        continue;
      }

      if (isNaN(student.lms_actividad_pct) || student.lms_actividad_pct < 0 || student.lms_actividad_pct > 100) {
        errors.push(`Fila ${i + 1}: Actividad LMS debe ser un porcentaje entre 0 y 100`);
        continue;
      }

      students.push(student);
    } catch (error) {
      errors.push(`Fila ${i + 1}: Error al procesar los datos - ${error}`);
    }
  }

  if (students.length === 0 && errors.length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: students, errors: errors.length > 0 ? errors : undefined };
}