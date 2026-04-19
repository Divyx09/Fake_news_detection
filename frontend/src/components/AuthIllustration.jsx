export default function AuthIllustration() {
  return (
    <div className="auth-illustration" aria-hidden="true">
      <div className="auth-illustration-orb auth-illustration-orb-one" />
      <div className="auth-illustration-orb auth-illustration-orb-two" />
      <div className="auth-illustration-card">
        <div className="auth-illustration-header">
          <span />
          <span />
          <span />
        </div>
        <svg viewBox="0 0 360 260" role="presentation" focusable="false">
          <rect x="26" y="28" width="308" height="204" rx="30" fill="rgba(255,255,255,0.72)" />
          <circle cx="124" cy="108" r="38" fill="#be5d32" opacity="0.9" />
          <rect x="98" y="146" width="52" height="58" rx="22" fill="#f0d2bf" />
          <path d="M198 82c34 0 62 28 62 62s-28 62-62 62-62-28-62-62 28-62 62-62Z" fill="#fff4e9" stroke="#e3a573" strokeWidth="6" />
          <path d="M198 102c22 0 40 18 40 40s-18 40-40 40-40-18-40-40 18-40 40-40Z" fill="none" stroke="#b6472a" strokeWidth="10" strokeDasharray="14 10" />
          <path d="M196 126l16 18 26-30" fill="none" stroke="#2d7d56" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="58" y="192" width="244" height="10" rx="5" fill="#e1b38e" opacity="0.7" />
          <circle cx="274" cy="74" r="16" fill="#f39f44" opacity="0.95" />
          <path d="M272 52v44M250 74h44" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        </svg>
      </div>
      <div className="auth-illustration-caption">
        <strong>Secure workbench</strong>
        <span>Analytics, history, and account controls in one place</span>
      </div>
    </div>
  )
}
