import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { api } from "../../lib/api";
import { shuffle } from "../../lib/shuffle";
import PublicStoryModal from "../../components/PublicStoryModal";
import { PicksSkeleton } from "../../components/Skeleton";
import { FaStar, FaHeart, FaComment } from "react-icons/fa";
import heroImg from "@/assets/static/discover_hero.png";
import featured1 from "@/assets/static/discover_featured1.png";
import featured2 from "@/assets/static/discover_featured2.png";
import featured3 from "@/assets/static/discover_featured3.png";
import featured4 from "@/assets/static/discover_featured4.png";
import trendingMask from "@/assets/static/disover_trending_mask.png";
import pressMask from "@/assets/static/discover_press_mask.png";
import trending1 from "@/assets/static/discover_trending1.png";
import trending2 from "@/assets/static/discover_trending2.png";
import trending3 from "@/assets/static/discover_trending3.png";
import trending4 from "@/assets/static/discover_trending4.png";
import favBadge from "@/assets/static/home_smart_pick_fav_badge.png";
import topRatedEvelyn from '@/assets/static/home_top_rated_evelyn.jpg';
import topRatedDaniel from '@/assets/static/home_top_rated_daniel.jpg';
import pressThumbnail from '@/assets/static/discover_press_thumbnail.png';
import discoverBg from "@/assets/static/create_what_bg.png";
import discoverCreateShare from "@/assets/static/discover_create_share.png";
import discoverCreateShareMask from "@/assets/static/discover_create_share_mask.png";

const staffPicks = [
    {
        image: featured1,
        badge: favBadge,
        title: "Echoes Of The Past",
        description:
            "An archaeologist uncovers an ancient artifact that echoes with whispers from a civilization lost to time.",
        author: "John Doe",
        date: "01/25/2025",
        avatar: topRatedEvelyn,
    },
    {
        image: featured2,
        badge: favBadge,
        title: "The Clockmaker's Secret",
        description:
            "A mysterious timepiece leads a young watchmaker into a secret that could change the path of history.",
        author: "John Doe",
        date: "01/25/2025",
        avatar: topRatedDaniel
    },
    {
        image: featured3,
        badge: favBadge,
        title: "Echoes Of The Past",
        description:
            "An archaeologist uncovers an ancient artifact that echoes with whispers from a civilization lost to time.",
        author: "John Doe",
        date: "01/25/2025",
        avatar: topRatedEvelyn,
    },
    {
        image: featured4,
        badge: favBadge,
        title: "The Clockmaker's Secret",
        description:
            "A mysterious timepiece leads a young watchmaker into a secret that could change the path of history.",
        author: "John Doe",
        date: "01/25/2025",
        avatar: topRatedDaniel
    },
];

const buzzingCommunity = [
    {
        image: trending1,
        title: "The Future Of AI",
        description: "Explore how AI is revolutionizing the world. Are you ready for what's next?",
        rating: "4.9/5.0",
        comments: "450 Comments",
        likes: "120k+"
    },
    {
        image: trending2,
        title: "Mastering Digital Art",
        description: "Important tips from top artists on creating stunning digital masterpieces!",
        rating: "4.9/5.0",
        comments: "240 Comments",
        likes: "90k+"
    },
    {
        image: trending3,
        title: "Top 10 Storytelling Secrets",
        description: "Craft compelling narratives that captivate readers.",
        rating: "4.8/5.0",
        comments: "310 Comments",
        likes: "102k+"
    },
    {
        image: trending4,
        title: "Future Of Robots",
        description: "What lies ahead as robotics becomes mainstream in daily life?",
        rating: "4.7/5.0",
        comments: "380 Comments",
        likes: "97k+"
    }
]

const posts = [
    {
        title: "The Whispering Village",
        description:
            "Lorem ipsum dolor sit amet conse. Dignim est fusce quam lignt in nascent. Edornret et qian amet congue ormar haste pellentque habitant.",
        image: pressThumbnail,
        author: "@JohnDoe",
        category: "Fantasy",
        date: "12/24/2025 (Today)",
    },
    {
        title: "The Whispering Village",
        description:
            "Lorem ipsum dolor sit amet conse. Dignim est fusce quam lignt in nascent. Edornret et qian amet congue ormar haste pellentque habitant.",
        image: pressThumbnail,
        author: "@JohnDoe",
        category: "Fantasy",
        date: "12/24/2025 (Today)",
    },
    {
        title: "The Whispering Village",
        description:
            "Lorem ipsum dolor sit amet conse. Dignim est fusce quam lignt in nascent. Edornret et qian amet congue ormar haste pellentque habitant.",
        image: pressThumbnail,
        author: "@JohnDoe",
        category: "Fantasy",
        date: "12/24/2025 (Today)",
    },
];

