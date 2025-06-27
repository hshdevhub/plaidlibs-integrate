import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import { FaCheckCircle, FaTimesCircle, FaTrophy } from "react-icons/fa";
import PageBanner from "../../components/common/PageBanner";
import { Link } from "react-router-dom";

const badges = [
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: true,
    },
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: false,
    },
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: true,
    },
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: false,
    },
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: true,
    },
    {
        name: "Newcomer",
        criteria: "Sign up & complete profile",
        description: "Welcome to the community!",
        earned: false,
    },
];

const AchievementsAndBadges = () => {
    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Achievements and Badges
                    </h1>
                    <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
                        <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
                            Home
                        </Link>{" "}
                        <span className="text-[#A72939] mx-2">➔</span> Achievements and Badges
                    </p>
                </div>
            </PageBanner>

            <section className="w-full max-w-7xl mx-auto px-6 pt-16">
                <div className="relative z-10 flex flex-col md:flex-row items-start justify-between text-black dark:text-white px-4 py-12 md:py-20 gap-8">
                    {/* Text Content */}
                    <div className="w-full md:w-1/2">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 font-[LibreCaslonText]">
                            Unlock <span className="text-[#A72939]">Achievements</span> and Stand Out!
                        </h2>
                        <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed">
                            Earning badges is a fun way to recognize your contributions! Each badge represents your engagement, expertise, and dedication to the community. Use accolades to enhance online browsing stories, show off your accomplishments, and track how you've grown since joining. The more you contribute, the more you earn!
                        </p>
                    </div>

                    {/* Image Stack */}
                    <div className="w-full md:w-1/3 relative px-5">
                        <div className="relative w-full flex justify-center items-center">
                            {/* <div className="absolute top-4 left-1 w-full h-full bg-[#A72939]/10 rounded-xl z-0 rotate-3" /> */}
                            <div className="absolute hidden md:block w-94 h-80 bg-[#A72939]/80 rotate-6 -z-10 rounded-xl" />
                            {/* <div className="absolute top-2 left-2 w-full h-full bg-[#A72939]/20 rounded-xl z-0 rotate-6" /> */}
                            <img
                                src="https://staging1.plaidlibs.com/static/images/achievement-book.png"
                                alt="Achievement Book"
                                className="relative z-10 w-full max-w-md rounded-xl shadow-md"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section
                className="relative py-44 px-6 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: 'url("https://staging1.plaidlibs.com/static/images/section_bg.png")',
                }}
            >
                {/* Top Torn Edge */}
                <div className="absolute top-0 right-10 z-0">
                    <img
                        src="https://staging1.plaidlibs.com/static/images/scratches/report_scratch.png"
                        alt="Torn Edge"
                        className="w-32 md:w-48 lg:w-64"
                    />
                </div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <h2 className="text-center text-3xl md:text-5xl font-bold mb-10 font-[YoungSerif] text-[#1f1f1f] dark:text-white">
                        Featured Contributors Of Our <span className="text-[#A72939]">Community Excellence</span>
                    </h2>

                    {/* Card */}
                    <div className="max-w-4xl mx-auto bg-white dark:bg-[#1f1f1f] rounded-lg shadow-lg overflow-hidden relative flex flex-col md:flex-row items-stretch">
                        {/* Bottom Corner Decoration */}
                        <div
                            className="absolute bottom-0 right-0 w-24 h-24 bg-[#9b2c2c]"
                            style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                        />

                        {/* Image */}
                        <div className="md:w-[260px] h-[360px]">
                            <img
                                src="https://staging1.plaidlibs.com/static/images/john-contributor.png"
                                alt="John Doe"
                                className="w-full h-full rounded-l-lg"
                            />
                        </div>


                        {/* Text Content */}
                        <div className="md:w-2/3 p-6 relative flex flex-col justify-center">
                            <img
                                src="https://staging1.plaidlibs.com/static/images/excellence-badge.png"
                                alt="Excellence Badge"
                                className="absolute top-4 right-4 w-10"
                            />

                            <div className="mb-4 text-gray-800 dark:text-gray-300">
                                <strong className="block">Profile Name:</strong>
                                <span>John Doe</span>
                            </div>

                            <div className="mb-4 text-gray-800 dark:text-gray-300">
                                <strong className="block">Bio:</strong>
                                <span>Creative storyteller and community member!</span>
                            </div>

                            <div className="mb-4 text-gray-800 dark:text-gray-300">
                                <strong className="block">Total Contributions:</strong>
                                <span>78</span>
                            </div>

                            <div className="mb-4 text-gray-800 dark:text-gray-300">
                                <strong className="block">Badges Earned:</strong>
                                <span>5</span>
                            </div>

                            <div className="text-gray-800 dark:text-gray-300">
                                <strong className="block">User Level:</strong>
                                <span>Explorer</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative py-20 px-4 sm:px-6 lg:px-8">
                {/* Torn Decoration */}
                <div className="hidden md:block absolute top-0 left-20 z-0">
                    <img
                        src="https://staging1.plaidlibs.com/static/images/scratches/top_rated_stories.png"
                        alt="Torn Edge"
                        className="w-32 md:w-44 lg:w-56"
                    />
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    {/* Title */}
                    <div className="flex justify-center items-center gap-3 mb-6">
                        <FaTrophy className="text-[#A72939] text-3xl" />
                        <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif] text-center">
                            Our <span className="text-[#A72939]">Badges</span> Collection
                        </h2>
                    </div>

                    {/* Subtext */}
                    <p className="text-center text-gray-700 dark:text-gray-300 mb-10 text-base md:text-lg">
                        Discover how your efforts are recognized within the community.
                    </p>

                    {/* Badge Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full table-auto bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-white rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <thead className="bg-gray-100 dark:bg-[#2d2d2d] text-left text-sm uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                <tr>
                                    <th className="px-4 py-3">Badge Name</th>
                                    <th className="px-4 py-3">Criteria</th>
                                    <th className="px-4 py-3">Description</th>
                                    <th className="px-4 py-3 text-center">Earned?</th>
                                </tr>
                            </thead>
                            <tbody>
                                {badges.map((badge, index) => (
                                    <tr
                                        key={index}
                                        className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#262626] transition"
                                    >
                                        <td className="px-4 py-4">{badge.name}</td>
                                        <td className="px-4 py-4">{badge.criteria}</td>
                                        <td className="px-4 py-4">{badge.description}</td>
                                        <td className="px-4 py-4 text-center">
                                            {badge.earned ? (
                                                <FaCheckCircle className="text-green-500 text-lg mx-auto" />
                                            ) : (
                                                <FaTimesCircle className="text-red-500 text-lg mx-auto" />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section className="pt-8 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
                    {/* Left Content */}
                    <div className="md:w-2/3">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                            What Are You <span className="text-[#A72939]">Waiting For</span>
                            <br /> Start Now
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-6 text-md md:text-lg">
                            Lorem ipsum dolor sit amet consectetur. Condimentum potenti morbi amet gravida mauris nunc pellentesque. Diam tortor facilisi eget at lacus tristique. Tempor tortor vitae enim at elit id aliquam.
                        </p>
                        <a
                            href="/contribute"
                            className="inline-block bg-[#A72939] text-white px-6 py-3 rounded-full hover:opacity-90 transition"
                        >
                            Start Contributing Now
                        </a>
                    </div>

                    {/* Right Image */}
                    <div className="md:w-1/3 text-center">
                        <img
                            src="https://staging1.plaidlibs.com/static/images/plaid-pegasus.png"
                            alt="Plaid Pegasus"
                            className="w-full max-w-sm mx-auto"
                        />
                    </div>
                </div>
            </section>

        </Layout>
    );
};

export default AchievementsAndBadges;
