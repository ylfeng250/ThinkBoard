import { useState } from 'react';

export function BookmarkModal({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: (data: { url: string; title: string; description: string }) => void;
}) {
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
        <h3>添加网页素材卡片</h3>
        <div className="tb-field">
          <label>网页链接 (URL)</label>
          <input
            className="tb-input"
            type="url"
            required
            autoFocus
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://example.com/article"
          />
        </div>
        <div className="tb-field">
          <label>标题（可选）</label>
          <input
            className="tb-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="自动使用域名作为标题"
          />
        </div>
        <div className="tb-field">
          <label>摘要备注（可选）</label>
          <input
            className="tb-input"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="为什么收藏这条参考资料..."
          />
        </div>
        <div className="tb-modal-actions">
          <button
            type="button"
            className="tb-btn-secondary"
            onClick={onCancel}
          >
            取消
          </button>
          <button type="submit" className="tb-btn-primary">
            插入画布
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
  const [html, setHtml] = useState(initialHtml);

  return (
    <div className="tb-modal-backdrop" onClick={onCancel}>
      <div className="tb-modal wide" onClick={e => e.stopPropagation()}>
        <h3>编辑原型 HTML · {title}</h3>
        <div className="tb-field">
          <label>单文件 HTML（运行在 sandbox=&quot;allow-scripts&quot; 沙箱中）</label>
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
            取消
          </button>
          <button
            type="button"
            className="tb-btn-primary"
            onClick={() => onSave(html)}
          >
            应用到画布
          </button>
        </div>
      </div>
    </div>
  );
}
