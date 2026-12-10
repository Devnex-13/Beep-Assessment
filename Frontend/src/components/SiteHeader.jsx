import React from "react";
import { BriefcaseIcon } from "./Icons";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#" aria-label="Beep Jobs home">
        <span className="brand-mark"><BriefcaseIcon /></span>
        <span>beep<span className="brand-dot">.</span></span>
      </a>
      <span className="header-note">Your next chapter starts here</span>
    </header>
  );
}
