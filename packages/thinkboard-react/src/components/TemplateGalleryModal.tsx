import {
  PARADIGM_CATALOG,
  type ParadigmCategory,
  type ParadigmId,
  type ParadigmMeta,
  type ParadigmMode,
} from 'thinkboard-core';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';
import {
  BookOpen,
  Compass,
  FilePlus2,
  GitFork,
  Layers,
  LayoutGrid,
  Lightbulb,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';

type FilterCategory = 'all' | ParadigmCategory;

function ParadigmIcon({ id }: { id: ParadigmId }) {
  switch (id) {
    case 'first-principles':
      return <Compass size={15} />;
    case 'root-cause':
      return <GitFork size={15} />;
    case 'pyramid-scqa':
      return <Layers size={15} />;
    case 'four-quadrant':
      return <LayoutGrid size={15} />;
    case 'decision-matrix':
      return <Scale size={15} />;
    case 'six-hats':
      return <Lightbulb size={15} />;
    case 'double-diamond':
      return <Sparkles size={15} />;
    case 'lean-canvas':
      return <LayoutGrid size={15} />;
    case 'retrospective':
      return <BookOpen size={15} />;
    case 'research-synthesis':
      return <BookOpen size={15} />;
  }
}

export function TemplateGalleryModal({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (meta: ParadigmMeta, mode: ParadigmMode) => void;
}) {
  const { t } = useI18n();
  const [category, setCategory] = useState<FilterCategory>('all');

  const categories: Array<{ id: FilterCategory; label: string }> = [
    { id: 'all', label: t('templates.catAll') },
    { id: 'analysis', label: t('templates.catAnalysis') },
    { id: 'decision', label: t('templates.catDecision') },
    { id: 'product', label: t('templates.catProduct') },
    { id: 'review', label: t('templates.catReview') },
  ];

  const items =
    category === 'all'
      ? PARADIGM_CATALOG
      : PARADIGM_CATALOG.filter(item => item.category === category);

  return (
    <div className="tb-modal-backdrop" onClick={onClose}>
      <div
        className="tb-modal tb-gallery-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('templates.modalTitle')}
      >
        <div className="tb-gallery-header">
          <div>
            <h3>{t('templates.modalTitle')}</h3>
            <p className="tb-gallery-sub">{t('templates.modalSubtitle')}</p>
          </div>
          <button
            type="button"
            className="tb-icon-btn"
            onClick={onClose}
            title={t('templates.close')}
            aria-label={t('templates.close')}
          >
            <X size={16} />
          </button>
        </div>

        <div className="tb-gallery-tabs" role="tablist">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`tb-gallery-tab ${category === cat.id ? 'active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="tb-gallery-grid">
          {items.map(meta => (
            <div key={meta.id} className="tb-paradigm-card">
              <div className="tb-paradigm-card-top">
                <span
                  className="tb-paradigm-badge"
                  style={{
                    color: meta.accent,
                    background: `${meta.accent}18`,
                  }}
                >
                  <ParadigmIcon id={meta.id} />
                </span>
                <div className="tb-paradigm-meta">
                  <div className="tb-paradigm-title">{t(meta.titleKey)}</div>
                  <div className="tb-paradigm-use">{t(meta.useCaseKey)}</div>
                </div>
              </div>

              <p className="tb-paradigm-desc">{t(meta.descKey)}</p>

              <div className="tb-paradigm-actions">
                <button
                  type="button"
                  className="tb-paradigm-btn primary"
                  onClick={() => onSelect(meta, 'example')}
                >
                  <Sparkles size={13} />
                  <span>{t('templates.createExample')}</span>
                </button>
                <button
                  type="button"
                  className="tb-paradigm-btn"
                  onClick={() => onSelect(meta, 'blank')}
                >
                  <FilePlus2 size={13} />
                  <span>{t('templates.createBlank')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
