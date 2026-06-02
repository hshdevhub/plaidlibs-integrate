import React from "react";
import lightbgImage from "../../assets/light/page-banner.png";
import lightlogo from "../../assets/light/logo.png";
import darkBgImage from "../../assets/dark/page-banner.png";
import darkLogo from "../../assets/dark/logo.png";
import { useTheme } from "../../hooks/ThemeContext";
import { useNavigate } from "react-router-dom";
import { FaFacebook, FaLinkedin, FaYoutube, FaPinterest } from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";
import footerLogo from '@/assets/static/logo.png';
import footerNewsletterLogo from '@/assets/static/footer_newsletter_logo.png';
import footerBg from '@/assets/static/footer_bg.png';
import footerLeftArt from '@/assets/static/footer_left_art.png';
import footerRightArt from '@/assets/static/footer_right_art.png';

const navLinks = [
  { label: "Community Guidelines", path: "/community-guidelines" },
  { label: "Help / FAQ", path: "/faqs" },
  { label: "Report Content", path: "/report" },
  { label: "Leaderboard", path: "/community-leaderboard" },
  { label: "Achievements & Badges", path: "/achievements_and_badges" },
  { label: "PlaidLibs Archive", path: "/plaidtionary" },
  { label: "MacQuip's Picks", path: "/macquip" },
  { label: "Plaidtionary", path: "/plaidtionary" },
  { label: "Grand Plaidlibs™", path: "/grand-plaidestry" },
  { label: "Seasonal Events", path: "/seasonal-events" },
  { label: "Shop", path: "/shop" },
];


const Footer = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  return (
    <footer className="relative w-full text-white mt-34">
      {/* Background artwork */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${footerBg})` }}
        />
        <div className="absolute inset-0 bg-[#817E6D] dark:bg-black z-0" />
        <div
          className="absolute top-0 left-0 h-full bg-no-repeat bg-left bg-contain"
          style={{ backgroundImage: `url(${footerLeftArt})`, width: '25%' }}
        />
        <div
          className="absolute top-0 right-0 h-full bg-no-repeat bg-right bg-contain"
          style={{ backgroundImage: `url(${footerRightArt})`, width: '25%' }}
        />
        <div className="absolute inset-0 bg-[#212121]/80 dark:bg-[#A72939]/30 z-10" />
      </div>

      {/* Main Footer Content */}
      <div className="relative z-20 px-6 md:px-16 py-20 grid grid-cols-1 md:grid-cols-8 gap-12 text-sm md:text-base text-white">
        {/* Left Section */}
        <div className="md:col-span-3 flex flex-col justify-center max-w-xl mx-auto">
          <img
            src={footerLogo}
            alt="PlaidLibs"
            className="h-18 max-w-fit my-4"
          />
          {/* <h2 className="text-xl font-bold mb-2">PlaidLibs</h2> */}
          <p className="text-sm text-white/80 mb-4">
            PlaidLibs is an interactive space where you can read, write and share stories with an engaged audience. Whether you're a writer or reader, there's something for everyone.
          </p>
          <div className="flex gap-4 mt-4 text-xl">
            <FaFacebook onClick={() => window.open("https://www.facebook.com/promptreflection", "_blank")} className="hover:text-white cursor-pointer" />
            <FaLinkedin onClick={() => window.open("https://www.linkedin.com/company/plaidlibs", "_blank")} className="hover:text-white cursor-pointer" />
            <FaYoutube onClick={() => window.open("https://www.youtube.com/@promptreflection", "_blank")} className="hover:text-white cursor-pointer" />
            <FaPinterest onClick={() => window.open("https://www.pinterest.com/", "_blank")} className="hover:text-white cursor-pointer" />
            <BsTwitterX onClick={() => window.open("https://www.x.com/", "_blank")} className="hover:text-white cursor-pointer" />
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 grid grid-cols-2 gap-6">
          {[0, 1].map((col) => (
            <div key={col}>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              {navLinks.slice(col * 6, col * 6 + 6).map((item) => (
                <p
                  key={item.label}
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    navigate(item.path);
                  }}
                  className="text-sm text-white/80 mb-3 hover:underline cursor-pointer"
                >
                  {item.label}
                </p>
              ))}
            </div>
          ))}
        </div>


        {/* Newsletter */}
        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Newsletter</h3>
          <p className="text-sm text-white/80 mb-4">
            Subscribe to our newsletter to get the latest news and updates.
          </p>
          <div className="relative mb-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full pl-4 pr-12 py-2 text-black bg-white rounded placeholder:text-gray-500"
            />
            <img
              src={footerNewsletterLogo}
              alt="Mascot"
              className="absolute -top-10 right-[-20px] h-24 w-auto z-20"
            />
          </div>
          <button className="px-4 py-2 bg-white text-black hover:bg-gray-100 rounded w-full font-medium">
            Subscribe
          </button>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-20 border-t border-white/30 px-6 md:px-16 py-4 flex flex-col md:flex-row justify-between text-sm text-white/80 items-center">
        <p>© PlaidLibs. All Rights Reserved.</p>
        <div className="flex gap-4 mt-2 md:mt-0">
          <span
            className="hover:underline cursor-pointer"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              navigate("/privacy-policy");
            }}
          >
            Privacy Policy
          </span>
          <span
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              navigate("/terms-of-service");
            }}
            className="hover:underline cursor-pointer"
          >
            Terms of Service
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
