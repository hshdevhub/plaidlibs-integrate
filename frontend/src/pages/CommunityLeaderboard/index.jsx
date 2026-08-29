import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import heroMask from "@/assets/static/cl_hero_mask.png";
import clRankMask from "@/assets/static/cl_rank_mask.png";
import clRankMask2 from "@/assets/static/cl_rank_mask2.png";
import clLeaderboard from "@/assets/static/cl_leaderboard.png";
import user1 from "@/assets/static/contribute_user1.png";
import user2 from "@/assets/static/contribute_user2.png";
import user3 from "@/assets/static/contribute_user3.png";
import rank1 from "@/assets/static/contribute_rank1.png";
import rank2 from "@/assets/static/contribute_rank2.png";
import rank3 from "@/assets/static/contribute_rank3.png";
import clBg from "@/assets/static/create_what_bg.png";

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

const leaderboardRanking = [
    {
        rank: "04",
        name: "John Doe",
        handle: "@johndoe",
        avatar: user1,
        badges: 8,
        contributions: 210,
        level: "Master",
    },
    {
        rank: "05",
        name: "Sarah Smith",
        handle: "@sarahsmith",
        avatar: user2,
        badges: 7,
        contributions: 187,
        level: "Expert",
    },
    {
        rank: "07",
        name: "Alex Yang",
        handle: "@alexyang",
        avatar: user3,
        badges: 6,
        contributions: 165,
        level: "Pro",
    },
    {
        rank: "08",
        name: "Jennifer Wright",
        handle: "@jenniferw",
        avatar: user1,
        badges: 4,
        contributions: 130,
        level: "Pro",
    },
    {
        rank: "09",
        name: "Daniel Clark",
        handle: "@danielc",
        avatar: user2,
        badges: 4,
        contributions: 120,
        level: "Pro",
    },
    {
        rank: "10",
        name: "Maria Wang",
        handle: "@mariaw",
        avatar: user3,
        badges: 3,
        contributions: 115,
        level: "Pro",
    },
]

const levelFor = (score) =>
    score >= 300 ? "Master" : score >= 150 ? "Expert" : score >= 50 ? "Pro" : "Rising";

