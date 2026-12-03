// src/pages/ContactPage.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSceneStore } from '../store/useSceneStore';
import {
  CONTACT,
  formatPhoneDisplay,
  formatPhoneHref,
  t,
} from '../data/i18n';

export function ContactPage() {
  const lang = useSceneStore((s) => s.lang);
  const triggerBeaconRipple = useSceneStore((s) => s.triggerBeaconRipple);
  const setCursor = useSceneStore((s) => s.setCursor);

  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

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

  const onboardingSteps = [
    { num: '01', text: t(lang, 'con.next.1') },
    { num: '02', text: t(lang, 'con.next.2') },
    { num: '03', text: t(lang, 'con.next.3') },
  ];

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

      <p className="js-sr" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {copiedPhone ? t(lang, 'con.copiedSr') : ''}
      </p>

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
