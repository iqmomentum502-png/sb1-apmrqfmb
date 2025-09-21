import React, { useState } from 'react';
import { ArrowLeft, Plus, Calendar, AlertTriangle, User, BookOpen, TrendingDown, TrendingUp } from 'lucide-react';
import { Student, Intervention } from '../types';
import { generateInterventionSuggestions } from '../utils/riskModel';
import { addIntervention, getAppData } from '../utils/storage';

interface StudentDetailProps {
  student: Student;
  onBack: () => void;
}

export default function StudentDetail({ student, onBack }: StudentDetailProps) {
  const [showAddIntervention, setShowAddIntervention] = useState(false);
  const [interventionText, setInterventionText] = useState('');
  const [interventions, setInterventions] = useState<Intervention[]>(() => {
    const data = getAppData();
    return data.interventions.filter(i => i.student_id === student.student_id);
  });

  const suggestions = generateInterventionSuggestions(student);

  const handleAddIntervention = () => {
    if (interventionText.trim()) {
      const intervention = {
        student_id: student.student_id,
        description: interventionText.trim(),
        date: new Date().toISOString().split('T')[0]
      };
      
      addIntervention(intervention);
      
      // Actualizar la lista local
      const data = getAppData();
      setInterventions(data.interventions.filter(i => i.student_id === student.student_id));
      
      setInterventionText('');
      setShowAddIntervention(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Alto': return 'text-red-600 bg-red-50 border-red-200';
      case 'Medio': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Bajo': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getMetricIcon = (value: number, threshold: number, reverse = false) => {
    const isGood = reverse ? value < threshold : value > threshold;
    return isGood ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5 mr-1" />
          Volver a la lista
        </button>
      </div>

      {/* Información básica del estudiante */}
      <div className="bg-white shadow-sm border rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.nombre}</h2>
              <p className="text-gray-600">ID: {student.student_id}</p>
              <p className="text-gray-600">{student.programa} - Semestre {student.semestre}</p>
              {student.genero && <p className="text-gray-600">Género: {student.genero}</p>}
            </div>
          </div>
          <div className={`px-4 py-2 rounded-lg border-2 ${getRiskColor(student.risk_level || 'Bajo')}`}>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-semibold">Riesgo {student.risk_level || 'Bajo'}</span>
            </div>
            <p className="text-sm mt-1">Score: {(student.risk_score || 0).toFixed(3)}</p>
          </div>
        </div>
      </div>

      {/* Métricas del estudiante */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Promedio</p>
              <p className="text-2xl font-bold text-gray-900">{student.promedio.toFixed(1)}</p>
            </div>
            {getMetricIcon(student.promedio, student.promedio > 10 ? 70 : 7)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Asistencia</p>
              <p className="text-2xl font-bold text-gray-900">{student.asistencia_pct}%</p>
            </div>
            {getMetricIcon(student.asistencia_pct, 80)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Actividad LMS</p>
              <p className="text-2xl font-bold text-gray-900">{student.lms_actividad_pct}%</p>
            </div>
            {getMetricIcon(student.lms_actividad_pct, 70)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Materias Reprobadas</p>
              <p className="text-2xl font-bold text-gray-900">{student.materias_reprobadas}</p>
            </div>
            {getMetricIcon(student.materias_reprobadas, 2, true)}
          </div>
        </div>
      </div>

      {/* Información adicional */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Información Adicional</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Tutorías recibidas:</span>
              <span className="font-medium">{student.tutorias_recibidas}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Situación socioeconómica:</span>
              <span className={`px-2 py-1 rounded text-sm ${student.socioeconomico_flag ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>
                {student.socioeconomico_flag ? 'Vulnerable' : 'Estable'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Beca:</span>
              <span className={`px-2 py-1 rounded text-sm ${student.beca_flag ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                {student.beca_flag ? 'Sí' : 'No'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Sugerencias de Intervención</h3>
          <div className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-2">
                <BookOpen className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intervenciones registradas */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Intervenciones Registradas</h3>
          <button
            onClick={() => setShowAddIntervention(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar Intervención</span>
          </button>
        </div>

        {showAddIntervention && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <textarea
              value={interventionText}
              onChange={(e) => setInterventionText(e.target.value)}
              placeholder="Describe la intervención realizada..."
              className="w-full p-3 border border-gray-300 rounded-md resize-none"
              rows={3}
            />
            <div className="flex justify-end space-x-2 mt-3">
              <button
                onClick={() => setShowAddIntervention(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddIntervention}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Guardar
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {interventions.length > 0 ? (
            interventions.map((intervention) => (
              <div key={intervention.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{intervention.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(intervention.date).toLocaleDateString('es-ES')} - 
                    Registrado el {new Date(intervention.created_at).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No hay intervenciones registradas</p>
          )}
        </div>
      </div>
    </div>
  );
}