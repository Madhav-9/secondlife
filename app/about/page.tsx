'use client';

import { useState } from 'react';
import Link from 'next/link';

const team = [
  {
    name: 'Madhav Gupta',
    initials: 'MG',
    role: 'DrishtiConn hackathon team',
  },
  {
    name: 'Dhruv Jain',
    initials: 'DJ',
    role: 'DrishtiConn hackathon team',
  },
];

const roles = ['Judge', 'Workshop owner', 'Maker / buyer', 'Other'];
const scores = [1, 2, 3, 4, 5];

function FeedbackForm() {
  const [role, setRole] = useState('Judge');
  const [score, setScore] = useState(4);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="about-feedback-preview">
        <div className="stamp stamp--ok"><b>Thanks!</b></div>
        <h3>Preview only</h3>
        <p>This form is not connected. Your response was not sent or stored.</p>
        <button className="about-text-button" type="button" onClick={() => setSent(false)}>Try again</button>
      </div>
    );
  }

  return (
    <form className="about-feedback-form" onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
      <fieldset>
        <legend>I&rsquo;m a&hellip;</legend>
        <div className="role-toggle">
          {roles.map((item) => (
            <button key={item} className="role-pill" type="button" aria-pressed={role === item} onClick={() => setRole(item)}>{item}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>How useful would this be? (1&ndash;5)</legend>
        <div className="rating-row">
          {scores.map((item) => (
            <button key={item} className="rating-dot" type="button" aria-pressed={score === item} onClick={() => setScore(item)}>{item}</button>
          ))}
        </div>
      </fieldset>
      <label className="about-form-label">What would make it better?
        <textarea rows={4} maxLength={500} placeholder="The bit that confused you, the feature you’d need, anything." />
      </label>
      <label className="about-form-label">Email (optional, preview only)
        <input type="email" placeholder="Not collected by this preview" />
      </label>
      <div className="about-form-actions">
        <button type="submit" className="btn btn--primary">Send feedback</button>
        <span className="mono">NO ACCOUNT NEEDED · PREVIEW ONLY</span>
      </div>
    </form>
  );
}

export default function Page() {
  return (
    <div className="site about-page">
      <section className="hero about-hero">
        <div className="blob blob--hero-a" />
        <div className="blob blob--hero-c" />
        <div className="site-wrap">
          <nav className="hero-nav" aria-label="Main navigation">
            <Link href="/" aria-label="SecondLife home" className="about-brand">
              <img src="/logo/offcut-mark.svg" alt="" width={44} height={44} />
              <span>SecondLife</span>
            </Link>
            <div className="hero-nav-links">
              <Link href="/#how">How it works</Link>
              <Link href="/app?tab=materials">Marketplace</Link>
              <Link href="/about" aria-current="page">About</Link>
              <Link href="/app?tab=materials" className="btn btn--dark">List an offcut</Link>
            </div>
          </nav>
          <div className="hero-grid about-hero-grid">
            <div className="about-hero-copy">
              <span className="hero-badge">About the team</span>
              <h1>The people behind the offcuts.</h1>
                <p className="lede">SecondLife is our DrishtiConn project for the MLH hackathon at MITS-DU, Gwalior, India.</p>
              <div className="hero-ctas">
                <a href="#contact" className="btn btn--dark btn--lg">Meet the team</a>
                <a href="#feedback" className="btn btn--secondary btn--lg">Leave feedback</a>
              </div>
            </div>
            <div className="about-competition-wrap">
              <div className="about-competition-card">
                <span className="about-string" />
                <span className="hero-tag-hole" />
                <span className="about-card-eyebrow">Built for</span>
                <strong>DrishtiConn<br />MITS-DU Gwalior</strong>
                <span className="about-rule" />
                <span className="hero-tag-pill">Snowflake Data + AI</span>
                <span className="hero-tag-pill hero-tag-pill--fill">Circular Materials</span>
                <span className="about-placeholder">Gwalior · India</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-team-section">
        <div className="about-section-intro">
          <span className="eyebrow">The team</span>
          <h2>Who built it</h2>
        </div>
        <div className="about-team-grid">
          {team.map((member) => (
            <article className="about-person" key={member.name}>
              <div className="about-team-card">
                <span className="about-card-hole" />
                <div className="about-photo-placeholder" role="img" aria-label={`${member.name} initials`}>
                  <span>{member.initials}</span>
                </div>
                <div className="about-person-copy">
                  <h3>{member.name}</h3>
                  <span className="about-person-role">{member.role}</span>
                </div>
              </div>
              <span className="about-person-string" />
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className="about-contact-section">
        <div className="about-contact-card">
          <div className="about-contact-copy">
            <span className="eyebrow">The team</span>
            <h2>Built by Madhav &amp; Dhruv</h2>
            <p>DrishtiConn project team for the MLH hackathon at MITS-DU, Gwalior.</p>
          </div>
          <div className="about-contact-actions">
            <div className="about-team-name">Madhav Gupta</div>
            <div className="about-team-name">Dhruv Jain</div>
          </div>
        </div>
      </section>

      <section id="feedback" className="about-feedback-section">
        <div className="about-feedback-copy">
          <span className="eyebrow">Feedback</span>
          <h2>Tell us what you think</h2>
          <p>Three questions, one minute. This feedback form is a preview and does not send or store responses.</p>
        </div>
        <FeedbackForm />
      </section>

      <footer className="cta-band about-footer">
        <span className="watermark" aria-hidden="true" />
        <div className="site-wrap about-footer-inner">
          <div className="about-footer-brand">
            <img src="/logo/offcut-mark-lime.svg" alt="" width={48} height={48} />
            <span>SecondLife</span>
          </div>
          <div className="about-footer-disclosure">
            <span>DRISHTICONN · MITS-DU, GWALIOR, INDIA</span>
            <span>OPEN-SOURCE ADAPTATION · ORIGINAL MIT LICENSE RETAINED</span>
            <span>CO₂e FIGURES ARE SCENARIO ESTIMATES · NO METHANE CLAIMS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
