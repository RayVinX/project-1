// src/pages/ContactPage.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  CLIENT_PATHWAYS,
  CONTACT,
  ENGAGEMENT_MODELS,
  formatPhoneDisplay,
  formatPhoneHref,
  PRACTICES,
  t,
} from '../data/i18n';
import type { PracticeSlug } from '../types/architecture';

export function ContactPage() {
  const lang = useSceneStore((s) => s.lang);
  const triggerBeaconRipple = useSceneStore((s) => s.triggerBeaconRipple);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState(CLIENT_PATHWAYS[0].id);
  const [selectedModel, setSelectedModel] = useState(ENGAGEMENT_MODELS[0].slug);
  const [selectedPractices, setSelectedPractices] = useState<PracticeSlug[]>([
    'create',
  ]);
  const [briefNote, setBriefNote] = useState('');
  const [summaryCopied, setSummaryCopied] = useState(false);

  const fireSignalPulse = () => {
    triggerBeaconRipple();
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      ta.remove();
    }
  };

  const handleCopyPhone = async (phone: string) => {
    fireSignalPulse();
    await copyText(phone);
    setCopiedPhone(phone);
    window.setTimeout(() => {
      setCopiedPhone((prev) => (prev === phone ? null : prev));
    }, 1800);
  };

  const togglePracticeFocus = (slug: PracticeSlug) => {
    fireSignalPulse();
    setSelectedPractices((prev) =>
      prev.includes(slug)
        ? prev.length > 1
          ? prev.filter((s) => s !== slug)
          : prev
        : [...prev, slug]
    );
  };

  const onboardingSteps = [
    { num: '01', text: t(lang, 'con.next.1') },
    { num: '02', text: t(lang, 'con.next.2') },
    { num: '03', text: t(lang, 'con.next.3') },
  ];

  const activePathwayObj =
    CLIENT_PATHWAYS.find((p) => p.id === selectedPathway) ?? CLIENT_PATHWAYS[0];
  const activeModelObj =
    ENGAGEMENT_MODELS.find((m) => m.slug === selectedModel) ??
    ENGAGEMENT_MODELS[0];

  const summaryLine = [
    activePathwayObj.title[lang],
    activeModelObj.title[lang],
    PRACTICES.filter((pr) => selectedPractices.includes(pr.slug))
      .map((pr) => pr.shortName[lang])
      .join(lang === 'ar' ? '، ' : ', '),
  ].join(' · ');

  const handleCopySummary = async () => {
    fireSignalPulse();
    await copyText(briefNote.trim() ? `${summaryLine}\n${briefNote.trim()}` : summaryLine);
    setSummaryCopied(true);
    window.setTimeout(() => setSummaryCopied(false), 1800);
  };

  return (
    <div className="contact-route page-section">
      <span className="label">{t(lang, 'con.label')}</span>

      {/* Monumental Display Headline */}
      <h1
        className="display-hero"
        style={{ margin: '24px 0 48px' }}
        aria-label={t(lang, 'con.giantAria')}
      >
        <span style={{ display: 'block' }}>{t(lang, 'con.giant.l1')}</span>
        <span style={{ display: 'block' }}>
          <em>{t(lang, 'con.giant.l2')}</em>
        </span>
      </h1>

      {/* 3 Onboarding Steps */}
      <ol
        className="reading-col"
        style={{
          display: 'grid',
          gap: '12px',
          borderTop: '1px solid var(--line)',
          paddingTop: '24px',
          marginBottom: '56px',
        }}
      >
        {onboardingSteps.map((step) => (
          <li
            key={step.num}
            style={{ display: 'flex', gap: '16px', alignItems: 'baseline' }}
          >
            <span className="mono ltr" style={{ color: 'var(--accent)' }}>
              {step.num}
            </span>
            <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>
              {step.text}
            </p>
          </li>
        ))}
      </ol>

      {/* Direct Lines Ledger (Email + 2 Iraqi Direct Phones with Call & Copy Chips) */}
      <section className="reading-col" style={{ marginBottom: '72px' }}>
        <span className="label" style={{ marginBottom: '16px' }}>
          {t(lang, 'con.reach')}
        </span>

        <ul style={{ borderTop: '1px solid var(--line)' }}>
          {/* Email Row */}
          <li
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              padding: '20px 0',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <span className="mono" style={{ color: 'var(--taupe)' }}>
              {t(lang, 'con.email')}
            </span>
            <span
              style={{
                fontFamily: 'var(--serif)',
                fontStyle: lang === 'ar' ? 'normal' : 'italic',
                fontSize: 'clamp(1.25rem, 2vw, 1.5rem)',
                color: 'var(--taupe)',
              }}
            >
              {CONTACT.email || t(lang, 'con.pending')}
            </span>
            <span aria-hidden="true" />
          </li>

          {/* Phone Rows */}
          {CONTACT.phones.map((phone, idx) => {
            const display = formatPhoneDisplay(phone);
            const href = formatPhoneHref(phone);
            const isCopied = copiedPhone === phone;
            return (
              <li
                key={phone}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  padding: '22px 0',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <span
                  className="mono"
                  style={{
                    color: 'var(--taupe)',
                    display: 'inline-flex',
                    gap: '10px',
                  }}
                >
                  <span>{t(lang, 'con.phone')}</span>
                  <b className="ltr" style={{ color: 'var(--accent)', fontWeight: 500 }}>
                    {idx + 1}
                  </b>
                </span>

                <a
                  href={href}
                  dir="ltr"
                  className="ltr"
                  style={{
                    fontFamily: '"Instrument Serif", Georgia, serif',
                    fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                    lineHeight: 1.08,
                  }}
                  onClick={() => fireSignalPulse()}
                  onPointerEnter={() => setCursor('hover', 'Call')}
                  onPointerLeave={() => setCursor('default')}
                >
                  {display}
                </a>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <a
                    href={href}
                    className={idx === 0 ? 'btn-primary' : 'chip mono'}
                    onClick={() => fireSignalPulse()}
                    onPointerEnter={() => setCursor('hover', 'Call')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span>{t(lang, 'con.call')}</span>
                  </a>
                  <button
                    type="button"
                    className={`chip mono${isCopied ? ' is-active' : ''}`}
                    onClick={() => handleCopyPhone(phone)}
                    onPointerEnter={() => setCursor('copy', 'Copy')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    {isCopied ? (
                      <span>
                        {t(lang, 'con.copied')} <i>✓</i>
                      </span>
                    ) : (
                      <span>{t(lang, 'con.copy')}</span>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Interactive Scope & Pathway Signal Transmitter */}
      <section className="editorial-card">
        <h2
          style={{
            fontFamily: 'var(--serif)',
            fontWeight: 400,
            fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
            lineHeight: 1.1,
            paddingBottom: '20px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          {t(lang, 'con.scope.title')}
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '28px',
            marginTop: '24px',
          }}
        >
          {/* 01. Select Client Pathway */}
          <div>
            <span className="field-label">{t(lang, 'con.scope.pathway')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {CLIENT_PATHWAYS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selectedPathway === p.id}
                  className={`chip mono${
                    selectedPathway === p.id ? ' is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedPathway(p.id);
                    fireSignalPulse();
                  }}
                >
                  <span>{p.title[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 02. Select Engagement Model */}
          <div>
            <span className="field-label">{t(lang, 'con.scope.model')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ENGAGEMENT_MODELS.map((m) => (
                <button
                  key={m.slug}
                  type="button"
                  aria-pressed={selectedModel === m.slug}
                  className={`chip mono${
                    selectedModel === m.slug ? ' is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedModel(m.slug);
                    fireSignalPulse();
                  }}
                >
                  <span>{m.title[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 03. Primary Practice Focus */}
          <div>
            <span className="field-label">{t(lang, 'con.scope.practice')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {PRACTICES.map((pr) => {
                const isSelected = selectedPractices.includes(pr.slug);
                return (
                  <button
                    key={pr.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`chip mono${isSelected ? ' is-active' : ''}`}
                    onClick={() => togglePracticeFocus(pr.slug)}
                  >
                    <span>{pr.shortName[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Signal Note Input (Keystrokes pulse 3D Signal Beacon) + Summary Readout */}
        <div
          style={{
            marginTop: '28px',
            paddingTop: '24px',
            borderTop: '1px solid var(--line-soft)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            alignItems: 'end',
          }}
        >
          <div>
            <label htmlFor="brief-input" className="field-label">
              {t(lang, 'con.scope.brief')}
            </label>
            <input
              id="brief-input"
              type="text"
              className="text-input"
              value={briefNote}
              onChange={(e) => {
                setBriefNote(e.target.value);
                fireSignalPulse();
              }}
              placeholder={t(lang, 'con.scope.briefPh')}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <span className="field-label" style={{ marginBottom: '4px', color: 'var(--taupe)' }}>
                {t(lang, 'con.scope.summary')}
              </span>
              <p style={{ color: 'var(--bone)', fontSize: '15px' }}>{summaryLine}</p>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`chip mono${summaryCopied ? ' is-active' : ''}`}
                onClick={handleCopySummary}
                onPointerEnter={() => setCursor('copy', 'Copy')}
                onPointerLeave={() => setCursor('default')}
              >
                {summaryCopied ? (
                  <span>
                    {t(lang, 'con.copied')} <i>✓</i>
                  </span>
                ) : (
                  <span>{t(lang, 'con.scope.copy')}</span>
                )}
              </button>
              <a
                href={formatPhoneHref(CONTACT.phones[0])}
                className="chip mono"
                onClick={fireSignalPulse}
                onPointerEnter={() => setCursor('hover', 'Call')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{t(lang, 'con.scope.pulse')}</span>
              </a>
            </div>
          </div>
        </div>
        <p className="js-sr" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
          {summaryCopied || copiedPhone ? t(lang, 'con.copiedSr') : ''}
        </p>
      </section>

      <footer className="foot mono">
        <span>{t(lang, 'foot.1')}</span>
        <span>{t(lang, 'foot.2')}</span>
        <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
          <Link to="/work" style={{ color: 'var(--taupe)' }}>
            {t(lang, 'nav.work')}
          </Link>
          <button
            type="button"
            className="mono"
            style={{ color: 'var(--taupe)' }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            onPointerEnter={() => setCursor('hover', 'Top')}
            onPointerLeave={() => setCursor('default')}
          >
            {t(lang, 'foot.top')}
          </button>
        </div>
      </footer>
    </div>
  );
}
