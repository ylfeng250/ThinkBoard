import type {
  ThinkBoardWebMcpRuntime,
  WebMcpToolDescriptor,
} from 'thinkboard-core';

import { useThinkBoardI18n as useI18n } from '../useThinkBoardI18n.js';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Play,
  Terminal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type TabId = 'skill' | 'script' | 'tools';

function getOriginBase(): string {
  if (typeof window === 'undefined') return 'https://thinkboard-e2p.pages.dev';
  const origin = window.location.origin;
  if (!origin || origin === 'null') return 'https://thinkboard-e2p.pages.dev';
  return origin;
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function WebMcpModal({
  runtime,
  skillBaseUrl,
  onClose,
  onCopied,
}: {
  runtime: ThinkBoardWebMcpRuntime | null;
  skillBaseUrl?: string;
  onClose: () => void;
  onCopied?: (msg: string) => void;
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabId>('skill');
  const [skillMd, setSkillMd] = useState<string>('');
  const [scriptSrc, setScriptSrc] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testOutput, setTestOutput] = useState<string | null>(null);

  const origin = useMemo(
    () => (skillBaseUrl ? skillBaseUrl.replace(/\/$/, '') : getOriginBase()),
    [skillBaseUrl]
  );
  const skillUrl = `${origin}/skill/SKILL.md`;
  const scriptUrl = `${origin}/skill/thinkboard-cdp.mjs`;

  const installPrompt = useMemo(
    () => t('webmcp.installPromptText', { skillUrl, scriptUrl }),
    [t, skillUrl, scriptUrl]
  );

  const agentPrompt = useMemo(
    () => t('webmcp.agentPromptText', { url: skillUrl }),
    [t, skillUrl]
  );

  const status = runtime?.status() ?? null;
  const tools: WebMcpToolDescriptor[] = useMemo(
    () => runtime?.listTools() ?? [],
    [runtime]
  );

  useEffect(() => {
    let cancelled = false;
    fetch(skillUrl)
      .then(r => (r.ok ? r.text() : ''))
      .then(text => {
        if (!cancelled) setSkillMd(text);
      })
      .catch(() => {
        // ignore
      });
    fetch(scriptUrl)
      .then(r => (r.ok ? r.text() : ''))
      .then(text => {
        if (!cancelled) setScriptSrc(text);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, [skillUrl, scriptUrl]);

  const copyText = async (id: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopiedId(id);
    onCopied?.(t('webmcp.copiedToast'));
    window.setTimeout(() => {
      setCopiedId(cur => (cur === id ? null : cur));
    }, 1800);
  };

  const handleLiveTest = async () => {
    if (!runtime) return;
    const res = await runtime.callTool('get_board_outline', {});
    setTestOutput(JSON.stringify(res, null, 2));
  };

  return (
    <div className="tb-modal-backdrop" onClick={onClose}>
      <div
        className="tb-modal tb-webmcp-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('webmcp.modalTitle')}
      >
        {/* Header */}
        <div className="tb-gallery-header">
          <div>
            <div className="tb-webmcp-title-row">
              <h3>{t('webmcp.modalTitle')}</h3>
              <span className="tb-webmcp-status-pill">
                <span className="tb-live-dot" />
                <span>{t('webmcp.toolsReady', { count: tools.length })}</span>
              </span>
              <span className="tb-webmcp-mode-pill">
                {status?.nativeModelContext
                  ? t('webmcp.nativeBadge')
                  : t('webmcp.bridgeBadge')}
              </span>
            </div>
            <p className="tb-gallery-sub">{t('webmcp.modalSubtitle')}</p>
          </div>
          <button
            type="button"
            className="tb-icon-btn"
            onClick={onClose}
            title={t('webmcp.close')}
            aria-label={t('webmcp.close')}
          >
            <X size={16} />
          </button>
        </div>

        {/* Quick Copy Strip */}
        <div className="tb-webmcp-quick-grid">
          <div className="tb-webmcp-box">
            <div className="tb-webmcp-box-head">
              <span className="tb-webmcp-box-label">
                {t('webmcp.skillUrlLabel')}
              </span>
              <div className="tb-webmcp-box-btns">
                <a
                  className="tb-mini-btn"
                  href={skillUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={12} />
                  <span>{t('webmcp.openLink')}</span>
                </a>
                <button
                  type="button"
                  className="tb-mini-btn primary"
                  onClick={() => void copyText('url', skillUrl)}
                >
                  {copiedId === 'url' ? <Check size={12} /> : <Copy size={12} />}
                  <span>
                    {copiedId === 'url' ? t('common.copied') : t('webmcp.copyUrl')}
                  </span>
                </button>
              </div>
            </div>
            <code className="tb-webmcp-inline-code">{skillUrl}</code>
          </div>

          <div className="tb-webmcp-box">
            <div className="tb-webmcp-box-head">
              <span className="tb-webmcp-box-label">
                {t('webmcp.scriptUrlLabel')}
              </span>
              <div className="tb-webmcp-box-btns">
                <a
                  className="tb-mini-btn"
                  href={scriptUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={12} />
                  <span>{t('webmcp.openLink')}</span>
                </a>
                <button
                  type="button"
                  className="tb-mini-btn primary"
                  onClick={() => void copyText('scriptUrl', scriptUrl)}
                >
                  {copiedId === 'scriptUrl' ? (
                    <Check size={12} />
                  ) : (
                    <Copy size={12} />
                  )}
                  <span>
                    {copiedId === 'scriptUrl'
                      ? t('common.copied')
                      : t('webmcp.copyUrl')}
                  </span>
                </button>
              </div>
            </div>
            <code className="tb-webmcp-inline-code">{scriptUrl}</code>
          </div>

          <div className="tb-webmcp-box">
            <div className="tb-webmcp-box-head">
              <span className="tb-webmcp-box-label">
                {t('webmcp.installCmdLabel')}
              </span>
              <button
                type="button"
                className="tb-mini-btn primary"
                onClick={() => void copyText('cmd', installPrompt)}
              >
                {copiedId === 'cmd' ? <Check size={12} /> : <Terminal size={12} />}
                <span>
                  {copiedId === 'cmd' ? t('common.copied') : t('webmcp.copyCmd')}
                </span>
              </button>
            </div>
            <div className="tb-webmcp-prompt-preview">{installPrompt}</div>
          </div>

          <div className="tb-webmcp-box">
            <div className="tb-webmcp-box-head">
              <span className="tb-webmcp-box-label">
                {t('webmcp.agentPromptLabel')}
              </span>
              <button
                type="button"
                className="tb-mini-btn primary"
                onClick={() => void copyText('prompt', agentPrompt)}
              >
                {copiedId === 'prompt' ? <Check size={12} /> : <Copy size={12} />}
                <span>
                  {copiedId === 'prompt'
                    ? t('common.copied')
                    : t('webmcp.copyPrompt')}
                </span>
              </button>
            </div>
            <div className="tb-webmcp-prompt-preview">{agentPrompt}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tb-webmcp-tabs-bar">
          <div className="tb-gallery-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'skill'}
              className={`tb-gallery-tab ${tab === 'skill' ? 'active' : ''}`}
              onClick={() => setTab('skill')}
            >
              {t('webmcp.tabSkill')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'script'}
              className={`tb-gallery-tab ${tab === 'script' ? 'active' : ''}`}
              onClick={() => setTab('script')}
            >
              {t('webmcp.tabScript')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'tools'}
              className={`tb-gallery-tab ${tab === 'tools' ? 'active' : ''}`}
              onClick={() => setTab('tools')}
            >
              {t('webmcp.tabTools', { count: tools.length })}
            </button>
          </div>

          {tab === 'skill' && (
            <div className="tb-webmcp-box-btns">
              <button
                type="button"
                className="tb-mini-btn"
                onClick={() =>
                  downloadFile(skillMd, 'SKILL.md', 'text/markdown;charset=utf-8')
                }
                disabled={!skillMd}
              >
                <Download size={12} />
                <span>{t('webmcp.downloadSkill')}</span>
              </button>
              <button
                type="button"
                className="tb-mini-btn primary"
                onClick={() => void copyText('skill', skillMd)}
                disabled={!skillMd}
              >
                {copiedId === 'skill' ? <Check size={12} /> : <Copy size={12} />}
                <span>
                  {copiedId === 'skill'
                    ? t('common.copied')
                    : t('webmcp.copyFullSkill')}
                </span>
              </button>
            </div>
          )}

          {tab === 'script' && (
            <div className="tb-webmcp-box-btns">
              <a
                className="tb-mini-btn"
                href={scriptUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={12} />
                <span>{t('webmcp.openLink')}</span>
              </a>
              <button
                type="button"
                className="tb-mini-btn primary"
                onClick={() => void copyText('script', scriptSrc)}
                disabled={!scriptSrc}
              >
                {copiedId === 'script' ? <Check size={12} /> : <Copy size={12} />}
                <span>
                  {copiedId === 'script'
                    ? t('common.copied')
                    : t('webmcp.copyScript')}
                </span>
              </button>
            </div>
          )}

          {tab === 'tools' && (
            <button
              type="button"
              className="tb-mini-btn primary"
              onClick={() => void handleLiveTest()}
              title={t('webmcp.testLiveHint')}
            >
              <Play size={12} />
              <span>{t('webmcp.testLiveBtn')}</span>
            </button>
          )}
        </div>

        {/* Tab Body */}
        <div className="tb-webmcp-body">
          {tab === 'skill' && (
            <pre className="tb-webmcp-pre">
              {skillMd || t('webmcp.loading')}
            </pre>
          )}

          {tab === 'script' && (
            <pre className="tb-webmcp-pre">
              {scriptSrc || t('webmcp.loading')}
            </pre>
          )}

          {tab === 'tools' && (
            <div className="tb-webmcp-tools-wrap">
              {testOutput && (
                <pre className="tb-webmcp-pre compact">{testOutput}</pre>
              )}
              <div className="tb-webmcp-tool-list">
                {tools.map(tool => (
                  <div key={tool.name} className="tb-webmcp-tool-item">
                    <div className="tb-webmcp-tool-head">
                      <code className="tb-webmcp-tool-name">{tool.name}</code>
                      <span
                        className={`tb-webmcp-tool-tag ${
                          tool.annotations?.readOnlyHint ? 'read' : 'write'
                        }`}
                      >
                        {tool.annotations?.readOnlyHint
                          ? t('webmcp.readBadge')
                          : t('webmcp.writeBadge')}
                      </span>
                    </div>
                    <p className="tb-webmcp-tool-desc">{tool.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
