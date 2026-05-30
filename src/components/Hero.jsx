export function Hero({ onShop }) {
  return (
    <section className="cd-hero" id="heroSection">
      <div className="tape-runner tape-top">CANLUBANG DEADSTOCK - PRE-LOVED - ONE OF A KIND - LAGUNA PH - WORN NOT WASTED - CANLUBANG DEADSTOCK -&nbsp;</div>
      <div className="container-fluid px-4 hero-body">
        <div className="hero-inner">
          <p className="hero-eyebrow">[ canlubang, laguna - underground thrift ]</p>
          <h1 className="hero-title">
            <span className="ht-1">WORN</span>
            <span className="ht-2">NOT</span>
            <span className="ht-3">WASTED.</span>
          </h1>
          <div className="hero-rule" />
          <p className="hero-body-text">Pre-loved pieces from the streets of Canlubang.<br />Cop direct from sellers via Facebook - no middleman.</p>
          <button className="cd-btn-primary mt-4" onClick={onShop}>DIG THE RACK -&gt;</button>
        </div>
        <div className="hero-skull" aria-hidden="true">CD</div>
      </div>
      <div className="tape-runner tape-bottom">CANLUBANG DEADSTOCK - PRE-LOVED - ONE OF A KIND - LAGUNA PH - WORN NOT WASTED - CANLUBANG DEADSTOCK -&nbsp;</div>
    </section>
  );
}
