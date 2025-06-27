import React from "react";

const PageBanner = ({ children }) => {
  return (
    <div
      className="relative w-full bg-cover bg-center"
      style={{
        backgroundImage: `url("https://staging1.plaidlibs.com/static/images/mini_hero_bg.png")`,
      }}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 min-h-[300px] md:min-h-[600px] py-12 md:py-16 flex items-center justify-between flex-col md:flex-row">
        {children}
      </div>

      {/* Scratch Overlay Decoration */}
      <div className="absolute top-0 left-0 w-32 md:w-44 lg:w-64 z-0">
        <img
          src="https://staging1.plaidlibs.com/static/images/scratches/hero_scratch.png"
          alt="Decoration"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
};

export default PageBanner;
