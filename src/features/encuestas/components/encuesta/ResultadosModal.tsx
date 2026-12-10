import { useState } from 'react';
import { Download, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import type { EncuestaResultados } from '../../services/encuestasService';

type ResultadoPregunta = EncuestaResultados['resultados_por_pregunta'][number];

interface ResultadosModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  totalRespuestas: number;
  resultadosPorPregunta: ResultadoPregunta[];
  isLoading: boolean;
  onExportCsv: () => void;
}

export function ResultadosModal({
  open,
  onClose,
  title,
  totalRespuestas,
  resultadosPorPregunta,
  isLoading,
  onExportCsv,
}: ResultadosModalProps) {
  const [preguntasExpandidas, setPreguntasExpandidas] = useState<number[]>([]);

  const alternarRespuestas = (preguntaId: number) => {
    setPreguntasExpandidas((actuales) =>
      actuales.includes(preguntaId)
        ? actuales.filter((id) => id !== preguntaId)
        : [...actuales, preguntaId]
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={(abierto) => {
        if (!abierto) {
          setPreguntasExpandidas([]);
          onClose();
        }
      }}
      title={title}
      description="Resumen de resultados de la encuesta"
      className="w-[95vw] max-w-5xl"
      bodyClassName="max-h-[85vh]"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-brand-primary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{totalRespuestas.toLocaleString('es-CO')}</p>
            <p className="text-sm text-slate-500">Respuestas recibidas</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-brand-primary" />
          </div>
        ) : resultadosPorPregunta.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No hay respuestas registradas aún.
          </p>
        ) : (
          <div className="max-h-[62vh] space-y-4 overflow-y-auto pr-2">
            {resultadosPorPregunta.map((r, idx) => {
              const expandida = preguntasExpandidas.includes(r.pregunta_id);
              const respuestasTexto = r.respuestas_texto ?? [];
              const respuestasVisibles = expandida ? respuestasTexto : respuestasTexto.slice(0, 3);
              return (
                <section
                  key={r.pregunta_id ?? idx}
                  className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold leading-snug text-slate-800">
                      <span className="mr-1 font-mono text-slate-400">{idx + 1}.</span>
                      {r.texto}
                    </p>
                    <div className="flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-500">
                      <Users className="h-3 w-3" />
                      {r.total_respuestas}
                    </div>
                  </div>

                  {(r.tipo === 'texto_libre' || r.tipo === 'fecha') && respuestasTexto.length > 0 && (
                    <div className="space-y-2">
                      <div className={expandida ? 'max-h-56 space-y-1.5 overflow-y-auto pr-1' : 'space-y-1.5'}>
                        {respuestasVisibles.map((respuesta, i) => (
                          <div
                            key={i}
                            className="rounded border border-slate-200 bg-white px-3 py-2 text-xs italic text-slate-600 break-words"
                          >
                            “{respuesta}”
                          </div>
                        ))}
                      </div>
                      {respuestasTexto.length > 3 && (
                        <button
                          type="button"
                          className="flex items-center gap-1 text-xs font-medium text-brand-primary hover:underline"
                          onClick={() => alternarRespuestas(r.pregunta_id)}
                          aria-expanded={expandida}
                        >
                          {expandida ? (
                            <><ChevronUp className="h-3.5 w-3.5" /> Mostrar menos</>
                          ) : (
                            <><ChevronDown className="h-3.5 w-3.5" /> Ver las {respuestasTexto.length} respuestas</>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  {r.distribucion && Object.keys(r.distribucion).length > 0 && (
                    <div className="space-y-2">
                      {Object.entries(r.distribucion).map(([opcion, cantidad]) => {
                        const porcentaje = r.total_respuestas > 0
                          ? Math.round((cantidad / r.total_respuestas) * 100)
                          : 0;
                        return (
                          <div key={opcion} className="flex items-center gap-3">
                            <span className="w-28 shrink-0 break-words text-xs text-slate-600 sm:w-40" title={opcion}>
                              {opcion}
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-brand-primary"
                                style={{ width: `${porcentaje}%` }}
                              />
                            </div>
                            <span className="w-20 shrink-0 text-right text-xs text-slate-500">
                              {cantidad} ({porcentaje}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {r.tipo === 'escala_likert' && r.promedio != null && (
                    <p className="text-xs text-slate-500">
                      Promedio: <span className="font-bold text-brand-primary">{Number(r.promedio).toFixed(2)}</span>
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onExportCsv}
            disabled={isLoading || resultadosPorPregunta.length === 0}
            title="Exportar resultados a CSV"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Exportar CSV
          </Button>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </Modal>
  );
}
