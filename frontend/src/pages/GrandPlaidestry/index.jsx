import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import { FaBolt, FaComment, FaPalette, FaPen, FaShare, FaStar, FaThumbsUp, FaTrophy, FaUsers } from "react-icons/fa"; // Add this at the top if not already
import PageBanner from "../../components/common/PageBanner";
import sectionBg from "@/assets/static/create_what_bg.png";
import heroImg from "@/assets/static/plaidverse_hero.png";
import heroMask from "@/assets/static/plaidverse_hero_mask.png";
import entriesMask from "@/assets/static/plaidverse_entries_mask.png";
import entriesMask2 from "@/assets/static/plaidverse_entries_mask2.png";

const hallOfFameEntries = [
    {
        rank: "01",
        title: "The Great Plaid Meme Heist",
        description: "A daring escape through the Plaidverse powered by pure nonsense.",
        votes: 500,
        badge: "Community Favorite",
        badgeIcon: <FaTrophy className="text-yellow-400" />,
    },
    {
        rank: "02",
        title: "The Great Plaid Meme Heist",
        description: "A daring escape through the Plaidverse powered by pure nonsense.",
        votes: 485,
        badge: "MacQuip's Spotlight",
        badgeIcon: <FaStar className="text-red-500" />,
    },
    {
        rank: "03",
        title: "The Great Plaid Meme Heist",
        description: "A daring escape through the Plaidverse powered by pure nonsense.",
        votes: 450,
        badge: "Community Favorite",
        badgeIcon: <FaTrophy className="text-yellow-400" />,
    },
];

