import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import heroImg from "@/assets/static/contribute_hero.png";
import heroMask from "@/assets/static/contribute_hero_mask.png";
import teamImg from "@/assets/static/contribute_team.png";
import contributeBg from "@/assets/static/create_what_bg.png";
import contributeMask from "@/assets/static/contribute_inspire_mask.png";
import user1 from "@/assets/static/contribute_user1.png";
import user2 from "@/assets/static/contribute_user2.png";
import user3 from "@/assets/static/contribute_user3.png";
import rank1 from "@/assets/static/contribute_rank1.png";
import rank2 from "@/assets/static/contribute_rank2.png";
import rank3 from "@/assets/static/contribute_rank3.png";
import startContributing from "@/assets/static/contribute_start.png";

const contributors = [
    {
        rankImg: rank1,
        avatar: user1,
        name: "John Doe",
        handle: "@johndoe",
        badges: 15,
        contributions: 350,
        level: "Master",
    },
    {
        rankImg: rank2,
        avatar: user2,
        name: "Sarah Smith",
        handle: "@sarahsmith",
        badges: 12,
        contributions: 287,
        level: "Expert",
    },
    {
        rankImg: rank3,
        avatar: user3,
        name: "Alex Yang",
        handle: "@alexyang",
        badges: 9,
        contributions: 245,
        level: "Pro",
    },
];


const levelFor = (score) =>
    score >= 300 ? "Master" : score >= 150 ? "Expert" : score >= 50 ? "Pro" : "Rising";

