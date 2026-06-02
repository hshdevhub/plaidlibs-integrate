import React from "react";
import heroBg from '@/assets/static/home_hero_bg.png';
import heroConnector from '@/assets/static/home_hero_layer.png';
import heroMask from '@/assets/static/pagebanner_mask.png';

const PageBanner = ({ children }) => {
  return (
    <div
      className="relative w-full bg-cover bg-center"
      style={{
        backgroundImage: `url(${heroBg})`,
      }}
    >
      <div className="absolute inset-0 bg-[#F1EFED]/90 dark:bg-black/85 z-0" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 min-h-[300px] md:min-h-[600px] py-12 md:py-16 flex items-center justify-between flex-col md:flex-row">
        {children}
      </div>
      <img
        src={heroConnector}
        alt=""
        aria-hidden
        className="absolute w-full z-5 -mt-24 h-54 hidden md:block"
      />
      {/* Scratch Overlay Decoration */}
      <div className="absolute top-0 left-0 w-32 md:w-44 lg:w-64 z-">
        <img
          src={heroMask}
          alt="Decoration"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
};

export default PageBanner;
