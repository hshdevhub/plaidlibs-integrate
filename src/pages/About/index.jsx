import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import { FaCheckCircle, FaSmile, FaUsers } from "react-icons/fa";
import { Link } from "react-router-dom";
import PageBanner from "../../components/common/PageBanner";
import { FaPenRuler } from "react-icons/fa6";
import aboutHero from "@/assets/static/about_hero.png";
import aboutBg from "@/assets/static/create_what_bg.png";
import aboutHeroMask from "@/assets/static/about_hero_mask.png";
import aboutMeetMacquipMask from "@/assets/static/about_meet_macquip_mask.png";
import meetMacquip from "@/assets/static/about_meet_macquip.png";
import meetMacquipBg from "@/assets/static/about_meet_macquip_bg.png";
import joinPlaidlib from "@/assets/static/about_join_plaidlib.png";
import joinPlaidlibBg from "@/assets/static/about_join_plaidlib_bg.png";
import aboutVisionMask from "@/assets/static/about_vision_mask.png";

const AboutUs = () => {
  return (
    <Layout>
      <PageBanner>
        <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
          <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
            About <span className="text-[#A72939]">PlaidLibs</span>
          </h1>
          <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
            <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
              Home
            </Link>{" "}
            <span className="text-[#A72939] mx-2">➔</span> About PlaidLibs
          </p>
        </div>
      </PageBanner>

      <section className="w-full max-w-7xl mx-auto px-6 pt-16">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between text-black dark:text-white px-4 py-12 md:py-20 gap-8">
          <div className="w-full md:w-2/3">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 font-[LibreCaslonText]">
              Our Story – The <span className="text-[#A72939]">PlaidLibs</span> Journey
            </h2>
            <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed mb-6">
              The adventure of PlaidLibs began as a simple idea: create a platform for creative minds to share their stories. We wanted to go beyond the basic story games, making a more interactive, engaging and accessible destination where everyone feels like they belong. And in 2021, PlaidLibs was born with its unique plaid-infused spirit.
            </p>
            <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed">
              Our goal is to connect people through humor and storytelling, offering a place where anyone can be a writer, a beginner can take whatever story direction they want, and everyone walks away with a fun experience. We believe that storytelling is more important now than ever to enhance shared meaning around us.
            </p>
          </div>

          <div className="relative w-full md:w-1/3 flex items-center justify-center px-5">
            <div className="absolute hidden md:block w-90 h-76 bg-[#A72939]/80 -rotate-6 -z-10 rounded-xl" />
            <img
              src={aboutHero}
              alt="Writer using PlaidLibs"
              className="relative w-full max-w-md rounded-xl shadow-lg z-10"
            />
          </div>
        </div>
      </section>

      <section
        className="relative bg-cover bg-center bg-no-repeat py-44 md:py-64 px-6 md:px-12"
        style={{ backgroundImage: `url(${aboutBg})` }}
      >
        {/* Top Left Torn Image */}
        <img
          src={aboutHeroMask}
          alt="Top Rated Overlay"
          className="absolute hidden md:block top-0 left-0 w-32 md:w-48 lg:w-64 z-0"
        />

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-black dark:text-white font-[YoungSerif]">
            How <span className="text-[#A72939]">PlaidLibs</span> Works?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Step 1 */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md h-full p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl md:text-4xl font-bold text-[#A72939] mr-4">01</div>
                <h3 className="text-xl md:text-2xl font-bold text-[#1f1f1f] dark:text-white">Pick A Story Type</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm md:text-base">
                Choose from various themes like sci-fi, mystery, fantasy, adventure, or even a custom storyline!
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md h-full p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl md:text-4xl font-bold text-[#A72939] mr-4">02</div>
                <h3 className="text-xl md:text-2xl font-bold text-[#1f1f1f] dark:text-white">Fill In The Blanks</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm md:text-base">
                Get as creative (or as silly) as you want! Enter nouns, verbs, adjectives, and more to shape your unique story.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md h-full p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl md:text-4xl font-bold text-[#A72939] mr-4">03</div>
                <h3 className="text-xl md:text-2xl font-bold text-[#1f1f1f] dark:text-white">Watch The Magic Happen</h3>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm md:text-base">
                Click the "Generate" button and enjoy a one-of-a-kind, laugh-out-loud tale that’s uniquely yours!
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-16 px-6">
        {/* Top Torn Edge Image (Moved to Top Right) */}
        <div className="absolute top-0 right-0 w-full z-0 flex justify-end">
          <img
            src={aboutMeetMacquipMask}
            alt="Torn Edge"
            className="w-28 md:w-40 lg:w-52"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-10">
            {/* Left Image with Background */}
            <div className="relative w-full md:w-1/2 flex justify-center items-center">
              <div
                className="absolute inset-0 bg-no-repeat bg-center bg-contain"
                style={{
                  backgroundImage: `url(${meetMacquipBg})`,
                  zIndex: 0,
                }}
              ></div>
              <img
                src={meetMacquip}
                alt="MacQuip Character"
                className="relative max-h-[440px] z-10"
              />
            </div>

            {/* Right Text Content */}
            <div className="w-full md:w-1/2">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                Meet <span className="text-[#A72939]">MacQuip</span>™ – Your Witty Storytelling Sidekick!
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Say hello to our Scottish mascot who embodies all that's "PlaidLibs!" He's a witty, clever character with a flair for the dramatic and a knack for shifting funny tales and unexpected story directions. He's always by your side as a storytelling superstar, ready to help with any writer's block.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                MacQuip brings a touch of tartan charm to every PlaidLibs adventure. Look out for his helpful tips and quips along the way to enhance your storytelling experience.
              </p>
            </div>
          </div>
        </div>
      </section>


      <section
        className="relative bg-cover bg-center bg-no-repeat py-44 md:py-64 px-6 md:px-12"
        style={{ backgroundImage: `url(${aboutBg})` }}
      >
        {/* Top Left Torn Image */}
        <img
          src={aboutVisionMask}
          alt="Mission Overlay"
          className="absolute hidden md:block top-0 left-0 w-32 md:w-48 lg:w-64 z-0"
        />

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-black dark:text-white font-[YoungSerif]">
            Our <span className="text-[#A72939]">Mission</span> & Values
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center mt-10">
            {/* Card 1 - Creativity */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md p-8 h-full">
              <div className="w-20 h-20 mx-auto mb-5 flex items-center justify-center rounded-full bg-[#A72939]/10 text-[#A72939] text-3xl">
                <FaPenRuler />
              </div>
              <h3 className="text-2xl font-bold text-[#1f1f1f] dark:text-white mb-2">Creativity</h3>
              <p className="text-gray-700 dark:text-gray-300">
                Express yourself through humor and storytelling.
              </p>
            </div>

            {/* Card 2 - Laughter & Fun */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md p-8 h-full">
              <div className="w-20 h-20 mx-auto mb-5 flex items-center justify-center rounded-full bg-[#A72939]/10 text-[#A72939] text-3xl">
                <FaSmile />
              </div>
              <h3 className="text-2xl font-bold text-[#1f1f1f] dark:text-white mb-2">Laughter & Fun</h3>
              <p className="text-gray-700 dark:text-gray-300">
                Because the best stories are the ones that make you smile.
              </p>
            </div>

            {/* Card 3 - Community */}
            <div className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md p-8 h-full">
              <div className="w-20 h-20 mx-auto mb-5 flex items-center justify-center rounded-full bg-[#A72939]/10 text-[#A72939] text-3xl">
                <FaUsers />
              </div>
              <h3 className="text-2xl font-bold text-[#1f1f1f] dark:text-white mb-2">Community</h3>
              <p className="text-gray-700 dark:text-gray-300">
                Share, compete, and engage with other wordplay enthusiasts.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-24 md:gap-10">
          {/* Left Content */}
          <div className="w-full md:w-2/3">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
              Join The <span className="text-[#A72939]">PlaidLibs</span> Community!
            </h2>
            <p className="mb-6 text-gray-700 dark:text-gray-300 text-md md:text-lg leading-relaxed">
              PlaidLibs is more than just a platform—it's a movement. Sign up today and unlock exclusive features like personalized story recommendations, contributor perks, and networking opportunities.
            </p>

            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-3">
                <FaCheckCircle className="text-[#A72939]" />
                <span className="text-gray-800 dark:text-gray-300">
                  Engage with a Thriving Writing Community
                </span>
              </div>
              <div className="flex items-center gap-3">
                <FaCheckCircle className="text-[#A72939]" />
                <span className="text-gray-800 dark:text-gray-300">
                  Get Featured on Our Platform
                </span>
              </div>
            </div>

            <a
              href="/signup"
              className="inline-block bg-[#A72939] text-white rounded-full px-6 py-2 font-semibold hover:opacity-90 transition"
            >
              Sign Up Now
            </a>
          </div>

          {/* Right Character Image */}
          <div className="relative w-full md:w-1/3 px-6 flex justify-center items-center">
            <div
              className="absolute inset-0 bg-no-repeat bg-center bg-contain"
              style={{
                backgroundImage: `url(${joinPlaidlibBg})`,
                zIndex: 0,
              }}
            />
            <img
              src={joinPlaidlib}
              alt="Plaid Character"
              className="relative max-h-[500px] z-10"
            />
          </div>
        </div>
      </section>


    </Layout>
  );
};

export default AboutUs;
