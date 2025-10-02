import React, { useState } from "react";
import Layout from "../components/Layout/LandingLayout";
import { FaChevronDown } from "react-icons/fa"; // Add this at the top if not already
import { MdEmail, MdPhone } from "react-icons/md";
import PageBanner from "../components/common/PageBanner";
import { Link } from "react-router-dom";
import sectionBg from "@/assets/static/create_what_bg.png";
import mask from "@/assets/static/faq_mask.png";

const faqs = [
  {
    question: "What Is 'The House Of Plaid'?",
    answer:
      "The House of Plaid is our community hub where members can showcase their stories, collaborate with other writers, and participate in exclusive events. It's the central gathering place for all PlaidLibs enthusiasts, offering resources, writing challenges, and opportunities to connect with like-minded storytellers. Members can earn special badges and recognition for their contributions to The House of Plaid community.",
  },
  {
    question: "How Do I Vote For The Next Chapter?",
    answer:
      "To vote for the next chapter in collaborative stories, simply visit the story page and scroll down to the \"Vote For Next Chapter\" section. You'll see multiple options submitted by community members. Click the \"Vote\" button next to your preferred continuation. Each account can vote once per voting period, which typically lasts 48 hours. The option with the most votes becomes the official next chapter. You need to be a registered user to participate in voting.",
  },
  {
    question: "What Is 'The House Of Plaid'?",
    answer:
      "The House of Plaid is our community hub where members can showcase their stories, collaborate with other writers, and participate in exclusive events. It's the central gathering place for all PlaidLibs enthusiasts, offering resources, writing challenges, and opportunities to connect with like-minded storytellers. Members can earn special badges and recognition for their contributions to The House of Plaid community.",
  },
  {
    question: "How Do I Vote For The Next Chapter?",
    answer:
      "To vote for the next chapter in collaborative stories, simply visit the story page and scroll down to the \"Vote For Next Chapter\" section. You'll see multiple options submitted by community members. Click the \"Vote\" button next to your preferred continuation. Each account can vote once per voting period, which typically lasts 48 hours. The option with the most votes becomes the official next chapter. You need to be a registered user to participate in voting.",
  },
  {
    question: "What Is 'The House Of Plaid'?",
    answer:
      "The House of Plaid is our community hub where members can showcase their stories, collaborate with other writers, and participate in exclusive events. It's the central gathering place for all PlaidLibs enthusiasts, offering resources, writing challenges, and opportunities to connect with like-minded storytellers. Members can earn special badges and recognition for their contributions to The House of Plaid community.",
  },
  {
    question: "How Do I Vote For The Next Chapter?",
    answer:
      "To vote for the next chapter in collaborative stories, simply visit the story page and scroll down to the \"Vote For Next Chapter\" section. You'll see multiple options submitted by community members. Click the \"Vote\" button next to your preferred continuation. Each account can vote once per voting period, which typically lasts 48 hours. The option with the most votes becomes the official next chapter. You need to be a registered user to participate in voting.",
  },
  {
    question: "How Do I Submit An Idea For The Next Chapter?",
    answer:
      "To submit an idea for the next chapter, navigate to the story you want to contribute to and click the \"Submit Chapter Idea\" button below the current chapter. You'll need to write your continuation (typically 300-500 words) in the submission form. Make sure your submission aligns with the story's theme and follows community guidelines. All submissions are reviewed by moderators before appearing in the voting section. You can submit one idea per chapter, and submissions close 24 hours before voting begins.",
  },
  {
    question: "Can I Edit My Submitted Idea?",
    answer:
      "Yes, you can edit your submitted chapter idea until the submission period closes. To do this, go to your profile dashboard and select \"My Submissions.\" Find the relevant chapter idea and click the \"Edit\" button. Make your changes and save. Once the submission period ends or if voting has already begun, you can no longer edit your entry. If you need to make critical changes after this point, please contact our moderation team through the support email with your request.",
  },
  {
    question: "How Do I Submit An Idea For The Next Chapter?",
    answer:
      "To submit an idea for the next chapter, navigate to the story you want to contribute to and click the \"Submit Chapter Idea\" button below the current chapter. You'll need to write your continuation (typically 300-500 words) in the submission form. Make sure your submission aligns with the story's theme and follows community guidelines. All submissions are reviewed by moderators before appearing in the voting section. You can submit one idea per chapter, and submissions close 24 hours before voting begins.",
  },
  {
    question: "Can I Edit My Submitted Idea?",
    answer:
      "Yes, you can edit your submitted chapter idea until the submission period closes. To do this, go to your profile dashboard and select \"My Submissions.\" Find the relevant chapter idea and click the \"Edit\" button. Make your changes and save. Once the submission period ends or if voting has already begun, you can no longer edit your entry. If you need to make critical changes after this point, please contact our moderation team through the support email with your request.",
  },
  {
    question: "How Do I Submit An Idea For The Next Chapter?",
    answer:
      "To submit an idea for the next chapter, navigate to the story you want to contribute to and click the \"Submit Chapter Idea\" button below the current chapter. You'll need to write your continuation (typically 300-500 words) in the submission form. Make sure your submission aligns with the story's theme and follows community guidelines. All submissions are reviewed by moderators before appearing in the voting section. You can submit one idea per chapter, and submissions close 24 hours before voting begins.",
  },
  {
    question: "Can I Edit My Submitted Idea?",
    answer:
      "Yes, you can edit your submitted chapter idea until the submission period closes. To do this, go to your profile dashboard and select \"My Submissions.\" Find the relevant chapter idea and click the \"Edit\" button. Make your changes and save. Once the submission period ends or if voting has already begun, you can no longer edit your entry. If you need to make critical changes after this point, please contact our moderation team through the support email with your request.",
  },
];


