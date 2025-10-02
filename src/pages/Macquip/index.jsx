import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import { FaHeart, FaStar, FaTrophy } from "react-icons/fa";
import PageBanner from "../../components/common/PageBanner";
import { Link } from "react-router-dom";
import sectionBg from "@/assets/static/create_what_bg.png";
import user1 from "@/assets/static/contribute_user1.png";
import pickImg from "@/assets/static/discover_featured1.png";
import favBadge from "@/assets/static/home_smart_pick_fav_badge.png";
import macquipLogo from "@/assets/static/macquip_logo.png";
import communityMask from "@/assets/static/macquip_community_mask.png";
import community1 from "@/assets/static/macquip_community1.png";
import community2 from "@/assets/static/macquip_community2.png";
import community3 from "@/assets/static/macquip_community3.png";
import community4 from "@/assets/static/macquip_community4.png";


const communityPicks = [
    {
        id: 1,
        image: community1,
        title: "The Mystery Of The Missing Punctuation",
        description: "A detective story where grammar holds the key to solving the case!",
        rating: "4.9/5.0",
        comments: 450,
        likes: "120k+",
        shares: 400,
    },
    {
        id: 2,
        image: community2,
        title: "The Curious Case Of The Silent Doll",
        description: "A suspenseful tale surrounding a mysterious silent doll.",
        rating: "4.8/5.0",
        comments: 389,
        likes: "100k+",
        shares: 320,
    },
    {
        id: 3,
        image: community3,
        title: "The Whispering Creature",
        description: "A mythological story featuring a creature only heard in whispers.",
        rating: "5.0/5.0",
        comments: 510,
        likes: "150k+",
        shares: 500,
    },
    {
        id: 4,
        image: community4,
        title: "The Disappearing Gentleman",
        description: "A stylish mystery about a gentleman who vanished into thin air.",
        rating: "4.7/5.0",
        comments: 410,
        likes: "95k+",
        shares: 290,
    },
];


const MacQuip = () => {
    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto py-12 md:py-0 md:pb-24">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        <span className="text-[#A72939]">MacQuip Picks</span> The Best Of The Best!
                    </h1>
                    <p className="mt-4 text-base md:text-lg text-gray-700 dark:text-gray-300">
                        Looking for the most exciting, hilarious, and creative content? MacQuip has handpicked these gems just for you! Check out the top recommendations and get inspired!
                    </p>
                </div>
            </PageBanner>

            <section className="py-16 px-4 bg-white dark:bg-[#1a1a1a] md:mt-24">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl md:text-5xl text-center font-bold mb-8 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Featured Pick Of The Week
                    </h2>

                    <div className={`rounded-2xl border border-red-600 border-opacity-25 shadow-md bg-[url(${sectionBg})] bg-center`}
                        style={{ backgroundImage: `url(${sectionBg})` }}
                    >
                        <div className="flex flex-col md:flex-row">
                            {/* Left Image */}
                            <div className="md:w-1/3 w-full md:h-auto">
                                <div className="h-full w-full relative">
                                    <img
                                        src={pickImg}
                                        alt="The Legend Of The Talking Scarf"
                                        className="w-full rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
                                    />
                                    <div className="absolute top-0 right-2">
                                        <img
                                            src={favBadge}
                                            alt="MacQuip Pick"
                                            className="w-16 md:w-16"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Right Content */}
                            <div className="md:w-2/3 w-full p-6 space-y-4 text-[#1f1f1f] dark:text-white flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={user1}
                                            alt="John Doe"
                                            className="w-10 h-10 rounded-full"
                                        />
                                        <div>
                                            <p className="font-semibold">John Doe</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">03/25/2025</p>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold mt-2">The Legend Of The Talking Scarf</h3>
                                    <p>
                                        An adventurous tale where a magical scarf leads its owner to a hidden world.
                                        MacQuip calls it "the most thrilling read of the season!"
                                        <Link to="/app-discover" className="text-[#A72939] underline ml-1">
                                            Read More
                                        </Link>
                                    </p>

                                    <div className="flex flex-wrap gap-6 text-sm mt-4">
                                        <div className="flex items-center gap-2">
                                            <FaTrophy className="text-yellow-500" />
                                            <span>4.9/5.0</span>
                                            <span className="ml-3 text-gray-500 border-l pl-3">450 Comments</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaHeart className="text-red-500" />
                                            <span>120k+</span>
                                            <span className="ml-3 text-gray-500 border-l pl-3">Shares: 400</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 bg-gray-100 dark:bg-[#2a2a2a] p-4 rounded mt-6">
                                    <img
                                        src={macquipLogo}
                                        alt="MacQuip"
                                        className="w-9 h-9 rounded-full"
                                    />
                                    <p className="text-sm">
                                        <strong>MacQuip's Comment:</strong> "This story is an absolute masterpiece! A must-read for adventure lovers"
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section
                className="relative py-44 px-6 bg-cover bg-center bg-no-repeat bg-white dark:bg-[#1a1a1a]"
                style={{
                    backgroundImage: `url(${sectionBg})`,
                }}
            >
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-center text-3xl md:text-5xl font-bold mb-12 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        The <span className="text-[#A72939]">Community's</span> Top Picks!
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        {communityPicks.map((pick) => (
                            <div key={pick.id} className="bg-white dark:bg-[#1f1f1f] rounded-lg shadow overflow-hidden flex">
                                <div className="w-1/3 h-48 md:h-auto">
                                    <img
                                        src={pick.image}
                                        alt={pick.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="w-2/3 p-4 flex flex-col justify-between">
                                    <div>
                                        <h5 className="font-bold text-lg text-[#1f1f1f] dark:text-white mb-1">{pick.title}</h5>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">{pick.description}</p>
                                    </div>
                                    <div className="mt-4 space-y-2 text-sm">
                                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-400">
                                            <FaStar className="text-yellow-500" />
                                            <span>{pick.rating}</span>
                                            <span className="ml-3 border-l pl-3">{pick.comments} Comments</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-400">
                                            <FaHeart className="text-red-500" />
                                            <span>{pick.likes}</span>
                                            <span className="ml-3 border-l pl-3">Shares: {pick.shares}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Torn Edge Decoration */}
                <div className="absolute bottom-0 left-100 w-32 md:w-48 z-0">
                    <img
                        src={communityMask}
                        alt="Scratch"
                        className="w-full h-auto"
                    />
                </div>
            </section>

            <section className="relative pt-20 px-4">
                <div className="max-w-3xl mx-auto relative z-10 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif] mb-4">
                        Submit Your <span className="text-[#A72939]">Best Work</span> Today
                    </h2>
                    <p className="text-base md:text-lg text-gray-700 dark:text-gray-300 mb-6">
                        Lorem Ipsum Dolor Sit Amet Consectetur. Tincidunt Porttitor Vivamus Sit Pellentesque Amet. Eget Sed Elementum Habitant Aliquam Velit.
                    </p>
                    <Link
                        to="/signup"
                        className="inline-block bg-[#A72939] text-white px-6 py-2 rounded-full font-semibold hover:opacity-90 transition"
                    >
                        Signup Now
                    </Link>
                </div>
            </section>
        </Layout>
    );
};

export default MacQuip;
