import { useState } from 'react';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';

export function BookmarkModal({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: (data: { url: string; title: string; description: string }) => void;
}) {
  const { t } = useI18n();
  const [url, setUrl] = useState('https://');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = url.trim();
    if (!cleaned || cleaned === 'https://') return;
    let fallbackTitle = cleaned;
    try {
      fallbackTitle = new URL(cleaned).hostname;
    } catch {
      // ignore
    }
    onConfirm({
      url: cleaned,
      title: title.trim() || fallbackTitle,
      description: description.trim(),
    });
  };

  return (
    <div className="tb-modal-backdrop" onClick={onCancel}>
      <form
        className="tb-modal"
        onClick={e => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3>{t('modal.bookmarkTitle')}</h3>
        <div className="tb-field">
          <label>{t('modal.bookmarkUrlLabel')}</label>
          <input
            className="tb-input"
            type="url"
            required
            autoFocus
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder={t('modal.bookmarkUrlPlaceholder')}
          />
        </div>
        <div className="tb-field">
          <label>{t('modal.bookmarkTitleLabel')}</label>
          <input
            className="tb-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder={t('modal.bookmarkTitlePlaceholder')}
          />
        </div>
        <div className="tb-field">
          <label>{t('modal.bookmarkDescLabel')}</label>
          <input
            className="tb-input"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={t('modal.bookmarkDescPlaceholder')}
          />
        </div>
        <div className="tb-modal-actions">
          <button
            type="button"
            className="tb-btn-secondary"
            onClick={onCancel}
          >
            {t('common.cancel')}
          </button>
          <button type="submit" className="tb-btn-primary">
            {t('modal.bookmarkSubmit')}
          </button>
        </div>
      </form>
    </div>
  );
}

export function PrototypeEditorModal({
  title,
  initialHtml,
  onCancel,
  onSave,
}: {
  title: string;
  initialHtml: string;
  onCancel: () => void;
  onSave: (html: string) => void;
}) {
  const { t } = useI18n();
  const [html, setHtml] = useState(initialHtml);

  return (
    <div className="tb-modal-backdrop" onClick={onCancel}>
      <div className="tb-modal wide" onClick={e => e.stopPropagation()}>
        <h3>{t('modal.protoTitle', { title })}</h3>
        <div className="tb-field">
          <label>{t('modal.protoLabel')}</label>
          <textarea
            className="tb-textarea"
            value={html}
            onChange={e => setHtml(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="tb-modal-actions">
          <button
            type="button"
            className="tb-btn-secondary"
            onClick={onCancel}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="tb-btn-primary"
            onClick={() => onSave(html)}
          >
            {t('common.apply')}
          </button>
        </div>
      </div>
    </div>
  );
}
