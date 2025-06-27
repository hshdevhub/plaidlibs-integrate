import React from "react";
import Layout from "../components/Layout/LandingLayout";
import PageBanner from "../components/common/PageBanner";
import { FaCheck } from "react-icons/fa";
import { Link } from "react-router-dom";

const TermsOfService = () => {
  return (
    <Layout>
      <PageBanner>
        <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
          <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
            <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
              Home
            </Link>{" "}
            <span className="text-[#A72939] mx-2">➔</span> Terms of Service
          </p>
        </div>
      </PageBanner>

      <div className="w-full px-6 pt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10">
          <section className="flex-1 text-[#1f1f1f] dark:text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">
              1. Acceptance of Terms
            </h2>
            <p className="mb-8 text-gray-800 dark:text-gray-300">
              By accessing or using PlaidLibs, GeeToggy, or any affiliated services under Geeff Media LLC ("we," "our," "us"), you agree to abide by these Terms of Service. If you do not agree, please discontinue use immediately.
            </p>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">
              2. User Conduct
            </h2>
            <ul className="space-y-3 mb-8 text-gray-800 dark:text-gray-300">
              {["Posting or sharing hate speech, harassment, or discriminatory content.",
                "Spamming, self-promotion, or solicitation without prior approval.",
                "Violating copyright, intellectual property, or data protection laws.",
                "Engaging in any activities that disrupt or harm the platform or its users."]
                .map((item, index) => (
                  <li key={index} className="flex items-start justify-start gap-2">
                    <div className="min-w-[20px] min-h-[20px] flex items-center justify-center bg-[#A72939] rounded-full text-white text-[10px] mt-1 md:mt-0">
                      <FaCheck className="text-xs" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
            </ul>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">
              3. User Content & Licensing
            </h2>
            <p className="mb-8 text-gray-800 dark:text-gray-300">
              By submitting, creating, or sharing content on PlaidLibs, GeeToggy, or any Geeff Media LLC platform, you grant Geeff Media LLC a perpetual, worldwide, non-exclusive, royalty-free, irrevocable license to use, reproduce, modify, adapt, publish, translate, distribute, and display your content for publication, media, promotional, and operational purposes.
              <br /><br />
              This license remains in effect even if you delete your content or account. While we may provide attribution where appropriate, we are not required to do so.
            </p>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">
              4. Account Termination
            </h2>
            <p className="mb-8 text-gray-800 dark:text-gray-300">
              We reserve the right to suspend or terminate accounts that violate these Terms, at our discretion, without notice.
            </p>

            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#A72939]">
              5. Disclaimers & Limitations
            </h2>
            <p className="text-gray-800 dark:text-gray-300">
              We provide services "as-is" and make no guarantees regarding uptime, accuracy, or reliability. To the maximum extent permitted by law, we disclaim liability for any damages arising from platform use.
            </p>
          </section>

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

export default TermsOfService;