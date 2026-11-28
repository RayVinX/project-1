// src/pages/ContactPage.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  BRAND_ACCENT_HEX,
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
  const beaconRippleTimestamp = useSceneStore((s) => s.beaconRippleTimestamp);
  const triggerBeaconRipple = useSceneStore((s) => s.triggerBeaconRipple);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState(CLIENT_PATHWAYS[0].id);
  const [selectedModel, setSelectedModel] = useState(ENGAGEMENT_MODELS[0].slug);
  const [selectedPractices, setSelectedPractices] = useState<PracticeSlug[]>([
    'create',
  ]);
  const [briefNote, setBriefNote] = useState('');
  const [pulseCount, setPulseCount] = useState(1);

  const fireSignalPulse = () => {
    triggerBeaconRipple();
    setPulseCount((c) => c + 1);
  };

  const handleCopyPhone = async (phone: string) => {
    fireSignalPulse();
    try {
      await navigator.clipboard.writeText(phone);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = phone;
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

  return (
    <div className="contact-route page-section">
      {/* Header & Signal Beacon Status */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <span className="label">{t(lang, 'con.label')}</span>
        <span className="mono ltr" style={{ color: 'var(--accent)' }}>
          Signal Beacon: 0.6 Hz · Pulses: {pulseCount.toString().padStart(2, '0')}{' '}
          · uAccent: {BRAND_ACCENT_HEX}
        </span>
      </div>

      {/* Monumental Display Headline */}
      <h1
        className="display-hero"
        style={{ margin: '28px 0 48px' }}
        aria-label={t(lang, 'con.giantAria')}
      >
        <span style={{ display: 'block' }}>{t(lang, 'con.giant.l1')}</span>
        <span style={{ display: 'block', paddingInlineStart: '8vw' }}>
          <em>{t(lang, 'con.giant.l2')}</em>
        </span>
      </h1>

      {/* 3 Onboarding Steps */}
      <ol
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '24px',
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
      <section style={{ marginBottom: '56px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <span className="label">{t(lang, 'con.reach')}</span>
          <span className="mono" style={{ color: 'var(--taupe)', fontSize: '10.5px' }}>
            {lang === 'ar'
              ? 'نسخ الرقم يطلق موجة إشارة ثلاثية الأبعاد'
              : 'Copying or calling dispatches a 3D radial beacon shockwave'}
          </span>
        </div>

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
                fontSize: 'clamp(1.4rem, 2.5vw, 2.2rem)',
                color: 'var(--dim)',
              }}
            >
              {CONTACT.email || t(lang, 'con.pending')}
            </span>
            <span className="mono" style={{ color: 'var(--dim)' }}>
              {t(lang, 'con.pending')}
            </span>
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
                  <b
                    className="ltr"
                    style={{ color: 'var(--accent)', fontWeight: 400 }}
                  >
                    0{idx + 1}
                  </b>
                  <span>{t(lang, 'con.phone')}</span>
                </span>

                <a
                  href={href}
                  dir="ltr"
                  className="ltr"
                  style={{
                    fontFamily: '"Instrument Serif", Georgia, serif',
                    fontSize: 'clamp(1.85rem, 4vw, 3.8rem)',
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
                    className="chip mono"
                    onClick={() => fireSignalPulse()}
                    onPointerEnter={() => setCursor('hover', 'Call')}
                    onPointerLeave={() => setCursor('default')}
                  >
                    <span>{t(lang, 'con.call')}</span>
                    <i>↗</i>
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
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            paddingBottom: '20px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <span className="label">{t(lang, 'con.scope.title')}</span>
          <span className="mono ltr" style={{ color: 'var(--accent)' }}>
            Beacon T-Stamp: {Math.round(beaconRippleTimestamp)}ms
          </span>
        </div>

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
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              {t(lang, 'con.scope.pathway')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {CLIENT_PATHWAYS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`chip mono${
                    selectedPathway === p.id ? ' is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedPathway(p.id);
                    fireSignalPulse();
                  }}
                >
                  <span className="ltr">{p.numberLabel}</span>
                  <span>{p.title[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 02. Select Engagement Model */}
          <div>
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              {t(lang, 'con.scope.model')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ENGAGEMENT_MODELS.map((m) => (
                <button
                  key={m.slug}
                  type="button"
                  className={`chip mono${
                    selectedModel === m.slug ? ' is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedModel(m.slug);
                    fireSignalPulse();
                  }}
                >
                  <span className="ltr">{m.code}</span>
                  <span>{m.title[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 03. Primary Practice Focus */}
          <div>
            <span
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              {t(lang, 'con.scope.practice')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {PRACTICES.map((pr) => {
                const isSelected = selectedPractices.includes(pr.slug);
                return (
                  <button
                    key={pr.id}
                    type="button"
                    className={`chip mono${isSelected ? ' is-active' : ''}`}
                    onClick={() => togglePracticeFocus(pr.slug)}
                  >
                    <span className="ltr">{pr.id}</span>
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
            <label
              htmlFor="signal-brief-input"
              className="mono"
              style={{
                color: 'var(--taupe)',
                display: 'block',
                marginBottom: '10px',
              }}
            >
              {lang === 'ar'
                ? '04. ملخص الفكرة أو التحدي (كل حرف يرسل نبضة للمجسّم)'
                : '04. Operational Brief / Signal Modulation (Keystrokes pulse 3D Beacon)'}
            </label>
            <input
              id="signal-brief-input"
              type="text"
              value={briefNote}
              onChange={(e) => {
                setBriefNote(e.target.value);
                fireSignalPulse();
              }}
              placeholder={t(lang, 'con.next.1')}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(5, 5, 7, 0.72)',
                border: '1px solid var(--line)',
                color: 'var(--bone)',
                fontFamily: 'var(--sans)',
                fontSize: '14.5px',
              }}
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
              <span
                className="mono"
                style={{
                  color: 'var(--accent)',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                {t(lang, 'con.scope.summary')}
              </span>
              <p className="mono" style={{ color: 'var(--bone)', fontSize: '11.5px' }}>
                {activePathwayObj.numberLabel} {activePathwayObj.title[lang]} ·{' '}
                {activeModelObj.code} {activeModelObj.title[lang]} ·{' '}
                {selectedPractices.length} {t(lang, 'prac.practice')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="chip is-active mono"
                onClick={fireSignalPulse}
                onPointerEnter={() => setCursor('hover', 'Play')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{t(lang, 'con.scope.pulse')} ◉</span>
              </button>
              <a
                href={formatPhoneHref(CONTACT.phones[0])}
                className="chip mono"
                onClick={fireSignalPulse}
                onPointerEnter={() => setCursor('hover', 'Call')}
                onPointerLeave={() => setCursor('default')}
              >
                <span>{t(lang, 'con.call')} 01 ↗</span>
              </a>
            </div>
          </div>
        </div>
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
