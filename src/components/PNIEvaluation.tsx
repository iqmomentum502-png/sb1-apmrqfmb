import React, { useState, useEffect } from 'react';
import { Plus, Minus, Download, FileText } from 'lucide-react';
import { PNIEvaluation as PNIType } from '../types';
import { savePNIEvaluation, getPNIEvaluation } from '../utils/storage';

export default function PNIEvaluation() {
  const [pni, setPni] = useState<PNIType>(() => getPNIEvaluation());
  const [newItems, setNewItems] = useState({ positivo: '', negativo: '', incognita: '' });

  useEffect(() => {
    savePNIEvaluation(pni);
  }, [pni]);

  const addItem = (category: keyof Omit<PNIType, 'lastUpdated'>) => {
    if (newItems[category].trim()) {
      setPni(prev => ({
        ...prev,
        [category]: [...prev[category], newItems[category].trim()]
      }));
      setNewItems(prev => ({ ...prev, [category]: '' }));
    }
  };

  const removeItem = (category: keyof Omit<PNIType, 'lastUpdated'>, index: number) => {
    setPni(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }));
  };

  const exportToCSV = () => {
    const maxLength = Math.max(pni.positivo.length, pni.negativo.length, pni.incognita.length);
    const rows = [['Positivo', 'Negativo', 'Incógnita']];
    
    for (let i = 0; i < maxLength; i++) {
      rows.push([
        pni.positivo[i] || '',
        pni.negativo[i] || '',
        pni.incognita[i] || ''
      ]);
    }
    
    const csvContent = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'evaluacion_pni.csv';
    link.click();
  };

  const exportToPDF = () => {
    // Crear contenido HTML para imprimir
    const printContent = `
      <html>
        <head>
          <title>Evaluación PNI - Eficiencia Terminal UV</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #1f2937; text-align: center; }
            .section { margin-bottom: 30px; }
            .section h2 { color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; }
            ul { list-style-type: disc; padding-left: 20px; }
            li { margin-bottom: 8px; }
            .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>Evaluación PNI - Eficiencia Terminal UV</h1>
          <div class="section">
            <h2>Positivo</h2>
            <ul>
              ${pni.positivo.map(item => `<li>${item}</li>`).join('')}
            </ul>
          </div>
          <div class="section">
            <h2>Negativo</h2>
            <ul>
              ${pni.negativo.map(item => `<li>${item}</li>`).join('')}
            </ul>
          </div>
          <div class="section">
            <h2>Incógnita</h2>
            <ul>
              ${pni.incognita.map(item => `<li>${item}</li>`).join('')}
            </ul>
          </div>
          <div class="footer">
            <p>Generado el ${new Date().toLocaleDateString('es-ES')} - Por Lucio Álvarez Pérez</p>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const categories = [
    { key: 'positivo' as const, title: 'Positivo', color: 'green', description: 'Aspectos favorables del sistema' },
    { key: 'negativo' as const, title: 'Negativo', color: 'red', description: 'Aspectos a mejorar o problemáticos' },
    { key: 'incognita' as const, title: 'Incógnita', color: 'yellow', description: 'Dudas o aspectos por investigar' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Evaluación PNI</h2>
          <p className="text-gray-600 mt-1">Análisis Positivo, Negativo e Incógnita del sistema</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={exportToCSV}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            <Download className="h-4 w-4" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={exportToPDF}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <FileText className="h-4 w-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {categories.map(({ key, title, color, description }) => (
          <div key={key} className="bg-white rounded-lg shadow-sm border">
            <div className={`p-4 border-b bg-${color}-50 border-${color}-200`}>
              <h3 className={`text-lg font-medium text-${color}-800`}>{title}</h3>
              <p className={`text-sm text-${color}-600 mt-1`}>{description}</p>
            </div>
            
            <div className="p-4">
              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  value={newItems[key]}
                  onChange={(e) => setNewItems(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={`Agregar punto ${title.toLowerCase()}...`}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && addItem(key)}
                />
                <button
                  onClick={() => addItem(key)}
                  className={`px-3 py-2 bg-${color}-600 text-white rounded-md hover:bg-${color}-700`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {pni[key].map((item, index) => (
                  <div key={index} className="flex items-start space-x-2 p-2 bg-gray-50 rounded">
                    <span className="flex-1 text-sm text-gray-900">{item}</span>
                    <button
                      onClick={() => removeItem(key, index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {pni[key].length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No hay elementos agregados
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">¿Qué es la Evaluación PNI?</h4>
        <p className="text-blue-800 text-sm">
          La evaluación PNI (Positivo, Negativo, Incógnita) es una herramienta de análisis que permite 
          evaluar de manera estructurada los aspectos favorables, problemáticos y las dudas sobre el 
          sistema de eficiencia terminal. Esta evaluación ayuda a tomar decisiones informadas y 
          planificar mejoras futuras.
        </p>
      </div>
    </div>
  );
}