const CommunityLeaderboard = () => {
    // Live contribution leaderboard; fall back to static placeholders.
    const [topRows, setTopRows] = useState(contributors);
    const [rankRows, setRankRows] = useState(leaderboardRanking);
    useEffect(() => {
        let active = true;
        api.leaderboard(20)
            .then((list) => {
                if (!active || !list?.length) return;
                const imgs = [rank1, rank2, rank3];
                const avatars = [user1, user2, user3];
                const base = list.map((u, i) => ({
                    name: u.display_name || "Anonymous",
                    handle: "@" + String(u.display_name || "anon").toLowerCase().replace(/\s+/g, ""),
                    avatar: avatars[i % 3],
                    badges: u.public_stories ?? 0,
                    contributions: u.contribution_score ?? 0,
                    level: levelFor(u.contribution_score ?? 0),
                }));
                setTopRows(base.slice(0, 3).map((r, i) => ({ ...r, rankImg: imgs[i] || rank3 })));
                setRankRows(base.map((r, i) => ({ ...r, rank: i + 1 })));
            })
            .catch(() => {});
        return () => { active = false; };
    }, []);

    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Community <span className="text-[#A72939]">Leaderboard</span>
                    </h1>
                    <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
                        <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
                            Home
                        </Link>{" "}
                        <span className="text-[#A72939] mx-2">➔</span> Community Leaderboard
                    </p>
                </div>
            </PageBanner>

            <section className="relative py-16 bg-cover bg-center bg-no-repeat md:mt-24">
                {/* Top Left Torn Image */}
                <div className="hidden md:block absolute top-0 right-20 w-28 md:w-40 lg:w-52 z-0">
                    <img
                        src={heroMask}
                        alt="Torn Decoration"
                        className="w-full h-auto"
                    />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Hall of Fame
                    </h2>
                    <p className="text-center text-gray-600 dark:text-gray-300 mb-10">
                        Meet the top users of our community who have significant impact!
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
                                {topRows.map((user, index) => (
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

            <section
                className="relative py-32 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url(${clBg})`,
                }}
            >
                {/* Top Left Torn Decoration */}
                <div className="hidden md:block absolute top-0 left-12 w-28 md:w-40 lg:w-52 z-0">
                    <img
                        src={clRankMask}
                        alt="Torn Decoration"
                        className="w-full h-auto"
                    />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Leaderboard <span className="text-[#A72939]">Rankings</span>
                    </h2>
                    <p className="text-center text-gray-600 dark:text-gray-300 mb-10">
                        Climb as high as you can on the leaderboard by being an active user.
                    </p>

                    <div className="overflow-x-auto bg-[#fefefe] dark:bg-[#1e1e1e] rounded-xl shadow-md border border-[#A72939]/20">
                        <table className="min-w-full table-auto">
                            <thead className="bg-[#f1f1f1] dark:bg-[#2a2a2a] text-[#1f1f1f] dark:text-white text-sm md:text-base font-semibold">
                                <tr className="text-left">
                                    <th className="p-4 ps-6">Rank</th>
                                    <th className="p-4">User Data</th>
                                    <th className="p-4">Badges Earned</th>
                                    <th className="p-4">Contributions</th>
                                    <th className="p-4">User Level</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-[#121212] text-[#1f1f1f] dark:text-white text-sm">
                                {rankRows.map((user, index) => (
                                    <tr
                                        key={index}
                                        className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#2a2a2a] transition"
                                    >
                                        <td className="p-4 ps-6 font-bold">{user.rank}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                                                <div>
                                                    <div className="font-semibold">{user.name}</div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">{user.handle}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">{user.badges}</td>
                                        <td className="p-4">{user.contributions}</td>
                                        <td className="p-4">{user.level}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="hidden md:block absolute bottom-0 right-12 w-28 md:w-40 lg:w-52 z-0">
                    <img
                        src={clRankMask2}
                        alt="Torn Decoration"
                        className="w-full h-auto"
                    />
                </div>

            </section>

            <section className="w-full max-w-7xl mx-auto px-6 pt-16">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between text-black dark:text-white px-4 py-12 md:py-20 gap-8">
                    <div className="w-full md:w-2/3 relative">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 font-[LibreCaslonText]">
                            How To Climb <span className="text-[#A72939]">The Leaderboard</span>
                        </h2>
                        <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed mb-6">
                            Grow your rank and enjoy additional recognition by becoming more active

                        </p>
                        <ul className="my-2 space-y-4 list-disc list-inside text-black dark:text-white text-base">
                            <li className="marker:text-[#A72939]"><strong>Submit an article (10 Points) - </strong>Create unique, high-quality content.</li>
                            <li className="marker:text-[#A72939]"><strong>Write a story thread (7 Points) - </strong>Create a multi-part narrative that engages readers.</li>
                            <li className="marker:text-[#A72939]"><strong>Comment on articles (3 Points) - </strong>Share thoughtful feedback on others' work.</li>
                            <li className="marker:text-[#A72939]"><strong>Refer a new user (20 Points) - </strong>Help grow our community!</li>
                        </ul>
                    </div>
                    <div className="relative w-full md:w-1/3 flex items-center justify-center">
                        <div className="absolute hidden md:block w-96 h-72 bg-[#A72939]/80 rotate-6 -z-10 rounded-xl" />
                        <img
                            src={clLeaderboard}
                            alt="Reflection Visual"
                            className="relative w-full max-w-md rounded-xl shadow-lg z-10"
                        />
                    </div>
                </div>
            </section>


        </Layout>
    );
};

export default CommunityLeaderboard;