const GrandPlaidestry = () => {
    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto py-12 md:py-0 md:pb-24">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        The <span className="text-[#A72939]">Hall Of Fame</span> Of The Plaidverse™
                    </h1>
                    <p className="mt-4 text-base md:text-lg text-gray-700 dark:text-gray-300">
                        Where legends go plaid and absurdity becomes immortal. A grand archive celebrating the finest PlaidLibs, memes, and legendary creators.
                    </p>
                </div>
            </PageBanner>


            <section className="w-full max-w-7xl mx-auto px-6 py-16 md:mt-24">
                <div className="relative z-10 flex flex-col md:flex-row items-start justify-between text-black dark:text-white gap-8">
                    {/* Text Content */}
                    <div className="w-full md:w-1/2">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 font-[LibreCaslonText]">
                            The <span className="text-[#A72939]">Grand Plaidestry</span>
                        </h2>
                        <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed">
                            Welcome to Grand Plaidestry, a storied archive where the finest PlaidLibs and images are honored. This is not just a gallery, it is a hall of legendary creativity, where the best of the best are enshrined for eternity. Whether it's a most touching PlaidLib, a meme-worthy masterpiece, or a stroke of unexpected genius, this is where they live forever.
                        </p>
                    </div>

                    {/* Paper Stack Image */}
                    <div className="w-full md:w-1/3 relative flex justify-center items-start px-4">
                        <div className="relative w-full max-w-xs">
                            <div className="absolute hidden md:block w-80 h-56 bg-[#A72939]/80 rotate-6 -z-10 rounded-xl" />
                            <div className="relative z-10 rounded-xl overflow-hidden shadow-md">
                                <img
                                    src={heroImg}
                                    alt="Plaid Collection"
                                    className="w-full rounded-xl"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            <section
                className="relative py-64 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url(${sectionBg})`,
                }}
            >
                {/* Top Torn Edge - Right Aligned */}
                <div className="absolute top-0 right-0 w-40 md:w-60 z-10">
                    <img
                        src={heroMask}
                        alt="Top Torn"
                        className="w-full h-auto"
                    />
                </div>

                <div className="max-w-6xl mx-auto px-4 relative z-20">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-[#1f1f1f] dark:text-white">
                            How <span className="text-[#A72939]">Entries</span> Are Chosen
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
                            Lorem ipsum dolor sit amet consectetur. Ultricies per sed phaselius aliquam urna.
                        </p>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#1f1f1f] dark:text-white">
                        {/* Card 1 */}
                        <div className="relative bg-white dark:bg-[#1f1f1f] rounded-lg p-6 shadow-md overflow-hidden">
                            <h4 className="text-xl font-bold mb-4">Most Iconic</h4>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <FaUsers className="text-red-600 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">Community Votes & Star Ratings</h6>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">The people decide!</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaTrophy className="text-blue-500 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">Rare Achievements</h6>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">Exceptional creativity is rewarded.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaStar className="text-yellow-500 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">MacQuip's Spotlight</h6>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                            Some creations are chosen for their sheer brilliance.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute bottom-0 right-0 w-14 h-14 bg-[#9b2c2c]" style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}></div>
                        </div>

                        {/* Card 2 */}
                        <div className="relative bg-white dark:bg-[#1f1f1f] rounded-lg p-6 shadow-md overflow-hidden">
                            <h4 className="text-xl font-bold mb-4">Legendary Contributors</h4>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <FaBolt className="text-red-600 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">Bobbe Of The Storm Plaid</h6>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaPen className="text-blue-500 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">Welder Of The Infinite Verb</h6>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaPalette className="text-yellow-600 mt-1" />
                                    <div>
                                        <h6 className="font-semibold">Master O' Plaidcraft</h6>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute bottom-0 right-0 w-14 h-14 bg-[#9b2c2c]" style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}></div>
                        </div>
                    </div>
                </div>

                {/* Bottom Torn Edge - Left Aligned */}
                <div className="absolute bottom-0 left-0 w-40 md:w-60 z-10">
                    <img
                        src={entriesMask}
                        alt="Bottom Torn"
                        className="w-full h-auto"
                    />
                </div>
            </section>

            <section className="relative py-16">
                {/* Top Torn Edge */}
                <div className="torn-edge why-create-torn-border">
                    <img src="/static/images/scratches/why_create.png" alt="" className="w-full" />
                </div>

                <div className="max-w-6xl mx-auto px-4">
                    <h2 className="text-center text-3xl md:text-5xl font-bold mb-12 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Hall Of Fame <span className="text-[#A72939]">Entries</span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {hallOfFameEntries.map((entry, index) => (
                            <div
                                key={index}
                                className="bg-white dark:bg-[#1f1f1f] shadow-lg rounded-lg p-6 flex flex-col justify-between h-full"
                            >
                                <div>
                                    <h3 className="text-[#A72939] text-3xl font-extrabold mb-3">{entry.rank}</h3>
                                    <h5 className="text-xl font-bold mb-2 text-[#1f1f1f] dark:text-white">
                                        {entry.title}
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">{entry.description}</p>
                                </div>
                                <div className="flex justify-between items-center text-sm mt-auto">
                                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                        <FaThumbsUp /> {entry.votes} votes
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                        {entry.badgeIcon} {entry.badge}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Torn Edge */}
                <div className="torn-edge pt-12">
                    <img src="/static/images/scratches/why_create.png" alt="" className="w-full" />
                </div>
            </section>


            <section className="relative py-16">
                {/* Top Right Torn Edge */}
                <div className="absolute top-0 right-0 z-0 w-40 md:w-64">
                    <img
                        src={entriesMask2}
                        alt="Torn Edge"
                        className="w-full h-auto"
                    />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-[#1f1f1f] dark:text-white">
                    <div className="border-l-4 border-[#A72939] bg-gray-100 dark:bg-[#2a2a2a] shadow-lg p-8 rounded">
                        <h4 className="text-2xl md:text-3xl font-bold mb-3">
                            Legends Aren't Born, They're Plaidified. Will Your Creation Be Next?
                        </h4>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">By Kyle Keenan</p>
                        <div className="flex justify-center items-center gap-3 mt-4">
                            <button className="border border-[#A72939] text-[#A72939] hover:bg-[#A72939] hover:text-white transition px-3 py-1 rounded text-sm">
                                <FaThumbsUp />
                            </button>
                            <button className="border border-gray-400 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#333] transition px-3 py-1 rounded text-sm">
                                <FaComment />
                            </button>
                            <button className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition px-3 py-1 rounded text-sm">
                                <FaShare />
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default GrandPlaidestry;
