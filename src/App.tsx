import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import StudentDetail from './components/StudentDetail';
import PNIEvaluation from './components/PNIEvaluation';
import EthicsPrivacy from './components/EthicsPrivacy';
import ImportExport from './components/ImportExport';
import { Student, Filters } from './types';
import { getAppData } from './utils/storage';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [filters, setFilters] = useState<Filters>({
    programa: '',
    semestre: '',
    riskLevel: '',
    socioeconomico: '',
    beca: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      loadData();
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Error al cargar los datos');
      setLoading(false);
    }
  }, []);

  const loadData = () => {
    try {
      const data = getAppData();
      setStudents(data.students);
    } catch (err) {
      console.error('Error in loadData:', err);
      throw err;
    }
  };

  const handleStudentSelect = (student: Student) => {
    setSelectedStudent(student);
  };

  const handleBackToList = () => {
    setSelectedStudent(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando aplicación...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    try {
      // Página de estudiantes
      if (currentPage === 'students') {
        return selectedStudent ? (
          <StudentDetail student={selectedStudent} onBack={handleBackToList} />
        ) : (
          <StudentList students={students} onStudentSelect={handleStudentSelect} />
        );
      }

      // Resto de páginas
      switch (currentPage) {
        case 'dashboard':
          return (
            <Dashboard
              students={students}
              filters={filters}
              onFiltersChange={setFilters}
            />
          );
        case 'pni':
          return <PNIEvaluation />;
        case 'ethics':
          return <EthicsPrivacy students={students} />;
        case 'import-export':
          return <ImportExport onDataImported={loadData} />;
        default:
          return (
            <Dashboard
              students={students}
              filters={filters}
              onFiltersChange={setFilters}
            />
          );
      }
    } catch (err) {
      console.error('Error rendering content:', err);
      return (
        <div className="p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error al renderizar el contenido</p>
            <p>Por favor, recarga la página</p>
          </div>
        </div>
      );
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderContent()}
    </Layout>
  );
}

export default App;
