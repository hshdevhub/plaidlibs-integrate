import React from "react";
import Layout from "../components/Layout/LandingLayout";
import PageBanner from "../components/common/PageBanner";
import { Link } from "react-router-dom";

const CommunityGuidelines = () => {
  const guidelines = [
    {
      title: "Respect Others",
      content:
        "Treat all community members with respect, regardless of their opinions, cultures, or backgrounds. Refrain from using negative or harmful language, hate speech, personal attacks, harassment, bullying, or threats.",
    },
    {
      title: "Stay On-Topic",
      content:
        "Ensure your contributions are relevant to the discussion at hand. Avoid spamming, self-promotion, and irrelevant content.",
    },
    {
      title: "Share Authentically",
      content:
        "Share your own experiences and perspectives. Avoid plagiarism and ensure all information is accurate and truthful. Contribute high-quality content that enriches the community.",
    },
    {
      title: "Protect Privacy",
      content:
        "Do not share personal information, including names, addresses, or contact details of others without their consent.",
    },
    {
      title: "Maintain Civility",
      content:
        "Engage in constructive discussions and avoid inflammatory or divisive statements. Aim for productive conversations and respectful disagreements.",
    },
    {
      title: "Follow The Law",
      content:
        "Do not post illegal content, including copyrighted material, or infringe on others' rights. Respect intellectual property rights and provide proper attribution when sharing content.",
    },
    {
      title: "Report Concerns",
      content:
        "If you encounter content that violates these guidelines, report it to the GeeToggy moderation team.",
    },
    {
      title: "Language",
      content:
        "All content should be in the primary language of the community to ensure clear and effective communication.",
    },
    {
      title: "Moderation",
      content:
        "Our moderators are here to ensure a positive environment and may issue warnings, temporary bans, or permanent removals for guideline violations. Moderation decisions are final and aimed at maintaining community standards.",
    },
    {
      title: "Consequences",
      content:
        "Violations of these guidelines may result in warnings, temporary bans, or permanent removal from the community, depending on the severity of the breach. By following these guidelines, you contribute to a thriving and welcoming community where everyone can share their experiences and perspectives comfortably.",
    },
  ];

  return (
    <Layout>
      <PageBanner>
        <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
          <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            Community Guidelines
          </h1>
          <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
            <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
              Home
            </Link>{" "}
            <span className="text-[#A72939] mx-2">➔</span> Community Guidelines
          </p>
        </div>
      </PageBanner>

      <div className="w-full px-6 pt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10">
          <section className="flex-1 text-[#1f1f1f] dark:text-white">
            <p className="mb-8 text-gray-800 dark:text-gray-300">
              Welcome to GeeToggy (under construction, a platform by GeeffMedia)! We're dedicated to fostering a respectful and engaging community. Please adhere to the following guidelines to help us create a positive experience for everyone:
            </p>

            {guidelines.map((item, index) => (
              <div key={index} className="mb-6">
                <h2 className="text-xl md:text-2xl font-bold mb-2 text-[#A72939]">{index + 1}. {item.title}</h2>
                <p className="text-gray-800 dark:text-gray-300">{item.content}</p>
              </div>
            ))}

            <p className="mt-8 text-gray-800 dark:text-gray-300">
              Thank you for being a part of <strong><a href="https://plaidlibs.com" target="_blank" rel="noopener noreferrer"> Plaidlibs.com</a></strong>, brought to you by <strong>PlaidLibs</strong>!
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

export default CommunityGuidelines;
