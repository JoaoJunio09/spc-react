import { ArrowLeft } from 'lucide-react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import MassForm from './MassForm';
import MassFormSkeleton from './MassFormSkeleton';
import useMassEditor, { type MassEditorMode } from '../hooks/useMassEditor';
import '../styles/massEditor.css';

type Props = { mode: MassEditorMode };

export default function MassEditor({ mode }: Props) {
  const {
    calendars,
    forms,
    loading,
    saving,
    loadError,
    feedback,
    latestForm,
    canAdd,
    canSave,
    saveLabel,
    changeField,
    addForm, 
    removeForm,
    cancel,
    save
  } = useMassEditor(mode);

  return (
    <main className="mass-editor-page">
      <div className="mass-editor-container">
        <button type="button" className="mass-editor-back" onClick={cancel} disabled={saving}>
          <ArrowLeft size={18} aria-hidden="true" /> Voltar para missas
        </button>
        <header className="mass-editor-intro page-heading">
          <h1>{mode === 'create' ? 'Registrar missas' : 'Editar missa'}</h1>
          <p>
            {mode === 'create'
              ? 'Preencha os dados da celebração. Você pode adicionar outras missas antes de salvar.'
              : 'Atualize os dados da celebração selecionada.'}
          </p>
        </header>

        {loading ? (
          <MassFormSkeleton />
        ) : loadError ? (
          <FeedbackMessage variant="error" role="alert" title="Erro ao carregar" message={loadError} />
        ) : (
          <form onSubmit={save}>
            {feedback && <FeedbackMessage variant={feedback.variant} role={feedback.variant === 'error' ? 'alert' : 'status'} title={feedback.title} message={feedback.message} />}
            <div className="mass-editor-list">
              {forms.map((form, index) => (
                <div
                  key={form.key}
                  ref={index === forms.length - 1 ? latestForm : undefined}
                  className="mass-form-entry"
                >
                  <MassForm
                    value={form}
                    index={index}
                    mode={mode}
                    calendars={calendars}
                    onChange={changeField}
                    onRemove={mode === 'create' && forms.length > 1 ? removeForm : undefined}
                  />
                </div>
              ))}
            </div>

            <div className="mass-editor-actions">
              <button type="button" className="mass-editor-cancel" onClick={cancel} disabled={saving}>
                Cancelar
              </button>
              <button type="submit" className="mass-editor-save" disabled={!canSave}>
                {saveLabel}
              </button>
            </div>
          </form>
        )}
      </div>

      {canAdd && (
        <button type="button" className="mass-editor-add" onClick={addForm}>
          + Nova missa
        </button>
      )}
    </main>
  );
}
