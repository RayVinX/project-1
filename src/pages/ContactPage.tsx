// src/pages/ContactPage.tsx
import { useState } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import {
  CLIENT_PATHWAYS,
  CONTACT,
  ENGAGEMENT_MODELS,
  formatPhoneDisplay,
  formatPhoneHref,
  t,
} from '../data/i18n';

export function ContactPage() {
  const lang = useSceneStore((s) => s.lang);
  const triggerBeaconRipple = useSceneStore((s) => s.triggerBeaconRipple);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState(CLIENT_PATHWAYS[0].id);
  const [selectedModel, setSelectedModel] = useState(ENGAGEMENT_MODELS[0].slug);

  const handleCopyPhone = async (phone: string) => {
    triggerBeaconRipple();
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

  const onboardingSteps = [
    { num: '01', text: t(lang, 'con.next.1') },
    { num: '02', text: t(lang, 'con.next.2') },
    { num: '03', text: t(lang, 'con.next.3') },
  ];

  return (
    <div className="contact-route page-section">
      <span className="label">{t(lang, 'con.label')}</span>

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
          <li key={step.num} style={{ display: 'flex', gap: '16px', alignItems: 'baseline' }}>
            <span className="mono ltr" style={{ color: 'var(--accent)' }}>
              {step.num}
            </span>
            <p style={{ color: 'var(--taupe)', fontSize: '15px' }}>{step.text}</p>
          </li>
        ))}
      </ol>

      {/* Direct Lines (Email + 2 Phones with Copy & Call Chips) */}
      <section style={{ marginBottom: '56px' }}>
        <div style={{ marginBottom: '18px' }}>
          <span className="label">{t(lang, 'con.reach')}</span>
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
            <span />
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
                <span className="mono" style={{ color: 'var(--taupe)', display: 'inline-flex', gap: '10px' }}>
                  <b className="ltr" style={{ color: 'var(--accent)', fontWeight: 400 }}>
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
                  onPointerEnter={() => setCursor('hover', 'Call')}
                  onPointerLeave={() => setCursor('default')}
                >
                  {display}
                </a>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <a
                    href={href}
                    className="chip mono"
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

      {/* Interactive Pathway & Scope Signal Terminal */}
      <section className="editorial-card">
        <span className="label">{t(lang, 'con.scope.title')}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px', marginTop: '24px' }}>
          <div>
            <span className="mono" style={{ color: 'var(--taupe)', display: 'block', marginBottom: '12px' }}>
              {t(lang, 'con.scope.pathway')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {CLIENT_PATHWAYS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`chip mono${selectedPathway === p.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedPathway(p.id);
                    triggerBeaconRipple();
                  }}
                >
                  {p.numberLabel} · {p.title[lang]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mono" style={{ color: 'var(--taupe)', display: 'block', marginBottom: '12px' }}>
              {t(lang, 'con.scope.model')}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ENGAGEMENT_MODELS.map((m) => (
                <button
                  key={m.slug}
                  type="button"
                  className={`chip mono${selectedModel === m.slug ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedModel(m.slug);
                    triggerBeaconRipple();
                  }}
                >
                  {m.code} · {m.title[lang]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="foot mono">
        <span>{t(lang, 'foot.1')}</span>
        <span>{t(lang, 'foot.2')}</span>
        <button
          type="button"
          className="mono"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          {t(lang, 'foot.top')}
        </button>
      </footer>
    </div>
  );
}