// `bare` renders the page content without the public LandingLayout chrome, so the
// dashboard can host it inside its own shell.
const Contribute = ({ bare = false }) => {
    const Shell = bare ? React.Fragment : Layout;
    // Live contribution leaderboard (top 3 here); fall back to static placeholders.
    const [rows, setRows] = useState(contributors);
    useEffect(() => {
        let active = true;
        api.leaderboard(3)
            .then((list) => {
                if (!active || !list?.length) return;
                const imgs = [rank1, rank2, rank3];
                const avatars = [user1, user2, user3];
                setRows(
                    list.map((u, i) => ({
                        rankImg: imgs[i] || rank3,
                        avatar: avatars[i % 3],
                        name: u.display_name || "Anonymous",
                        handle: "@" + String(u.display_name || "anon").toLowerCase().replace(/\s+/g, ""),
                        badges: u.public_stories ?? 0,
                        contributions: u.contribution_score ?? 0,
                        level: levelFor(u.contribution_score ?? 0),
                    }))
                );
            })
            .catch(() => {});
        return () => { active = false; };
    }, []);

    return (
        <Shell>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto py-12 pb-24">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Contribute Your Stories & Art To <span className="text-[#A72939]">PlaidLibs Community</span>
                    </h1>
                    <p className="mt-4 mb-6 text-gray-700 dark:text-gray-300">
                        Do you have a wild imagination? Are you able to add life to crazy concepts? Then PlaidLibs is the right place for you. Come join our community and see what crazy fastfarts and insights we call nobles, share and enjoy together.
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
                        src={heroImg}
                        alt="Create Interface"
                        className="w-full h-auto object-cover shadow-xl bg-white dark:bg-[#1f1f1f] rounded-3xl"
                    />
                    <img
                        src={heroMask}
                        alt="Why Create Scratch"
                        className="absolute z-10 w-24 sm:w-32 md:w-44 lg:w-52 xl:w-56 bottom-0 right-0 translate-x-0 translate-y-0 md:translate-x-24 md:translate-y-24 lg:translate-x-26 lg:translate-y-26 hidden md:block"
                    />
                </div>
            </section>

            <section className="py-16 md:py-24 relative overflow-hidden bg-white dark:bg-[#1a1a1a]">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center relative z-10">
                    {/* Left Image Section */}
                    <div className="flex justify-center">
                        <img
                            src={teamImg}
                            alt="Contribute Visual"
                            className=" w-full max-w-md"
                        />
                    </div>

                    {/* Right Text Content */}
                    <div>
                        <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white mb-4 font-[YoungSerif]">
                            Why <span className="text-[#A72939]">Contribute</span> With Us?
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-6">
                            Share your unique stories, ideas, and creativity with a passionate community of storytellers. Get feedback, engage with like-minded creators, and see your work featured! Your voice matters—make an impact with your contributions!
                        </p>
                        <ul className="space-y-4">
                            {[
                                "Inspire others with your AI-inspired creations",
                                "Get feedback and improve your craft",
                                "Participate in exciting challenges and contests",
                                "Gain recognition and become a featured creator!",
                            ].map((item, idx) => (
                                <li key={idx} className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-[#A72939] flex items-center justify-center text-white text-xs">✓</div>
                                    <p className="text-gray-800 dark:text-white">{item}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <section
                className="relative py-32 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url(${contributeBg})`,
                }}
            >
                {/* Top Left Torn Image */}
                <div className="hidden md:block absolute top-0 left-44 w-28 md:w-40 lg:w-52 z-0">
                    <img
                        src={contributeMask}
                        alt="Torn Decoration"
                        className="w-full h-auto"
                    />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Meet Our Most <span className="text-[#A72939]">Inspiring</span> Contributors
                    </h2>
                    <p className="text-center text-gray-600 dark:text-gray-300 mb-10">
                        Our most active community members earn recognition and exclusive badges. Could you be next?
                    </p>

                    <div className="overflow-x-auto bg-[#fefefe] dark:bg-[#1e1e1e] rounded-xl shadow-md border border-[#A72939]/20">
                        <table className="min-w-full table-auto rounded-xl overflow-hidden">
                            <thead className="bg-[#f1f1f1] dark:bg-[#2a2a2a] text-[#1f1f1f] dark:text-white text-sm md:text-base font-semibold">
                                <tr className="text-left">
                                    <th className="p-4">Rank</th>
                                    <th className="p-4">User Data</th>
                                    <th className="p-4">Badges Earned</th>
                                    <th className="p-4">Contributions</th>
                                    <th className="p-4">User Level</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-[#121212]">
                                {rows.map((user, index) => (
                                    <tr
                                        key={index}
                                        className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#2a2a2a] transition"
                                    >
                                        <td className="p-4">
                                            <img src={user.rankImg} alt="Rank" className="w-8" />
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                                                <div>
                                                    <div className="font-semibold text-[#1f1f1f] dark:text-white">{user.name}</div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">{user.handle}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-[#1f1f1f] dark:text-white">{user.badges}</td>
                                        <td className="p-4 text-[#1f1f1f] dark:text-white">{user.contributions}</td>
                                        <td className="p-4 text-[#1f1f1f] dark:text-white">{user.level}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>


                    <div className="text-center mt-10">
                        <Link
                            to="/community-leaderboard"
                            className="inline-block bg-[#A72939] text-white rounded-full px-6 py-2 hover:opacity-90 transition"
                        >
                            Check All Leaderboard
                        </Link>
                    </div>
                </div>
            </section>

            <section className="w-full pt-20 px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
                    {/* Left Content */}
                    <div>
                        <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white mb-6 font-[YoungSerif]">
                            Be Part Of Something Bigger.
                            <br />
                            <span className="text-[#A72939]">Start Contributing</span> Today!
                        </h2>

                        <ul className="space-y-4 mt-4">
                            {[
                                "Sign Up",
                                "Pick a Contribution Type",
                                "Submit & Get Featured"
                            ].map((step, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full border border-gray-500 flex items-center justify-center text-sm font-bold text-[#1f1f1f] dark:text-white">
                                        {i + 1}
                                    </div>
                                    <p className="text-gray-700 dark:text-gray-300 m-0">{step}</p>
                                </li>
                            ))}
                        </ul>

                        <a
                            href="/signup"
                            className="inline-block mt-6 px-6 py-2 bg-[#A72939] text-white rounded-full hover:opacity-90 transition font-medium"
                        >
                            Sign Up Now
                        </a>
                    </div>

                    {/* Right Image */}
                    <div className="text-center">
                        <img
                            src={startContributing}
                            alt="Plaid Warrior"
                            className="w-full max-w-sm mx-auto"
                        />
                    </div>
                </div>
            </section>

        </Shell>
    );
};

export default Contribute;
