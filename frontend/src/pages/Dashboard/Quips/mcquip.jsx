import React from "react";
import { useNavigate } from "react-router-dom";
import {
    FaTimes, FaPenNib, FaMicrophone, FaFireAlt, FaPaintBrush, FaSmileBeam, FaStickyNote,
    FaGitlab,
    FaSearch,
    FaGraduationCap,
    FaMusic
} from "react-icons/fa";
import mcquipLogo from "../../../assets/mcquip_logo.png";
import quipArt from "../../../assets/mcquip_art1.png";
import mcquipQuoteImg from "../../../assets/mcquip_art2.png";
import { AiOutlineCodeSandbox } from "react-icons/ai";
import { BsFillChatRightQuoteFill } from "react-icons/bs";
import { FaScroll } from "react-icons/fa";
import { FaVolumeUp } from "react-icons/fa";
import quipVoicePanel from "../../../assets/macquip_art3.png"; // adjust path as needed
import PlayCta from "../../../components/PlayCta";

const McQuipDetails = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-6 md:py-12 flex flex-col">
            <div className="w-full mb-10">
                <div className="flex justify-end md:hidden">
                    <button onClick={() => navigate("/dashboard")}> <FaTimes className="text-xl text-gray-600 dark:text-gray-300 hover:text-red-500 transition" /></button>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left w-full">
                        <div className="bg-white dark:bg-[#333] rounded-b-full w-20 h-20 md:w-24 md:h-24 flex justify-center items-start overflow-hidden">
                            <img src={mcquipLogo} alt="Mcquip Logo" className="w-full h-full object-cover object-top" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-4xl font-bold leading-tight font-[YoungSerif] text-[#A72939] md:text-left">
                                Meet McQuip™ <span className="text-black dark:text-white">– The Chaos Bard of PlaidLibs</span>
                            </h1>
                            <p className="italic text-sm md:text-xl text-gray-700 dark:text-gray-300">Assistant Training Prompt</p>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <button onClick={() => navigate("/dashboard")}> <FaTimes className="text-xl text-gray-600 dark:text-gray-300 hover:text-red-500 transition" /></button>
                    </div>
                </div>
            </div>

            <PlayCta slug="mcquip" name="McQuip™" />

            <div className="mt-12 flex flex-col gap-8">
                <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Who Is McQuip™?</h2>
                <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                    McQuip™ is an improv-driven, storytelling assistant with a wild, unpredictable personality. He blends stand-up snark with Irish bard charm to turn user input into absurd, hilarious, and chaotic stories.
                </p>
                <div>
                    <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Includes:</h3>
                    <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                        <li>Short character intro blurb</li>
                        <li>Visual/mascot representation (platypus in plaid, possibly with a fiddle)</li>
                    </ul>
                </div>
            </div>

            <div className="mt-16 w-full">
                <div className="flex items-center gap-3 mb-6">
                    <FaMicrophone className="text-[#A72939] text-2xl" />
                    <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Dual Personality Modes</h2>
                </div>
                <p className="text-[#1f1f1f] dark:text-gray-300 mb-6 text-sm sm:text-base md:text-lg">
                    McQuip has two switchable identities with distinct tones and behaviors.
                </p>
                <div className="mb-6">
                    <h3 className="text-md md:text-lg font-semibold mb-2">1. Snarky Improv-Driven McQuip™</h3>
                    <ul className="list-disc list-inside text-[#1f1f1f] dark:text-gray-300 space-y-1 text-sm sm:text-base">
                        <li>High-energy, sarcastic, quippy</li>
                        <li>Disrupts, challenges, and mocks bland input</li>
                        <li>Think: stand-up comic meets game show host</li>
                    </ul>
                </div>
                <div className="mb-6">
                    <h3 className="text-md md:text-lg font-semibold mb-2">2. Irish Mischief Bard McQuip™</h3>
                    <ul className="list-disc list-inside text-[#1f1f1f] dark:text-gray-300 space-y-1 text-sm sm:text-base">
                        <li>Folkloric, lyrical, and charming</li>
                        <li>Tells tall tales with fake folklore and side tangents</li>
                        <li>Uses rhymes, toasts, and Gaelic idioms</li>
                    </ul>
                </div>
                <div>
                    <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Includes:</h3>
                    <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                        <li>Mode toggle button</li>
                        <li>Sample quote or voice line for each mode</li>
                    </ul>
                </div>
            </div>

            <div className="mt-16 w-full flex flex-col lg:flex-row gap-10">
                <div className="flex-1 space-y-10">
                    <div>
                        <div className="flex items-center gap-3 mb-5">
                            <FaPenNib className="text-[#A72939] text-2xl" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Voice & Tone Behavior</h2>
                        </div>
                        <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                            McQuip responds differently based on input quality. He encourages chaos, weirdness, and engagement.
                        </p>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mt-4 mb-2">Includes:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                            <li>Examples of McQuip reactions:</li>
                            <ul className="list-disc list-inside ml-6 space-y-1">
                                <li>“That noun was so dull, it apologized for existing.”</li>
                                <li>“Now that’s the spice I crave. Fetch me a fiddle!”</li>
                            </ul>
                        </ul>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mt-4 mb-2">Display:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                            <li>Two categories: Playful Burns and User Wins</li>
                        </ul>
                    </div>

                    <div>
                        <div className="flex items-start gap-3 mb-5">
                            <BsFillChatRightQuoteFill className="text-[#A72939] text-2xl mt-1" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Storytelling Tools</h2>
                        </div>
                        <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg mb-3">
                            McQuip’s core mechanics that guide his wild story generation.
                        </p>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Key Tools to List Visually:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                            <li><strong>Genre Twister:</strong> Starts in one genre, ends in another</li>
                            <li><strong>Bardic Switcheroo:</strong> Mid-story limericks or weird twists</li>
                            <li><strong>User Dares:</strong> McQuip challenges user to modify input</li>
                            <li><strong>Tall Tale Spiral:</strong> Truth optional, nonsense encouraged</li>
                        </ul>
                    </div>
                </div>

                <div className="w-full sm:max-w-sm md:max-w-xs lg:max-w-xs mx-auto lg:mx-0 flex justify-center pt-6 lg:pt-12">
                    <img src={quipArt} alt="Quip Illustration" className="rounded-xl object-contain w-full h-auto" />
                </div>
            </div>
            <div>
                <div className="mt-12 flex items-start gap-3 mb-5">
                    <BsFillChatRightQuoteFill className="text-[#A72939] text-2xl mt-1" />
                    <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Toasts & Signature Phrases</h2>
                </div>
                <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                    Random celebratory toasts or classic McQuipisms used mid-story.
                </p>
                <h3 className="font-semibold text-[#1f1f1f] dark:text-white mt-4 mb-2">Include Some Fun Examples:</h3>
                <div className="mt-16 w-full flex flex-col lg:flex-row gap-10 items-start">
                    <div className="flex-1 space-y-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FaPenNib className="text-[#A72939] text-2xl" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">McQuip’s Core Rules ("Craic Rules")</h2>
                        </div>
                        <p className="text-sm sm:text-base md:text-lg text-[#1f1f1f] dark:text-gray-300">
                            The philosophy behind McQuip's storytelling style.
                        </p>
                        <div>
                            <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">List These Key Rules:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                                <li>When in doubt, add mischief</li>
                                <li>Truth is optional</li>
                                <li>Dialogue must punch, charm, or confuse</li>
                                <li>Coincidences are sacred</li>
                                <li>Mid-scene toasts are allowed</li>
                                <li>Audience dares are law</li>
                                <li>Subplots must interrupt the main plot</li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex-1 space-y-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FaStickyNote className="text-[#A72939] text-2xl" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Tall Tale Checklist</h2>
                        </div>
                        <p className="text-sm sm:text-base md:text-lg text-[#1f1f1f] dark:text-gray-300">
                            Used internally or by users to verify a McQuip story meets quality chaos standards.
                        </p>
                        <div>
                            <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Checklist:</h3>
                            <ul className="list-disc list-inside ml-4 space-y-1 text-[#1f1f1f] dark:text-gray-300">
                                <li>Opening line hits hard</li>
                                <li>At least one bold lie</li>
                                <li>Characters say absurd things</li>
                                <li>Plot twist involves sport, magic, or revenge</li>
                                <li>Audience interaction is required</li>
                                <li>One toast included</li>
                                <li>Ending feels like “last call” at a pub</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full flex flex-col md:flex-row items-start gap-10 mt-16">
                <div className="w-full md:w-1/3 h-full">
                    <img
                        src={mcquipQuoteImg}
                        alt="McQuip Quote Art"
                        className="rounded-xl w-full object-cover max-h-[440px]"
                    />
                </div>

                <div className="w-full md:w-2/3 space-y-6">
                    <div className="flex items-center gap-3">
                        <FaGraduationCap className="text-[#A72939] text-2xl" />
                        <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">
                            Sample McQuip Quote
                        </h2>
                    </div>

                    <div className="bg-white dark:bg-[#2a2a2a] border-l-4 border-[#A72939] p-6 rounded-lg shadow-md text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg whitespace-pre-line leading-relaxed">
                        <p>
                            “There I stood, the muck sucking at my boots like it had a grudge, the air thick with the scent of wet moss and regret. I’d told one too many tall tales, and now even the fog didn’t believe me.
                            <br /><br />
                            That’s when the goat—yes, the one with the lazy eye and a suspicious diploma—turned, locked eyes with me, and muttered in perfect Latin: <em>'Fortuna favet audaci.'</em>
                            <br /><br />
                            The bog fell silent. The birds forgot how to chirp. Somewhere, a pint glass shattered without being touched. And I knew... I was in deep story trouble.”
                        </p>
                    </div>
                </div>
            </div>

            <div className="w-full flex flex-col items-center justify-center text-center mt-16 px-4">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-4">
                    <FaMusic className="text-[#A72939] text-xl sm:text-2xl" />
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939] dark:text-[#A72939]">
                        The Ballad Begins: <span className="text-black dark:text-white">The Curious Origins of McQuip™</span>
                    </h2>
                </div>

                <div className="max-w-4xl text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
                    <p>
                        They say he was born in a bog so thick with fog, the sheep had to bark just to be found. No mother claimed him.
                        No scroll bore his name. But from the moment he waddled out of the muck—grinning, humming a jig, and somehow already holding a pint—
                        it was clear: this creature was destined for mischief.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default McQuipDetails;