const Faq = () => {
  const [search, setSearch] = useState("");
  const [filteredFaqs, setFilteredFaqs] = useState(faqs);
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleIndex = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const handleSearch = () => {
    const filtered = faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredFaqs(filtered);
  };

  const handleClear = () => {
    setSearch("");
    setFilteredFaqs(faqs);
    setActiveIndex(null);
  };


  return (
    <Layout>
      <PageBanner>
        <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
          <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            Help/FAQs
          </h1>
          <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
            <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
              Home
            </Link>{" "}
            <span className="text-[#A72939] mx-2">➔</span> Help/FAQs
          </p>
        </div>
      </PageBanner>


      {/* Search Section */}
      <section className="pt-16 md:mt-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-[#1f1f1f] dark:text-white">
            Find Answers To Common Questions
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <input
              type="text"
              placeholder="Search Any Keyword Here"
              className="w-full sm:w-80 px-4 py-2 rounded border border-gray-300 dark:border-gray-600 text-black dark:text-white bg-white dark:bg-[#2a2a2a] placeholder-gray-500 dark:placeholder-gray-400 transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                className="px-4 py-2 bg-[#A72939] text-white rounded hover:opacity-90 transition"
                onClick={handleSearch}
              >
                Search
              </button>
              {search && (
                <button
                  onClick={handleClear}
                  className="px-4 py-2 border border-[#A72939] text-[#A72939] rounded hover:bg-[#a7293910] transition"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Accordion Section */}
      <section
        className="relative py-48 px-6 bg-cover bg-center"
        style={{
          backgroundImage: `url(${sectionBg})`,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <div
                  key={index}
                  className="border border-[#A72939]/20 rounded-lg shadow-sm bg-white dark:bg-[#1f1f1f]"
                >
                  <button
                    className="w-full flex justify-between items-center text-left px-6 py-4 text-[#1f1f1f] dark:text-white font-medium text-base md:text-lg focus:outline-none"
                    onClick={() => toggleIndex(index)}
                  >
                    {faq.question}
                    <FaChevronDown
                      className={`transform transition-transform duration-300 ${activeIndex === index ? "rotate-180" : ""}`}
                    />
                  </button>
                  {activeIndex === index && (
                    <div className="px-6 pb-6 text-gray-700 dark:text-gray-300 text-sm md:text-base">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-lg text-gray-600 dark:text-gray-400">No results found.</p>
            )}
          </div>
        </div>
      </section>

      <section className="relative pt-16 px-6">
        {/* Torn Image - Top Right */}
        <div className="hidden md:block absolute top-0 right-60 z-0">
          <img
            src={mask}
            alt="Torn Decoration"
            className="w-32 md:w-44 lg:w-56"
          />
        </div>

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            Contact <span className="text-[#A72939]">Support</span>
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-8 text-md md:text-lg max-w-xl mx-auto">
            Still need help? Contact us for further details.
          </p>

          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-3">
              <MdEmail className="text-[#A72939] text-2xl" />
              <p className="text-md md:text-lg text-gray-800 dark:text-gray-300">
                Support@HouseofPlaid.Com
              </p>
            </div>

            <div className="flex items-center gap-3">
              <MdPhone className="text-[#A72939] text-2xl" />
              <p className="text-md md:text-lg text-gray-800 dark:text-gray-300">
                +1 (555) 123-4567
              </p>
            </div>
          </div>
        </div>
      </section>


    </Layout>
  );
};

export default Faq;
