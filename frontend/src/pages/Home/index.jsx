import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../lib/api";
import { shuffle } from "../../lib/shuffle";
import PublicStoryModal from "../../components/PublicStoryModal";
import { PicksSkeleton, TopRatedSkeleton, GallerySkeleton } from "../../components/Skeleton";
import Layout from "../../components/Layout/LandingLayout";
import { useTheme } from "../../hooks/ThemeContext";
import useEmblaCarousel from "embla-carousel-react";
import { useNavigate } from "react-router-dom";
import Autoplay from "embla-carousel-autoplay";
import { FaThumbsUp } from "react-icons/fa";
import heroBg from '@/assets/static/home_hero_bg.png';
import heroCharacter from '@/assets/static/home_hero_character.png';
import heroScratch from '@/assets/static/home_hero_scratch.png';
import heroConnector from '@/assets/static/home_hero_layer.png';
import whatIsPlaidLibs from '@/assets/static/home_what_is_plaidlibs.png';
import whatIsPlaidLibsMask from '@/assets/static/home_what_is_plaidlib_mask.png';
import topRatedBg from '@/assets/static/home_top_rated_bg.png';
import topRatedOverlay from '@/assets/static/home_top_rated_overlay.png';
import topRatedEvelyn from '@/assets/static/home_top_rated_evelyn.jpg';
import topRatedDaniel from '@/assets/static/home_top_rated_daniel.jpg';
import topRatedEvelyn2 from '@/assets/static/home_top_rated_evelyn2.jpg';;
import staffPicksOverlay from '@/assets/static/home_staff_picks_overlay.png';
import staffPicksFavBadge from '@/assets/static/home_smart_pick_fav_badge.png';
import staffPicksImg1 from '@/assets/static/home_smart_pick_1.png';
import staffPicksImg2 from '@/assets/static/home_smart_pick_2.png';
import topRatedGalleryBg from '@/assets/static/home_top_rated_gallery_bg.png';
import topRatedGalleryMask from '@/assets/static/home_top_rated_gallery_mask.png';
import gallery1 from '@/assets/static/home_gallery_1.png';
import gallery2 from '@/assets/static/home_gallery_2.png';
import gallery3 from '@/assets/static/home_gallery_3.png';
// import gallery4 from '@/assets/static/home_gallery_4.png';
import gallery5 from '@/assets/static/home_gallery_5.png';
import gallery6 from '@/assets/static/home_gallery_6.png';
import member1 from '@/assets/static/home_community_member_1.png';
import member2 from '@/assets/static/home_community_member_2.png';
import member3 from '@/assets/static/home_community_member_3.png';
import member4 from '@/assets/static/home_community_member_4.png';

const topRatedStories = [
  {
    name: "Evelyn Hart",
    title: "The Clockmaker's Secret",
    date: "01/25/2025",
    avatar: topRatedEvelyn,
    summary:
      "In a quiet town where time seemed to stand still, an old clockmaker held a secret that could change the past—or rewrite the future.",
  },
  {
    name: "Daniel Cross",
    title: "Whispers in the Library",
    date: "01/25/2025",
    avatar: topRatedDaniel,
    summary:
      "In a quiet town where time seemed to stand still, an old clockmaker held a secret that could change the past—or rewrite the future.",
  },
  {
    name: "Evelyn Hart",
    title: "The Traveler's Journal",
    date: "01/25/2025",
    avatar: topRatedEvelyn2,
    summary:
      "In a quiet town where time seemed to stand still, an old clockmaker held a secret that could change the past—or rewrite the future.",
  },
];

const staffPicks = [
  {
    image: staffPicksImg2,
    badge: staffPicksFavBadge,
    title: "Echoes Of The Past",
    description:
      "An archaeologist uncovers an ancient artifact that echoes with whispers from a civilization lost to time.",
    author: "John Doe",
    date: "01/25/2025",
    avatar: topRatedEvelyn,
  },
  {
    image: staffPicksImg1,
    badge: staffPicksFavBadge,
    title: "The Clockmaker's Secret",
    description:
      "A mysterious timepiece leads a young watchmaker into a secret that could change the path of history.",
    author: "John Doe",
    date: "01/25/2025",
    avatar: topRatedDaniel
  },
  {
    image: staffPicksImg2,
    badge: staffPicksFavBadge,
    title: "Echoes Of The Past",
    description:
      "An archaeologist uncovers an ancient artifact that echoes with whispers from a civilization lost to time.",
    author: "John Doe",
    date: "01/25/2025",
    avatar: topRatedEvelyn,
  },
  {
    image: staffPicksImg1,
    badge: staffPicksFavBadge,
    title: "The Clockmaker's Secret",
    description:
      "A mysterious timepiece leads a young watchmaker into a secret that could change the path of history.",
    author: "John Doe",
    date: "01/25/2025",
    avatar: topRatedDaniel
  },
];

