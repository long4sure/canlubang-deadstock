export function SubmittedView({ onHome, onListings }) {
  return (
    <div id="view-submitted" className="text-center py-5">
      <p className="cd-stamp">SUBMITTED</p>
      <h2 className="cd-section-title mt-3">PIECE DROPPED.</h2>
      <p className="cd-section-sub">Admin will review your submission.<br />Approved items go live on the rack.</p>
      <div className="d-flex gap-2 justify-content-center mt-4">
        <button className="cd-btn-primary" onClick={onHome}>BACK TO RACK -&gt;</button>
        <button className="cd-btn-ghost" onClick={onListings}>MY PIECES</button>
      </div>
    </div>
  );
}
