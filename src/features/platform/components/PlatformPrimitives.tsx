import { useEffect, useRef, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Search, X, Inbox, Info } from 'lucide-react';

export function Status({ children }: { children: string }) {
  const tone = ['Ativa', 'Ativo', 'Pago', 'Sucesso', 'Confirmado', 'Realizada'].includes(children) ? 'success'
    : ['Suspensa', 'Bloqueado', 'Falha', 'Cancelada', 'Revisar'].includes(children) ? 'danger'
    : ['Em aberto', 'Em implantação', 'Convite pendente', 'Atenção', 'Pendente de revisão', 'Sinalizado'].includes(children) ? 'warning' : 'neutral';
  return <span className={`pa-status pa-status--${tone}`}>{tone === 'success' && <Check size={12} aria-hidden="true" />}{children}</span>;
}
export function Panel({ title, description, action, children, className = '' }: { title: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`pa-panel ${className}`}><div className="pa-panel-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>{children}</section>;
}
export function Metric({ label, value, note, icon, tone = '' }: { label: string; value: string; note: string; icon: ReactNode; tone?: string }) {
  return <div className="pa-metric"><div className="pa-metric-top"><span>{label}</span><span className={`pa-icon ${tone}`}>{icon}</span></div><strong>{value}</strong><small>{note}</small></div>;
}
export function SearchBox({ value, onChange, placeholder = 'Buscar...' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="pa-search"><Search size={18} aria-hidden="true" /><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />{value && <button className="pa-icon-button" aria-label="Limpar busca" onClick={() => onChange('')}><X size={16} /></button>}</div>;
}
export function Empty() { return <div className="pa-empty"><Inbox size={32} /><h3>Nenhum resultado encontrado</h3><p>Experimente outro termo ou remova os filtros.</p></div>; }
export function Pagination({ page, total, size = 6, onChange }: { page: number; total: number; size?: number; onChange: (page: number) => void }) {
  return <div className="pa-pagination"><span>{total ? `${page * size + 1}–${Math.min((page + 1) * size, total)} de ${total}` : '0 resultados'}</span><div><button className="pa-icon-button" aria-label="Página anterior" disabled={page === 0} onClick={() => onChange(page - 1)}><ChevronLeft size={18} /></button><span>Página {page + 1} de {Math.max(1, Math.ceil(total / size))}</span><button className="pa-icon-button" aria-label="Próxima página" disabled={(page + 1) * size >= total} onClick={() => onChange(page + 1)}><ChevronRight size={18} /></button></div></div>;
}
export type PreviewDialog = { title: string; description?: string; content: ReactNode };
export function Dialog({ dialog, onClose }: { dialog: PreviewDialog | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (dialog) ref.current?.showModal();
    else ref.current?.close();
  }, [dialog]);
  return <dialog ref={ref} className="pa-dialog" aria-labelledby="pa-dialog-title" onCancel={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}>
    {dialog && <><div className="pa-dialog-heading"><div><span className="pa-eyebrow">PRÉVIA DA INTERFACE</span><h2 id="pa-dialog-title">{dialog.title}</h2></div><button className="pa-icon-button" aria-label="Fechar janela" onClick={onClose}><X size={20} /></button></div>
      <div className="pa-dialog-body">{dialog.description && <p className="pa-dialog-description">{dialog.description}</p>}{dialog.content}</div>
      <div className="pa-dialog-footer"><span><Info size={15} />Nenhuma alteração será salva.</span><button className="pa-button pa-button--primary" onClick={onClose}>Concluir visualização</button></div></>}
  </dialog>;
}
export function Field({ label, value, type = 'text', placeholder }: { label: string; value?: string; type?: string; placeholder?: string }) {
  return <label className="pa-field"><span>{label}</span><input type={type} defaultValue={value} placeholder={placeholder} /></label>;
}
export function DemoNote({ children }: { children?: ReactNode }) { return <div className="pa-note"><Info size={18} aria-hidden="true" /><p>{children ?? 'Esta é uma prévia visual. Os dados são fictícios e as ações não alteram registros.'}</p></div>; }
