import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { FaPaintBrush, FaFileAlt, FaCogs } from "react-icons/fa";
import createHero from "@/assets/static/create_hero.png";
import createHeroScratch from "@/assets/static/create_why_create_scratch.png"
import whyCreate from "@/assets/static/create_why_create.png"
import createWhatBg from "@/assets/static/create_what_bg.png";
import createWhatMask from "@/assets/static/create_what_mask.png";

const Create = () => {
    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto py-12 pb-24">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Unleash <span className="text-[#A72939]">Your Creativity</span> - Start Creating Today!
                    </h1>
                    <p className="mt-4 mb-6 text-gray-700 dark:text-gray-300">
                        Lorem ipsum dolor sit amet consectetur. Imperdiet eu nec qsentior conare quisen gasum use tortor pharetra. Neque et vitae augue vestibulum facilisi amet nunc.
                    </p>
                    <a
                        href="/signup"
                        className="inline-block px-6 py-2 border border-[#A72939] text-[#A72939] rounded-full hover:bg-[#A72939] hover:text-white transition"
                    >
                        Sign Up Now
                    </a>
                </div>
            </PageBanner>

            <section className="relative w-full py-8 px-4 bg-white dark:bg-[#1a1a1a]">
                <div className="max-w-7xl mx-auto relative -mt-28 z-100">
                    <img
                        src={createHero}
                        alt="Create Interface"
                        className="w-full h-auto object-cover shadow-xl bg-white dark:bg-[#1f1f1f] rounded-3xl"
                    />
                    <img
                        src={createHeroScratch}
                        alt="Why Create Scratch"
                        className="absolute z-10 w-24 sm:w-32 md:w-44 lg:w-52 xl:w-56 bottom-0 right-0 translate-x-0 translate-y-0 md:translate-x-24 md:translate-y-24 lg:translate-x-26 lg:translate-y-26 hidden md:block"
                    />
                </div>
            </section>

            <section className="py-16 md:py-24 relative overflow-hidden bg-white dark:bg-[#1a1a1a]">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center relative z-10">
                    <div>
                        <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white mb-4 font-[YoungSerif]">
                            Why <span className="text-[#A72939]">Create</span>? Empower Your Vision
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-6">
                            Showcase your talent, collaborate with a vibrant community, and gain recognition for your work. Unlock achievements, build your portfolio, and make an impact!
                        </p>
                        <ul className="space-y-4">
                            {["Showcase Your Work, Gain visibility for your projects.", "Collaborate with Others, Work with like-minded creators.", "Earn Rewards & Recognition, Get badges, achievements.", "Build Your Portfolio, Strengthen your online presence."].map((item, idx) => (
                                <li key={idx} className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-[#A72939] flex items-center justify-center text-white text-xs mt-1">✓</div>
                                    <p className="text-gray-800 dark:text-white">{item}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex justify-center">
                        <img
                            src={whyCreate}
                            alt="Creator Illustration"
                            className="rounded-lg shadow-lg w-full max-w-md"
                        />
                    </div>
                </div>
            </section>

            <section
                className="relative bg-cover bg-center bg-no-repeat py-48 px-6"
                style={{ backgroundImage: `url(${createWhatBg})` }}
            >
                <img
                    src={createWhatMask}
                    alt="Decorative Scratch"
                    className="absolute bottom-0 left-0 md:-bottom-20 md:left-10 w-24 md:w-36 lg:w-64 z-0"
                />

                <div className="max-w-7xl mx-auto relative z-10 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold mb-12 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        What Can You <span className="text-[#A72939]">Create</span>?
                    </h2>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
                        <div className="flex flex-col items-center text-center max-w-sm">
                            <FaPaintBrush className="text-[#A72939] text-4xl mb-4" />
                            <h4 className="text-xl font-semibold text-[#1f1f1f] dark:text-white">Designs & Artwork</h4>
                            <p className="text-gray-700 dark:text-gray-300 mt-2">
                                Upload stunning visuals and creative pieces.
                            </p>
                        </div>

                        <div className="hidden md:block text-[#A72939] text-2xl font-bold">➔</div>

                        <div className="flex flex-col items-center text-center max-w-sm">
                            <FaFileAlt className="text-[#A72939] text-4xl mb-4" />
                            <h4 className="text-xl font-semibold text-[#1f1f1f] dark:text-white">Content & Articles</h4>
                            <p className="text-gray-700 dark:text-gray-300 mt-2">
                                Share knowledge and insights with the community.
                            </p>
                        </div>

                        <div className="hidden md:block text-[#A72939] text-2xl font-bold">➔</div>

                        <div className="flex flex-col items-center text-center max-w-sm">
                            <FaCogs className="text-[#A72939] text-4xl mb-4" />
                            <h4 className="text-xl font-semibold text-[#1f1f1f] dark:text-white">Innovative Projects</h4>
                            <p className="text-gray-700 dark:text-gray-300 mt-2">
                                Develop and showcase new tools or concepts.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="pt-28 md:pt-42 px-6 text-center">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white mb-6 leading-snug font-[YoungSerif]">
                        Join The <span className="text-[#A72939]">Creator's Hub</span> And <br />
                        Bring Your Ideas To Life!
                    </h2>
                    <a
                        href="/signup"
                        className="inline-block mt-4 px-6 py-3 border border-[#A72939] text-[#A72939] rounded-full font-medium hover:bg-[#A72939] hover:text-white transition"
                    >
                        Signup
                    </a>
                </div>
            </section>
        </Layout>
    );
};

export default Create;
