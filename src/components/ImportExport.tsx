import React, { useState, useRef } from 'react';
import { Upload, Download, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { parseCSV } from '../utils/csvParser';
import { updateStudents, exportToJSON, exportRiskStudentsToCSV } from '../utils/storage';

interface ImportExportProps {
  onDataImported: () => void;
}

export default function ImportExport({ onDataImported }: ImportExportProps) {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string; errors?: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const text = await file.text();
      const result = parseCSV(text);

      if (result.success && result.data) {
        updateStudents(result.data);
        setImportResult({
          success: true,
          message: `Se importaron ${result.data.length} estudiantes correctamente.`,
          errors: result.errors
        });
        onDataImported();
      } else {
        setImportResult({
          success: false,
          message: 'Error al procesar el archivo CSV.',
          errors: result.errors
        });
      }
    } catch (error) {
      setImportResult({
        success: false,
        message: 'Error al leer el archivo. Asegúrate de que sea un archivo CSV válido.',
        errors: [`Error técnico: ${error}`]
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExportJSON = () => {
    const jsonData = exportToJSON();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eficiencia_terminal_uv_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportRiskCSV = () => {
    const csvData = exportRiskStudentsToCSV();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `estudiantes_en_riesgo_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const csvTemplate = `student_id,nombre,programa,semestre,promedio,materias_reprobadas,asistencia_pct,lms_actividad_pct,socioeconomico_flag,beca_flag,tutorias_recibidas,genero
EST001,Juan Pérez López,Ingeniería en Sistemas,5,8.2,1,85,90,false,true,2,Masculino
EST002,María González Silva,Administración,3,7.5,2,78,75,true,false,1,Femenino`;

  const downloadTemplate = () => {
    const blob = new Blob([csvTemplate], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'plantilla_estudiantes.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Importar/Exportar Datos</h2>
        <p className="text-gray-600 mt-1">Gestiona la carga y descarga de información del sistema</p>
      </div>

      {/* Importar Datos */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Upload className="h-6 w-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Importar Datos de Estudiantes</h3>
        </div>

        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Formato Requerido</h4>
            <p className="text-blue-800 text-sm mb-3">
              El archivo CSV debe contener las siguientes columnas en este orden exacto:
            </p>
            <div className="bg-white p-3 rounded border text-xs font-mono overflow-x-auto">
              student_id, nombre, programa, semestre, promedio, materias_reprobadas, 
              asistencia_pct, lms_actividad_pct, socioeconomico_flag, beca_flag, 
              tutorias_recibidas, genero (opcional)
            </div>
            <button
              onClick={downloadTemplate}
              className="mt-3 text-blue-600 hover:text-blue-800 text-sm underline"
            >
              Descargar plantilla de ejemplo
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{importing ? 'Importando...' : 'Seleccionar archivo CSV'}</span>
            </button>
          </div>

          {importResult && (
            <div className={`p-4 rounded-lg border ${
              importResult.success 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start space-x-2">
                {importResult.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${
                    importResult.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {importResult.message}
                  </p>
                  {importResult.errors && importResult.errors.length > 0 && (
                    <div className="mt-2">
                      <p className={`text-sm ${
                        importResult.success ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {importResult.success ? 'Advertencias:' : 'Errores encontrados:'}
                      </p>
                      <ul className={`text-sm mt-1 space-y-1 ${
                        importResult.success ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {importResult.errors.slice(0, 5).map((error, index) => (
                          <li key={index}>• {error}</li>
                        ))}
                        {importResult.errors.length > 5 && (
                          <li>• ... y {importResult.errors.length - 5} errores más</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Exportar Datos */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Download className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-medium text-gray-900">Exportar Datos</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-gray-900">Proyecto Completo (JSON)</h4>
            </div>
            <p className="text-gray-600 text-sm mb-3">
              Exporta todos los datos del proyecto incluyendo estudiantes, intervenciones y configuración.
            </p>
            <button
              onClick={handleExportJSON}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Descargar JSON
            </button>
          </div>

          <div className="border rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <FileText className="h-5 w-5 text-red-600" />
              <h4 className="font-medium text-gray-900">Estudiantes en Riesgo (CSV)</h4>
            </div>
            <p className="text-gray-600 text-sm mb-3">
              Exporta únicamente los estudiantes con riesgo alto o medio con sus datos clave.
            </p>
            <button
              onClick={handleExportRiskCSV}
              className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Descargar CSV
            </button>
          </div>
        </div>
      </div>

      {/* Información adicional */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-900">Importante</h4>
            <ul className="text-yellow-800 text-sm mt-1 space-y-1">
              <li>• Los datos se almacenan localmente en tu navegador</li>
              <li>• Al importar nuevos datos, se reemplazarán los datos actuales</li>
              <li>• Asegúrate de exportar tus datos antes de importar nuevos</li>
              <li>• Los archivos CSV deben usar codificación UTF-8</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}