// `bare` renders the page content without the public LandingLayout chrome, so the
// dashboard can host it inside its own shell.
const Discover = ({ bare = false }) => {
    const Shell = bare ? React.Fragment : Layout;
    // Live top picks (stored 15), freshly shuffled each load; static fallback.
    const [livePicks, setLivePicks] = useState([]);
    const [picksLoading, setPicksLoading] = useState(true);
    const [openPick, setOpenPick] = useState(null);
    useEffect(() => {
        let active = true;
        api.topPicks()
            .then((res) => { if (active) setLivePicks(shuffle(res?.picks || [])); })
            .catch(() => {})
            .finally(() => { if (active) setPicksLoading(false); });
        return () => { active = false; };
    }, []);

    const featuredPicks = livePicks.length
        ? livePicks.slice(0, 4).map((p, i) => ({
            story_id: p.story_id,
            image: p.cover_url || [featured1, featured2, featured3, featured4][i % 4],
            badge: favBadge,
            title: p.title,
            description: p.excerpt,
            author: p.author_name,
            date: `♥ ${p.like_count ?? 0} · 👁 ${p.view_count ?? 0}`,
            avatar: i % 2 ? topRatedDaniel : topRatedEvelyn,
        }))
        : staffPicks;

    const onReadPick = (pick) => setOpenPick(pick);

    return (
        <Shell>
            <PageBanner>
                <div className="relative z-10 max-w-8xl mx-auto flex flex-col md:flex-row items-center justify-between h-full w-full pb-12 md:pb-28 pt-4 md:pt-0 px-6 md:px-16 gap-8">
                    <div className="text-[#000000] dark:text-white max-w-4xl bg-transparent p-6 md:p-0">
                        <h1 className="md:pt-14 text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                            Explore. <span className="text-[#A72939]">Engage. </span> Get Inspired!
                        </h1>
                        <p className="mt-4 mb-6 text-gray-700 dark:text-gray-300">
                            Lorem ipsum dolor sit amet consectetur. Ultricies per eu nec poititor consare quisen
                            viteh tertor pharetra. Neque et vitae augue vestibzulum facilisi amet nunc.
                        </p>
                        <button className="bg-[#A72939] text-white px-6 py-3 rounded-full font-semibold text-sm sm:text-base hover:opacity-90 transition">
                            Signup Now
                        </button>
                    </div>
                    <div className="p-4 md:p-6 lg:p-10 flex justify-center">
                        <img
                            src={heroImg}
                            alt="Hero Character"
                            className="w-64 sm:w-72 md:w-80 lg:w-96 xl:w-[580px] h-auto object-contain"
                        />
                    </div>
                </div>
            </PageBanner>

            <section className="w-full relative px-6 py-6 md:py-36 ">
                <div className="w-full max-w-6xl mx-auto relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-black dark:text-white font-[YoungSerif]">
                        Featured Picks - <span className="text-[#A72939]">Handpicked For You!</span>
                    </h2>
                    <p className="text-center text-gray-600 dark:text-gray-300 mb-10">
                        Check out standout creations from the community, carefully selected by our editors
                    </p>

                    <div className="px-1 md:px-0">
                        {picksLoading ? <PicksSkeleton items={4} /> : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {featuredPicks.map((pick, i) => (
                                <div
                                    key={i}
                                    className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md overflow-hidden relative flex h-64"
                                >
                                    <div className="w-1/3">
                                        <img
                                            src={pick.image}
                                            alt={pick.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="w-2/3 p-6 relative flex flex-col justify-between">
                                        <img
                                            src={pick.badge}
                                            alt="MacQuip Badge"
                                            className="absolute top-2 right-2 w-8 h-8"
                                        />
                                        <div>
                                            <h5 className="text-sm md:text-base font-bold mb-1 text-[#A72939]">
                                                {pick.title}
                                            </h5>
                                            <p className="text-xs text-gray-700 dark:text-gray-300 mb-3 line-clamp-3">
                                                {pick.description}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => onReadPick(pick)}
                                                className="text-sm font-semibold text-[#A72939] hover:underline"
                                            >
                                                Read More
                                            </button>
                                        </div>
                                        <div className="flex items-center mt-2">
                                            <img
                                                src={pick.avatar}
                                                alt={pick.author}
                                                className="w-7 h-7 rounded-full"
                                            />
                                            <div className="ml-2">
                                                <small className="block text-xs text-black dark:text-white">{pick.author}</small>
                                                <small className="text-[10px] text-gray-500 dark:text-gray-400">{pick.date}</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        )}
                    </div>
                </div>
                <div className="absolute bottom-0 right-0 z-0">
                    <img
                        src={trendingMask}
                        alt="Decoration"
                        className="w-28 md:w-40 lg:w-52"
                    />
                </div>
            </section>

            <section
                className="relative bg-cover bg-center bg-no-repeat py-28 md:py-32 px-6 md:px-12"
                style={{ backgroundImage: `url(${discoverBg})` }}
            >
                <div className="relative z-10 max-w-7xl mx-auto text-center">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6 text-black dark:text-white font-[YoungSerif]">
                        Trending <span className="text-[#A72939]">Buzzing</span> In Community?
                    </h2>
                    <p className="mb-12 text-base md:text-lg text-gray-700 dark:text-gray-300">
                        See what's capturing everyone's attention! Discover the most popular, talked-about, and highly rated content today.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                        {buzzingCommunity.map((item, i) => (
                            <div
                                key={i}
                                className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md overflow-hidden flex flex-col"
                            >
                                <img src={item.image} alt={item.title} className="w-full h-40 object-cover" />
                                <div className="p-4 flex flex-col justify-between h-full">
                                    <div>
                                        <h4 className="font-bold text-md md:text-lg text-[#1f1f1f] dark:text-white">
                                            {item.title}
                                        </h4>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="mt-auto pt-4">
                                        <div className="flex justify-between items-center text-sm text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-1">
                                                <FaStar className="text-yellow-500" />
                                                <span>{item.rating}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <FaComment />
                                                <span>{item.comments}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center mt-2 text-sm text-[#A72939]">
                                            <FaHeart className="mr-1" />
                                            <span>{item.likes}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="relative py-16 px-6">
                {/* Torn Edge Decoration */}
                <div className="hidden md:block absolute top-10 left-[16%] z-0">
                    <img
                        src={pressMask}
                        alt="Decoration"
                        className="w-28 md:w-40 lg:w-52"
                    />
                </div>

                <div className="max-w-7xl mx-auto relative z-10 pt-18">
                    <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Fresh Off The <span className="text-[#A72939]">Press!</span>
                    </h2>
                    <p className="text-center text-gray-600 dark:text-gray-300 mb-8 text-base md:text-lg">
                        Stay ahead with the latest contributions from our talented community
                    </p>

                    <div className="overflow-x-auto">
                        <table className="min-w-full table-auto text-sm md:text-base">
                            <thead className="bg-gray-100 dark:bg-[#1f1f1f] text-left">
                                <tr>
                                    <th className="p-4 font-semibold text-[#1f1f1f] dark:text-white w-[40%]">Title and Description</th>
                                    <th className="p-4 font-semibold text-[#1f1f1f] dark:text-white">Posted By</th>
                                    <th className="p-4 font-semibold text-[#1f1f1f] dark:text-white">Category</th>
                                    <th className="p-4 font-semibold text-[#1f1f1f] dark:text-white">Posted Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {posts.map((post, index) => (
                                    <tr
                                        key={index}
                                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#2a2a2a] transition"
                                    >
                                        <td className="p-4">
                                            <div className="flex flex-col md:flex-row gap-4">
                                                <img
                                                    src={post.image}
                                                    alt={post.title}
                                                    className="w-full md:w-[170px] h-auto object-cover rounded"
                                                />
                                                <div>
                                                    <h6 className="font-semibold text-[#1f1f1f] dark:text-white mb-1">{post.title}</h6>
                                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                                        {post.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-800 dark:text-gray-300">{post.author}</td>
                                        <td className="p-4 text-gray-800 dark:text-gray-300">{post.category}</td>
                                        <td className="p-4 text-gray-800 dark:text-gray-300">{post.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section
                className="relative bg-cover bg-center bg-no-repeat py-44 px-6"
                style={{
                    backgroundImage: `url(${discoverBg})`,
                }}
            >
                {/* Top Right Torn Edge */}
                <div className="hidden md:block absolute top-0 right-20 z-0 w-28 md:w-36 lg:w-52">
                    <img
                        src={discoverCreateShareMask}
                        alt="Why Contribute Scratch"
                        className="w-full h-auto"
                    />
                </div>

                <div className="relative max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 z-10">
                    {/* Left Content */}
                    <div className="md:w-2/3 text-left">
                        <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white mb-4 font-[YoungSerif]">
                            Don't Just Discover—<span className="text-[#A72939]">Create & Share!</span>
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-lg">
                            Join the community to submit your work, connect with creators, and get featured!
                        </p>
                        <a
                            href="/signup"
                            className="inline-block px-6 py-3 bg-[#A72939] text-white rounded-full font-medium hover:opacity-90 transition"
                        >
                            Sign Up Now
                        </a>
                    </div>

                    {/* Right Image with Border */}
                    <div className="md:w-1/3 relative flex justify-center">
                        <div className="relative w-[250px] h-[280px] rounded-full border-[5px] border-[#7c2222] overflow-hidden z-10">
                            <img
                                src={discoverCreateShare}
                                alt="Professor"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {openPick && <PublicStoryModal pick={openPick} onClose={() => setOpenPick(null)} />}
        </Shell>
    );
};

export default Discover;
