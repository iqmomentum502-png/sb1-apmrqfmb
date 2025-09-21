import React, { useMemo } from 'react';
import { Shield, AlertTriangle, Info, Users, Lock, Eye } from 'lucide-react';
import { Student } from '../types';

interface EthicsPrivacyProps {
  students: Student[];
}

export default function EthicsPrivacy({ students }: EthicsPrivacyProps) {
  const biasAnalysis = useMemo(() => {
    if (students.length === 0) return null;

    const analysis = {
      gender: { male: 0, female: 0, other: 0, maleRisk: 0, femaleRisk: 0, otherRisk: 0 },
      socioeconomic: { vulnerable: 0, stable: 0, vulnerableRisk: 0, stableRisk: 0 }
    };

    students.forEach(student => {
      // Análisis por género
      if (student.genero) {
        const gender = student.genero.toLowerCase();
        if (gender.includes('masculino') || gender.includes('hombre')) {
          analysis.gender.male++;
          if (student.risk_level === 'Alto' || student.risk_level === 'Medio') {
            analysis.gender.maleRisk++;
          }
        } else if (gender.includes('femenino') || gender.includes('mujer')) {
          analysis.gender.female++;
          if (student.risk_level === 'Alto' || student.risk_level === 'Medio') {
            analysis.gender.femaleRisk++;
          }
        } else {
          analysis.gender.other++;
          if (student.risk_level === 'Alto' || student.risk_level === 'Medio') {
            analysis.gender.otherRisk++;
          }
        }
      }

      // Análisis socioeconómico
      if (student.socioeconomico_flag) {
        analysis.socioeconomic.vulnerable++;
        if (student.risk_level === 'Alto' || student.risk_level === 'Medio') {
          analysis.socioeconomic.vulnerableRisk++;
        }
      } else {
        analysis.socioeconomic.stable++;
        if (student.risk_level === 'Alto' || student.risk_level === 'Medio') {
          analysis.socioeconomic.stableRisk++;
        }
      }
    });

    // Calcular porcentajes de riesgo
    const maleRiskPct = analysis.gender.male > 0 ? (analysis.gender.maleRisk / analysis.gender.male) * 100 : 0;
    const femaleRiskPct = analysis.gender.female > 0 ? (analysis.gender.femaleRisk / analysis.gender.female) * 100 : 0;
    const vulnerableRiskPct = analysis.socioeconomic.vulnerable > 0 ? (analysis.socioeconomic.vulnerableRisk / analysis.socioeconomic.vulnerable) * 100 : 0;
    const stableRiskPct = analysis.socioeconomic.stable > 0 ? (analysis.socioeconomic.stableRisk / analysis.socioeconomic.stable) * 100 : 0;

    const genderBias = Math.abs(maleRiskPct - femaleRiskPct);
    const socioeconomicBias = Math.abs(vulnerableRiskPct - stableRiskPct);

    return {
      gender: {
        male: analysis.gender.male,
        female: analysis.gender.female,
        maleRiskPct,
        femaleRiskPct,
        bias: genderBias,
        hasBias: genderBias > 15
      },
      socioeconomic: {
        vulnerable: analysis.socioeconomic.vulnerable,
        stable: analysis.socioeconomic.stable,
        vulnerableRiskPct,
        stableRiskPct,
        bias: socioeconomicBias,
        hasBias: socioeconomicBias > 15
      }
    };
  }, [students]);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Shield className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ética y Privacidad</h2>
          <p className="text-gray-600">Consideraciones éticas y análisis de sesgos del sistema</p>
        </div>
      </div>

      {/* Aviso de Privacidad */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Lock className="h-6 w-6 text-blue-600 mt-1" />
          <div>
            <h3 className="text-lg font-medium text-blue-900 mb-2">Aviso de Privacidad</h3>
            <div className="text-blue-800 space-y-2">
              <p>
                <strong>Almacenamiento Local:</strong> Todos los datos se almacenan únicamente en el navegador 
                del usuario (localStorage). No se envían datos a servidores externos.
              </p>
              <p>
                <strong>Finalidad Académica:</strong> Este sistema está diseñado exclusivamente para fines 
                académicos y de investigación educativa.
              </p>
              <p>
                <strong>Responsabilidad:</strong> El usuario es responsable del manejo ético de los datos 
                estudiantiles y debe cumplir con las políticas institucionales de privacidad.
              </p>
              <p>
                <strong>Recomendación:</strong> No utilizar datos reales de estudiantes sin el consentimiento 
                apropiado y la autorización institucional correspondiente.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Análisis de Sesgos */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Eye className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-medium text-gray-900">Análisis de Sesgos</h3>
        </div>

        {biasAnalysis ? (
          <div className="space-y-6">
            {/* Sesgo por Género */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Disparidad por Género</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Estudiantes Masculinos</p>
                  <p className="text-lg font-semibold">{biasAnalysis.gender.male}</p>
                  <p className="text-sm text-gray-600">
                    Riesgo: {biasAnalysis.gender.maleRiskPct.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Estudiantes Femeninos</p>
                  <p className="text-lg font-semibold">{biasAnalysis.gender.female}</p>
                  <p className="text-sm text-gray-600">
                    Riesgo: {biasAnalysis.gender.femaleRiskPct.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className={`mt-3 p-3 rounded-lg flex items-center space-x-2 ${
                biasAnalysis.gender.hasBias ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
              }`}>
                {biasAnalysis.gender.hasBias ? (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                ) : (
                  <Info className="h-5 w-5 text-green-600" />
                )}
                <p className={`text-sm ${biasAnalysis.gender.hasBias ? 'text-red-800' : 'text-green-800'}`}>
                  {biasAnalysis.gender.hasBias ? (
                    `⚠️ Posible sesgo detectado: diferencia de ${biasAnalysis.gender.bias.toFixed(1)}% en riesgo por género`
                  ) : (
                    `✅ No se detecta sesgo significativo por género (diferencia: ${biasAnalysis.gender.bias.toFixed(1)}%)`
                  )}
                </p>
              </div>
            </div>

            {/* Sesgo Socioeconómico */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Disparidad Socioeconómica</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Situación Vulnerable</p>
                  <p className="text-lg font-semibold">{biasAnalysis.socioeconomic.vulnerable}</p>
                  <p className="text-sm text-gray-600">
                    Riesgo: {biasAnalysis.socioeconomic.vulnerableRiskPct.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Situación Estable</p>
                  <p className="text-lg font-semibold">{biasAnalysis.socioeconomic.stable}</p>
                  <p className="text-sm text-gray-600">
                    Riesgo: {biasAnalysis.socioeconomic.stableRiskPct.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className={`mt-3 p-3 rounded-lg flex items-center space-x-2 ${
                biasAnalysis.socioeconomic.hasBias ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
              }`}>
                {biasAnalysis.socioeconomic.hasBias ? (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                ) : (
                  <Info className="h-5 w-5 text-green-600" />
                )}
                <p className={`text-sm ${biasAnalysis.socioeconomic.hasBias ? 'text-red-800' : 'text-green-800'}`}>
                  {biasAnalysis.socioeconomic.hasBias ? (
                    `⚠️ Posible sesgo detectado: diferencia de ${biasAnalysis.socioeconomic.bias.toFixed(1)}% en riesgo socioeconómico`
                  ) : (
                    `✅ No se detecta sesgo significativo socioeconómico (diferencia: ${biasAnalysis.socioeconomic.bias.toFixed(1)}%)`
                  )}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            No hay datos suficientes para realizar el análisis de sesgos
          </p>
        )}
      </div>

      {/* Consideraciones Éticas */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-medium text-gray-900">Consideraciones Éticas</h3>
        </div>
        
        <div className="space-y-4">
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-medium text-gray-900">Transparencia del Modelo</h4>
            <p className="text-gray-700 text-sm mt-1">
              El modelo de riesgo utiliza factores académicos y socioeconómicos claramente definidos. 
              Los pesos asignados son transparentes y pueden ser auditados.
            </p>
          </div>
          
          <div className="border-l-4 border-green-500 pl-4">
            <h4 className="font-medium text-gray-900">Uso Responsable</h4>
            <p className="text-gray-700 text-sm mt-1">
              Las predicciones deben usarse como herramienta de apoyo, no como decisión final. 
              Siempre debe considerarse el contexto individual de cada estudiante.
            </p>
          </div>
          
          <div className="border-l-4 border-yellow-500 pl-4">
            <h4 className="font-medium text-gray-900">Monitoreo Continuo</h4>
            <p className="text-gray-700 text-sm mt-1">
              Es importante revisar regularmente el desempeño del modelo y ajustar los parámetros 
              para evitar sesgos sistemáticos.
            </p>
          </div>
          
          <div className="border-l-4 border-red-500 pl-4">
            <h4 className="font-medium text-gray-900">Limitaciones</h4>
            <p className="text-gray-700 text-sm mt-1">
              El modelo no considera factores personales, familiares o de salud mental que pueden 
              influir significativamente en el rendimiento académico.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}