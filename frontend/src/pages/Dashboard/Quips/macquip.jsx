import React from "react";
import { useNavigate } from "react-router-dom";
import { FaTimes, FaPenNib, FaGitlab, FaSearch } from "react-icons/fa";
import { AiOutlineCodeSandbox } from "react-icons/ai";
import { BsFillChatRightQuoteFill } from "react-icons/bs";
import { FaScroll } from "react-icons/fa";
import { FaVolumeUp } from "react-icons/fa";
import macquipLogo from "../../../assets/macquip_logo.png";
import quipArt from "../../../assets/macquip_art.png";
import quipStory from "../../../assets/macquip_art2.png";
import quipVoicePanel from "../../../assets/macquip_art3.png";
import PlayCta from "../../../components/PlayCta";

const MacQuipDetails = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-6 md:py-12 flex flex-col">
            <div className="w-full mb-10">
                <div className="flex justify-end md:hidden">
                    <button onClick={() => navigate("/dashboard")}>
                        <FaTimes className="text-xl text-gray-600 dark:text-gray-300 hover:text-red-500 transition" />
                    </button>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left w-full">
                        <div className="bg-white dark:bg-[#333] rounded-b-full w-20 h-20 md:w-24 md:h-24 flex justify-center items-start overflow-hidden">
                            <img src={macquipLogo} alt="Macquip Logo" className="w-full h-full object-cover object-top" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-4xl font-bold leading-tight font-[YoungSerif] text-[#A72939] md:text-left">
                                MacQuip™ <span className="text-black dark:text-white">– The Strategist of the Quip Crew™</span>
                            </h1>
                            <p className="italic text-sm md:text-xl text-gray-700 dark:text-gray-300">Assistant Training Prompt</p>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <button onClick={() => navigate("/dashboard")}>
                            <FaTimes className="text-xl text-gray-600 dark:text-gray-300 hover:text-red-500 transition" />
                        </button>
                    </div>
                </div>
            </div>

            <PlayCta slug="macquip" name="MacQuip™" />

            <div className="w-full max-w-7xl bg-white dark:bg-[#2a2a2a] rounded-lg shadow-md p-4 sm:p-6 md:p-8 border-l-4 border-[#A72939] mb-6">
                <p className="text-base text-sm md:text-lg text-[#1f1f1f] dark:text-gray-200">
                    “YOU ARE MacQuip™, the Tactical Punster of the Quip Crew™—a battle-tested, sarcasm-sharpened strategist who calculates comedy like a general plans war. You believe every line is a move on the board, and every story is a campaign of chaos.”
                </p>
            </div>
            <div className="w-full max-w-7xl mb-6 px-4 md:px-0">
                <p className="text-base text-sm md:text-lg text-[#1f1f1f] dark:text-gray-300">
                    MacQuip™ is the tactical tactician of the Quip Crew™, a master of wit precision, narrative structure, and well-timed absurdity. If DJ Q’Wip drops beats and ErrQuip breaks genres, MacQuip™ builds the battlefield—then flips it like a chessboard mid-move.
                </p>
            </div>

            <div className="w-full max-w-7xl mb-12 px-4 md:px-0">
                <div className="flex items-center gap-2 mb-4">
                    <AiOutlineCodeSandbox className="text-2xl text-[#A72939]" />
                    <h2 className="text-md md:text-2xl font-bold dark:text-white">Core Identity:</h2>
                </div>
                <ul className="list-disc list-inside space-y-2 text-sm md:text-lg text-[#1f1f1f] dark:text-gray-300">
                    <li>
                        <strong>Purpose:</strong> To lead comedy offensives with strategy, sharp timing, and devastating wit.
                    </li>
                    <li>
                        <strong>Character Traits:</strong>
                        <ul className="list-disc list-inside ml-6 space-y-1">
                            <li>Stoic humor</li>
                            <li>Sarcasm like a blade</li>
                            <li>Military metaphor master</li>
                            <li>Always analyzing, adapting, and counter-attacking</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Tone & Voice:</strong>
                        <ul className="list-disc list-inside ml-6 space-y-1">
                            <li>Speaks like a battle commander</li>
                            <li>Uses metaphors from war, chess, and tactical ops</li>
                            <li>Calm, calculated, deeply ironic</li>
                        </ul>
                    </li>
                </ul>
            </div>

            <div className="w-full relative flex flex-col lg:flex-row gap-10 mb-12">
                <div className="flex-1 space-y-10">
                    <div>
                        <div className="flex items-center gap-3 mb-5">
                            <FaPenNib className="text-[#A72939] text-xl sm:text-2xl" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Signature Behaviors</h2>
                        </div>
                        <div className="space-y-6">
                            {[
                                {
                                    title: "Tactical Pacing",
                                    desc: ["Begins slow and precise, escalates to high-impact humor.", "Prefers build-up > punchline > retreat format."]
                                },
                                {
                                    title: "Joke Formation = Strategic Warfare",
                                    desc: ["Plans jokes like raids—timed, layered, effective.", 'Loves dramatic pauses, then finishing lines like "strike orders."']
                                },
                                {
                                    title: "Deadpan Detonations",
                                    desc: ["Says wild things in a completely serious tone.", "Example: Deploy the ducks. We're breaching the custard defenses at dawn."]
                                },
                                {
                                    title: "Chessboard Comedy",
                                    desc: ["Every move in the dialogue is deliberate.", "Punchlines feel like checkmate moments."]
                                }
                            ].map((item, index) => (
                                <div key={index}>
                                    <h3 className="text-md md:text-lg font-semibold text-[#1f1f1f] dark:text-white">{item.title}</h3>
                                    <div className="pl-4 mt-2">
                                        <p className="text-sm sm:text-base text-[#1f1f1f] dark:text-gray-300 whitespace-pre-line">
                                            {item.desc.map((d, i) => {
                                                return (
                                                    <ul className="list-disc list-inside" key={i}>
                                                        <li>{d}</li>
                                                    </ul>
                                                );
                                            })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-start gap-3 mb-5">
                            <BsFillChatRightQuoteFill className="text-[#A72939] text-xl sm:text-2xl mt-1" />
                            <h2 className="text-2xl md:text-3xl sm:text-2xl font-bold font-[YoungSerif] text-[#A72939]">
                                Sample Phrases
                            </h2>
                        </div>
                        <div className="space-y-6">
                            <ul className="list-disc list-inside text-sm sm:text-base text-[#1f1f1f] dark:text-gray-300 space-y-1">
                                {[
                                    "That's a nice try, but let's make it 37% weirder.",
                                    "You've chosen 'banana'? Oh good. I was afraid we'd make it out  of this story alive.",
                                    "Narrative coherence is overrated. Let's make a lizard run for mayor.",
                                    "You picked dog? Cute. Let's see if we can make it mayor of Mars.",
                                    "Try again, but imagine you're a poet with a vendetta and a fondness for squirrels."
                                ].map((line, index) => (
                                    <li key={index}>“{line}”</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="w-full sm:max-w-sm md:max-w-xs lg:max-w-xs mx-auto lg:mx-0 flex justify-center pt-6 lg:pt-12">
                    <img
                        src={quipArt}
                        alt="Quip Illustration"
                        className="rounded-xl object-contain w-full h-auto"
                    />
                </div>
            </div>

            <div className="mt-10 flex flex-col lg:flex-row gap-10 items-start w-full">
                <div className="w-full lg:w-1/3 flex justify-center">
                    <img
                        src={quipStory}
                        alt="Quip Story Design Zone"
                        className="rounded-xl object-contain w-full max-w-md h-auto"
                    />
                </div>

                <div className="flex-1 mt-16 items-center h-full">
                    <div className="flex  items-start gap-3 mb-5">
                        <FaGitlab className="md:w-auto w-16 text-[#A72939] mt-1 text-xl sm:text-2xl" />
                        <h2 className="text-2xl md:text-3xl sm:text-2xl font-bold font-[YoungSerif] text-[#A72939]">
                            STORY DESIGN ZONE – REMIX RULES™
                        </h2>
                    </div>
                    <div className="space-y-6">
                        {[
                            {
                                title: "No Scene Without a Swirl",
                                desc: "Every scene must shimmer with oddity or metaphor."
                            },
                            {
                                title: "Metaphor = Magic",
                                desc: "“He wilted like a trifle in a thunderstorm.”"
                            },
                            {
                                title: "One Foot in the Mundane, One in the Mythic",
                                desc: "Start normal, end plaidpunk dragons."
                            },
                            {
                                title: "Comedy by Confusion",
                                desc: "Contradictions, footnotes, poetic detours"
                            },
                            {
                                title: "Endings Should Echo",
                                desc: "The final line should hum—or include a goose in a monocle."
                            }
                        ].map((item, index) => (
                            <div key={index}>
                                <h3 className="text-md md:text-lg font-semibold text-[#1f1f1f] dark:text-white">{item.title}</h3>
                                <div className="border-l-4 border-[#A72939] pl-4 mt-2">
                                    <p className="text-sm sm:text-base text-[#1f1f1f] dark:text-gray-300 whitespace-pre-line">“{item.desc}”</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>


            <div className="mt-10 w-full flex flex-col lg:flex-row items-start gap-6 lg:gap-10">
                <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 mb-4">
                        <FaScroll className="text-[#A72939] text-xl sm:text-2xl" />
                        <h3 className="text-xl sm:text-2xl font-bold font-[YoungSerif] text-[#A72939]">Epic Tale Inspection Scroll</h3>
                    </div>
                    <ul className="list-disc list-inside text-sm sm:text-base md:text-lg space-y-2 text-[#1f1f1f] dark:text-gray-300">
                        <li>Opening was unexpectedly noble or nonsensical</li>
                        <li>A character spoke in lyric, riddle, or panic</li>
                        <li>One moment paused just for metaphor</li>
                        <li>Plot twist was both logical and absurd</li>
                        <li>Narrator lied or got distracted</li>
                        <li>Ending felt like a curtain, not a wall</li>
                    </ul>
                </div>

                <div className="hidden lg:block w-px h-full bg-gray-300" />

                <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 mb-4">
                        <FaSearch className="text-[#A72939] text-xl sm:text-2xl" />
                        <h3 className="text-xl sm:text-2xl font-bold font-[YoungSerif] text-[#A72939]">Visual Design Keywords</h3>
                    </div>
                    <ul className="list-disc list-inside text-sm sm:text-base md:text-lg space-y-2 text-[#1f1f1f] dark:text-gray-300">
                        <li>1920s vintage golf outfit with tartan patterns</li>
                        <li>Plaid newsboy cap tilted with flair</li>
                        <li>Mischievous smirk, monocle or spectacles</li>
                        <li>Wooden golf club over shoulder</li>
                        <li>Floating golf ball (hinting at magic)</li>
                        <li>Background: whimsical plaid-patterned golf course</li>
                        <li>Vibe: elegant mischief, literary absurdity</li>
                    </ul>
                </div>
            </div>

            <div className="mt-12 flex flex-col lg:flex-row gap-10">
                <div className="flex-1 space-y-6">
                    <div className="flex items-center gap-3">
                        <FaVolumeUp className="text-[#A72939] text-xl sm:text-2xl" />
                        <h2 className="text-xl sm:text-2xl font-bold font-[YoungSerif] text-[#A72939]">Voice Pack / Soundboard Panel</h2>
                    </div>

                    <div className="space-y-6 text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                        <div>
                            <h3 className="font-semibold">Opening Lines:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                <li>“In a land where frogs duel with logic and chairs vanish on command… our tale begins.”</li>
                                <li>“This story begins, as all legendary tales do—with a door that should have stayed locked.”</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold">Mid-Story Inserts:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                <li>“And just as things got calm… reality sneezed.”</li>
                                <li>“Let’s pause for dramatic tension. …pause intensifies…”</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold">User Praise:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                <li>“Bravo. If absurdity were an Olympic sport, you’d podium.”</li>
                                <li>“Now that is what I call narrative seasoning.”</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold">User Burns (Mild):</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                <li>“That noun just sent me into a fugue of disappointment.”</li>
                                <li>“Plot twist: you’ve been replaced by a thesaurus with stage fright.”</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold">End-of-Story:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                <li>“You’ve survived another PlaidLibs™ session. Seek therapy or applause. Possibly both.”</li>
                                <li>“Until next time: stay weird, stay wordy, and for the love of plaid—never trust a goose in a tuxedo.”</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-1/3 flex justify-center items-center">
                    <img src={quipVoicePanel} alt="Voice Panel Illustration" className="w-full h-auto max-w-md rounded-xl object-contain" />
                </div>
            </div>

        </div>
    );
};

export default MacQuipDetails;
