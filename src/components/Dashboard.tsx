import React, { useMemo } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Users, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';
import { Student, KPIs, Filters } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface DashboardProps {
  students: Student[];
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

export default function Dashboard({ students, filters, onFiltersChange }: DashboardProps) {
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      if (filters.programa && student.programa !== filters.programa) return false;
      if (filters.semestre && student.semestre.toString() !== filters.semestre) return false;
      if (filters.riskLevel && student.risk_level !== filters.riskLevel) return false;
      if (filters.socioeconomico === 'true' && !student.socioeconomico_flag) return false;
      if (filters.socioeconomico === 'false' && student.socioeconomico_flag) return false;
      if (filters.beca === 'true' && !student.beca_flag) return false;
      if (filters.beca === 'false' && student.beca_flag) return false;
      return true;
    });
  }, [students, filters]);

  const kpis: KPIs = useMemo(() => {
    const total = filteredStudents.length;
    const highRisk = filteredStudents.filter(s => s.risk_level === 'Alto').length;
    const mediumRisk = filteredStudents.filter(s => s.risk_level === 'Medio').length;
    const avgGrade = filteredStudents.reduce((sum, s) => sum + s.promedio, 0) / total || 0;
    const avgAttendance = filteredStudents.reduce((sum, s) => sum + s.asistencia_pct, 0) / total || 0;

    return {
      totalStudents: total,
      highRiskPercentage: (highRisk / total) * 100 || 0,
      mediumRiskPercentage: (mediumRisk / total) * 100 || 0,
      averageGrade: avgGrade,
      averageAttendance: avgAttendance
    };
  }, [filteredStudents]);

  // Datos para gráficas
  const riskLevelData = {
    labels: ['Bajo', 'Medio', 'Alto'],
    datasets: [{
      label: 'Estudiantes por Nivel de Riesgo',
      data: [
        filteredStudents.filter(s => s.risk_level === 'Bajo').length,
        filteredStudents.filter(s => s.risk_level === 'Medio').length,
        filteredStudents.filter(s => s.risk_level === 'Alto').length,
      ],
      backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
      borderColor: ['#059669', '#D97706', '#DC2626'],
      borderWidth: 1
    }]
  };

  const programData = {
    labels: [...new Set(filteredStudents.map(s => s.programa))],
    datasets: [{
      label: 'Estudiantes por Programa',
      data: [...new Set(filteredStudents.map(s => s.programa))].map(programa =>
        filteredStudents.filter(s => s.programa === programa).length
      ),
      backgroundColor: [
        '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#6B7280'
      ]
    }]
  };

  const semesterData = {
    labels: [...new Set(filteredStudents.map(s => s.semestre))].sort((a, b) => a - b),
    datasets: [{
      label: 'Promedio de Riesgo por Semestre',
      data: [...new Set(filteredStudents.map(s => s.semestre))].sort((a, b) => a - b).map(sem => {
        const semesterStudents = filteredStudents.filter(s => s.semestre === sem);
        return semesterStudents.reduce((sum, s) => sum + (s.risk_score || 0), 0) / semesterStudents.length || 0;
      }),
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4
    }]
  };

  const uniquePrograms = [...new Set(students.map(s => s.programa))];
  const uniqueSemesters = [...new Set(students.map(s => s.semestre))].sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Filtros</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Programa</label>
            <select
              value={filters.programa}
              onChange={(e) => onFiltersChange({ ...filters, programa: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              {uniquePrograms.map(programa => (
                <option key={programa} value={programa}>{programa}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Semestre</label>
            <select
              value={filters.semestre}
              onChange={(e) => onFiltersChange({ ...filters, semestre: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              {uniqueSemesters.map(sem => (
                <option key={sem} value={sem.toString()}>{sem}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nivel de Riesgo</label>
            <select
              value={filters.riskLevel}
              onChange={(e) => onFiltersChange({ ...filters, riskLevel: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              <option value="Alto">Alto</option>
              <option value="Medio">Medio</option>
              <option value="Bajo">Bajo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Socioeconómico</label>
            <select
              value={filters.socioeconomico}
              onChange={(e) => onFiltersChange({ ...filters, socioeconomico: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Beca</label>
            <select
              value={filters.beca}
              onChange={(e) => onFiltersChange({ ...filters, beca: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Estudiantes</p>
              <p className="text-2xl font-bold text-gray-900">{kpis.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">En Riesgo (Alto/Medio)</p>
              <p className="text-2xl font-bold text-gray-900">
                {(kpis.highRiskPercentage + kpis.mediumRiskPercentage).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Promedio General</p>
              <p className="text-2xl font-bold text-gray-900">{kpis.averageGrade.toFixed(1)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Asistencia Media</p>
              <p className="text-2xl font-bold text-gray-900">{kpis.averageAttendance.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Estudiantes por Nivel de Riesgo</h3>
          <Bar data={riskLevelData} options={{ responsive: true, maintainAspectRatio: false }} height={300} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Distribución por Programa</h3>
          <Pie data={programData} options={{ responsive: true, maintainAspectRatio: false }} height={300} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Evolución de Riesgo por Semestre</h3>
        <Line data={semesterData} options={{ responsive: true, maintainAspectRatio: false }} height={200} />
      </div>
    </div>
  );
}