import React from "react";
import Layout from "../components/Layout/LandingLayout";
import { FaCheck } from "react-icons/fa";
import PageBanner from "../components/common/PageBanner";
import { Link } from "react-router-dom";

const PrivacyPolicy = () => {
  return (
    <Layout>
      <PageBanner>
        <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
          <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
            <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
              Home
            </Link>{" "}
            <span className="text-[#A72939] mx-2">➔</span> Privacy Policy
          </p>
        </div>
      </PageBanner>


      <div className="w-full px-6 pt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10">
          {/* Content */}
          <section className="flex-1 text-[#1f1f1f] dark:text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">1. Information We Collect</h2>
            <ul className="space-y-4 mb-8 text-gray-800 dark:text-gray-300">
              {[
                "Account information (username, email, profile details).",
                "Content submitted by users.",
                "Usage data (analytics, cookies, interactions).",
                "IP addresses and device information.",
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="min-w-[20px] min-h-[20px] flex items-center justify-center bg-[#A72939] rounded-full text-white text-[10px] mt-1 md:mt-0">
                    <FaCheck className="text-xs" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">2. How We Use Your Data</h2>
            <ul className="space-y-4 mb-8 text-gray-800 dark:text-gray-300">
              {[
                "Improve and personalize our services.",
                "Analyze trends and optimize platform performance.",
                "Provide customer support and enforce policies.",
                "Promote and distribute user-generated content within our platform and affiliated media.",
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="min-w-[20px] min-h-[20px] flex items-center justify-center bg-[#A72939] rounded-full text-white text-[10px] mt-1 md:mt-0">
                    <FaCheck className="text-xs" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">3. Data Sharing & Third Parties</h2>
            <p className="mb-8 text-gray-800 dark:text-gray-300">
              We do not sell personal data. However, we may use third-party analytics, advertising, or
              service providers who process data in compliance with privacy laws.
            </p>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">4. User Rights & Data Removal</h2>
            <p className="text-gray-800 dark:text-gray-300">
              Users may request access to or deletion of their stored data by contacting
              <span className="text-[#A72939]"> [Insert Contact Email]</span>. Note that user-generated
              content may still be retained under our non-revocable content license.
            </p>
          </section>

          {/* Image on the right */}
          <div className="flex-shrink-0">
            <img
              src="https://staging1.plaidlibs.com/static/images/scratches/staff_picks.png"
              alt="Decoration"
              className="w-32 md:w-44 lg:w-56"
            />
          </div>
        </div>
      </div>


    </Layout>
  );
};

export default PrivacyPolicy;