const featuredMembers = [
  {
    name: 'John Doe M.',
    username: '@CreativeStoryteller',
    image: member1,
    likes: '50+',
    quote: '"A passionate writer who blends mystery with humor, making every story an adventure."'
  },
  {
    name: 'Daniel Cross',
    username: '@CreativeStoryteller',
    image: member2,
    likes: '50+',
    quote: '"A passionate writer who blends mystery with humor, making every story an adventure."'
  },
  {
    name: 'Sara Doug.',
    username: '@CreativeStoryteller',
    image: member3,
    likes: '50+',
    quote: '"A passionate writer who blends mystery with humor, making every story an adventure."'
  },
  {
    name: 'Michael Des.',
    username: '@CreativeStoryteller',
    image: member4,
    likes: '50+',
    quote: '"A passionate writer who blends mystery with humor, making every story an adventure."'
  }
];

const DotButton = ({ selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-3 h-3 rounded-full transition ${selected ? "bg-[#A72939] scale-110" : "bg-gray-400 dark:bg-gray-600 opacity-60 hover:opacity-100"
      }`}
  />
);



const Home = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Live data from the weekly scoring job; a fresh shuffle of the stored 15 is
  // taken on every page load so the marketing surfaces stay lively.
  const [shuffledPicks, setShuffledPicks] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [picksLoading, setPicksLoading] = useState(true);
  const [imagesLoading, setImagesLoading] = useState(true);
  const [openPick, setOpenPick] = useState(null); // "Read More" modal
  useEffect(() => {
    let active = true;
    api.topPicks()
      .then((res) => { if (active) setShuffledPicks(shuffle(res?.picks || [])); })
      .catch(() => {})
      .finally(() => { if (active) setPicksLoading(false); });
    api.topImages(15)
      .then((imgs) => { if (active) setGalleryImages(shuffle((imgs || []).filter((x) => x.public_url))); })
      .catch(() => {})
      .finally(() => { if (active) setImagesLoading(false); });
    return () => { active = false; };
  }, []);

  const hasPicks = shuffledPicks.length > 0;
  // Distinct slices so a story doesn't appear in both sections.
  const smartPicks = hasPicks
    ? shuffledPicks.slice(0, 4).map((p, i) => ({
        story_id: p.story_id,
        image: p.cover_url || [staffPicksImg1, staffPicksImg2][i % 2],
        badge: staffPicksFavBadge,
        title: p.title,
        description: p.excerpt,
        author: p.author_name,
        date: `♥ ${p.like_count ?? 0} · 👁 ${p.view_count ?? 0}`,
        avatar: i % 2 ? topRatedDaniel : topRatedEvelyn,
      }))
    : staffPicks;

  // "Our Top-Rated Stories" — a different 3 from the shuffled set.
  const topRated = hasPicks
    ? shuffledPicks.slice(4, 7).map((p, i) => ({
        story_id: p.story_id,
        name: p.author_name,
        title: p.title,
        date: `♥ ${p.like_count ?? 0} · 👁 ${p.view_count ?? 0}`,
        avatar: [topRatedEvelyn, topRatedDaniel, topRatedEvelyn2][i % 3],
        summary: p.excerpt,
      }))
    : topRatedStories;

  // Gallery: 1 portrait + 2 landscape + 2 landscape (5 slots). Live public
  // images (shuffled) padded with static art so the layout always fills.
  const staticGallery = [gallery1, gallery2, gallery3, gallery5, gallery6];
  const gallerySlots = Array.from({ length: 5 }, (_, i) =>
    galleryImages[i] ? { src: galleryImages[i].public_url, alt: galleryImages[i].prompt || 'Gallery' }
                     : { src: staticGallery[i], alt: 'Gallery' }
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      slidesToScroll: 1,
      containScroll: "trimSnaps",
    },
    [Autoplay({ delay: 4000 })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);

  const scrollTo = useCallback(
    (index) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
      const autoplay = emblaApi.plugins()?.autoplay;
      autoplay?.reset();
    },
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", () => setSelectedIndex(emblaApi.selectedScrollSnap()));
  }, [emblaApi]);

  return (
    <Layout>
      {/* Hero Section */}
      <div
        className="relative w-full min-h-[800px] md:min-h-[700px] lg:min-h-[650px] bg-cover bg-center bg-no-repeat mb-18"
        style={{
          backgroundImage: `url(${heroBg})`,
        }}
      >
        {/* Background tint */}
        <div className="absolute inset-0 bg-[#F1EFED]/90 dark:bg-black/85 z-0" />

        {/* Scratch decoration */}
        <img
          src={heroScratch}
          alt="Scratch Overlay"
          className="absolute top-0 left-0 w-28 md:w-44 lg:w-64 z-0"
        />

        {/* Hero content (above connector) */}
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between h-full w-full pt-24 md:pt-32 px-6 md:px-16 gap-10">
          <div className="text-[#000000] dark:text-white max-w-2xl md:max-w-xl bg-transparent p-6 md:p-0">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-5xl font-bold mb-6 font-[YoungSerif]">
              Unleash Your Creativity With <span className="text-[#A72939]">PlaidLibs</span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg mb-6">
              Join a dynamic community where stories come to life, share your experiences, discover top-rated stories, and connect with like-minded individuals.
            </p>
            <button className="bg-[#A72939] text-white px-6 py-3 rounded-full font-semibold text-sm sm:text-base hover:opacity-90 transition">
              Start Your Story
            </button>
          </div>
          <div className="p-4 md:p-6 lg:p-10 flex justify-center">
            <img
              src={heroCharacter}
              alt="Hero Character"
              className="h-auto object-contain"
            />
          </div>
        </div>

        {/* Bottom connector behind hero content */}
        <img
          src={heroConnector}
          alt=""
          aria-hidden
          className="absolute w-full z-5 -mt-24 hidden md:block"
        />
      </div>


      {/* What is Plaidlibs Section */}
      <section className="w-full max-w-7xl mx-auto px-6 pt-0">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between text-black dark:text-white px-4 py-12 md:py-20 gap-8">
          <div className="relative w-full md:w-1/2 flex items-center justify-center">
            <div className="absolute hidden md:block w-96 h-96 bg-[#A72939]/80 rotate-6 -z-10 rounded-xl" />
            <img
              src={whatIsPlaidLibs}
              alt="Reflection Visual"
              className="relative w-full max-w-sm rounded-xl shadow-lg z-10"
            />
          </div>

          <div className="w-full md:w-1/2 relative">
            <h2 className="text-3xl md:text-5xl font-bold text-[#A72939] mb-6 font-[LibreCaslonText]">
              What Is PlaidLibs? Explore & Create!
            </h2>
            <p className="text-gray-800 dark:text-gray-300 text-md md:text-lg leading-relaxed mb-6">
              PlaidLibs is an interactive space where you can read, write, and share stories with an engaged audience. Whether you're a writer, reader, or someone with a story to tell, our platform is designed to amplify your voice.
            </p>
            <ul className="my-2 space-y-4 list-disc list-inside text-black dark:text-white text-base">
              <li className="marker:text-[#A72939]">Interactive Storytelling Interface</li>
              <li className="marker:text-[#A72939]">Engaging Community Feedback</li>
              <li className="marker:text-[#A72939]">AI-Powered Story Suggestions</li>
            </ul>
            <button
              onClick={() => navigate("/about-us")}
              className="mt-6 px-6 py-3 bg-[#A72939] text-white rounded-full font-medium text-base hover:opacity-90 transition"
            >
              More About Us
            </button>
            <img
              src={whatIsPlaidLibsMask}
              alt="Decoration"
              className="absolute bottom-0 right-0 w-24 md:w-32 lg:w-40 opacity-80"
            />
          </div>
        </div>
      </section>

      {/* Top-Rated Stories Section */}
      <section
        className="relative bg-cover bg-center bg-no-repeat py-44 px-6 md:px-12"
        style={{ backgroundImage: `url(${topRatedBg})` }}
      >
        <img
          src={topRatedOverlay}
          alt="Top Rated Overlay"
          className="absolute hidden md:block top-0 left-0 w-32 md:w-48 lg:w-64 z-0"
        />
        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-black dark:text-white font-[YoungSerif]">
            Our <span className="text-[#A72939]">Top-Rated</span> Stories
          </h2>
          <p className="mb-12 text-base md:text-lg text-gray-700 dark:text-gray-300">
            Explore the most captivating stories on our community. Whether you love thrillers, heartfelt romances or out-of-the-box indie adventures, there's more!
          </p>
          {picksLoading ? <TopRatedSkeleton /> : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {topRated.map((story, i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md p-6 flex flex-col h-full text-left"
              >
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={story.avatar}
                    alt={story.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />                  <div>
                    <h5 className="font-bold text-black dark:text-white mb-0">{story.name}</h5>
                    <small className="text-gray-500 dark:text-gray-400">{story.date}</small>
                  </div>
                </div>
                <h4 className="text-lg font-bold mb-2 text-[#A72939]">{story.title}</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{story.summary}</p>
                <button
                  type="button"
                  onClick={() => setOpenPick(story)}
                  className="text-sm font-semibold text-[#A72939] hover:underline text-left"
                >
                  Read More
                </button>
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-sm font-semibold text-black dark:text-white">⭐ 4.9/5.0</span>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* Staff Picks Section */}
      <section className="w-full relative px-6 pt-6 md:pt-32">
        <img
          src={staffPicksOverlay}
          alt="Staff Picks Overlay"
          className="absolute right-24 top-0 w-32 md:w-48 lg:w-64 -translate-y-10 translate-x-10 z-0 md:block hidden"
        />
        <div className="w-full max-w-7xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-black dark:text-white font-[YoungSerif]">
            Staff Picks - <span className="text-[#A72939]">MacQuip™ Favorites</span>
          </h2>
          <p className="text-center text-gray-600 dark:text-gray-300 mb-10">
            Handpicked stories by our team! These top selections offer unique storytelling and creative depth.
          </p>

          {picksLoading ? <PicksSkeleton items={2} /> : (
          <div className="overflow-hidden px-1 md:px-0" ref={emblaRef}>
            <div className="flex">
              {smartPicks.map((pick, i) => (
                <div
                  key={i}
                  className="mr-6 embla__slide min-w-[90%] sm:min-w-[45%] md:min-w-[45%] bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md overflow-hidden relative flex"
                >
                  <div className="w-1/2">
                    <img
                      src={pick.image}
                      alt={pick.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-1/2 p-6 relative flex flex-col justify-between">
                    <img
                      src={pick.badge}
                      alt="MacQuip Badge"
                      className="absolute top-0 right-2 w-10 h-10"
                    />
                    <div>
                      <h5 className="text-md md:text-xl font-bold mb-2 text-[#A72939] mt-6 md:mt-6">{pick.title}</h5>
                      <p className="text-xs md:text-sm text-gray-700 dark:text-gray-300 mb-4">
                        {pick.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => setOpenPick(pick)}
                        className="text-sm font-semibold text-[#A72939] hover:underline text-left"
                      >
                        Read More
                      </button>
                    </div>
                    <div className="flex items-center mt-4">
                      <img
                        src={pick.avatar}
                        alt={pick.author}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="ml-3">
                        <small className="block text-sm text-black dark:text-white">{pick.author}</small>
                        <small className="text-xs text-gray-500 dark:text-gray-400">{pick.date}</small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}

          {/* Carousel Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {scrollSnaps.map((_, i) => (
              <DotButton key={i} onClick={() => scrollTo(i)} selected={i === selectedIndex} />
            ))}
          </div>
        </div>
      </section>

      {/* Images Gallery Section */}
      <section
        className="relative bg-cover bg-center bg-no-repeat py-68 my-12 md:py-64 px-6 md:px-12"
        style={{ backgroundImage: `url(${topRatedGalleryBg})` }}
      >
        <img
          src={topRatedGalleryMask}
          alt="Gallery Overlay"
          className="absolute hidden md:block top-34 left-18 w-32 md:w-48 lg:w-64 z-0"
        />
        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-black dark:text-white font-[YoungSerif]">
            Our <span className="text-[#A72939]">Top-Rated</span> Images Gallery
          </h2>
          <p className="mb-12 text-base md:text-lg text-gray-700 dark:text-gray-300">
            Discover the most popular character images from our creative community.
          </p>
          {imagesLoading ? <GallerySkeleton /> : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 md:grid-rows-2 auto-rows-fr">
            {gallerySlots.map((g, i) => (
              // Slot 0 = portrait (spans both rows); slots 1–4 = landscape.
              <div key={i} className={i === 0 ? 'md:row-span-2 md:h-full' : ''}>
                <img
                  src={g.src}
                  alt={g.alt}
                  className={`w-full object-cover rounded-xl ${i === 0 ? 'h-72 md:h-full aspect-[3/4] md:aspect-auto' : 'h-44 md:h-full aspect-[16/9] md:aspect-auto'}`}
                />
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* Featured Community Member Section */}
      <section className="w-full px-6">
        <div className="w-full max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-black dark:text-white text-center font-[YoungSerif]">
            Featured <span className="text-[#A72939]">Community</span> Member
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-10 text-center">
            Stay updated by our community members posts.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featuredMembers.map((member, i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1f1f1f] shadow-md rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-4 text-left">
                  <div className="flex justify-between items-center">
                    <h5 className="font-bold text-lg text-black dark:text-white">
                      {member.name}
                    </h5>
                    <small className="text-[#A72939] font-semibold flex items-center">
                      <FaThumbsUp className="mr-1" /> {member.likes}
                    </small>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">{member.username}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                    {member.quote}
                  </p>
                  <a
                    href="/discover"
                    className="inline-block px-4 py-2 border border-gray-400 text-sm rounded-full text-[#A72939] hover:bg-[#f4f4f4] dark:hover:bg-[#2d2d2d]"
                  >
                    Read Their Stories
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {openPick && <PublicStoryModal pick={openPick} onClose={() => setOpenPick(null)} />}
    </Layout>
  );
};

export default Home;
