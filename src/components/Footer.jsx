import { Logo } from './Logo';

export function Footer({ onNavigate }) {
  return (
    <footer className="cd-footer">
      <div className="tape-runner reverse-runner">CANLUBANG DEADSTOCK - PRE-LOVED - ONE OF A KIND - LAGUNA PH - WORN NOT WASTED - CANLUBANG DEADSTOCK -&nbsp;</div>
      <div className="container-fluid px-4 footer-bottom">
        <Logo compact onClick={() => onNavigate('home')} />
        <span className="cd-section-sub">
          Canlubang, Laguna - A project of <a href="https://jcmd.online/" target="_blank" rel="noopener noreferrer">JCMD 2026</a>
        </span>
      </div>
    </footer>
  );
}
