import React from "react";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> MADE FOR YOUR FIRST MOVE</span>
        <h1>Good work.<br /><span>Fresh start.</span></h1>
        <p>Real opportunities for the next generation. Find a role that’s ready for you.</p>
      </div>
      <div className="hero-stamp" aria-hidden="true">
        <span>YOUR</span>
        <strong>START</strong>
        <span>IS HERE <span className="stamp-arrow">↘</span></span>
      </div>
      <div className="hero-scribble" aria-hidden="true">✳</div>
    </section>
  );
}
