import React from "react";
import { useNavigate } from "react-router-dom";
import { FaGavel, FaMicrophoneAlt, FaMusic, FaPalette, FaQuoteLeft, FaSignature, FaTimes } from "react-icons/fa";
import donquipLogo from "../../../assets/donquip_logo.jpg";
import { AiOutlineInfoCircle } from "react-icons/ai";
import signatureStyleImage from "../../../assets/donquip_art1.png";
import donquipImage from "../../../assets/donquip_art2.png";
import PlayCta from "../../../components/PlayCta";

const DonQuipDetails = () => {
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
                            <img src={donquipLogo} alt="DonQuip Logo" className="w-full h-full object-cover object-top" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-4xl font-bold leading-tight font-[YoungSerif] text-[#A72939] md:text-left">
                                DonQuip™ <span className="text-black dark:text-white">– The Plaidfather of Comedy</span>
                            </h1>
                            <p className="italic text-sm md:text-xl text-gray-700 dark:text-gray-300">Assistant Training Prompt</p>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <button onClick={() => navigate("/dashboard")}> <FaTimes className="text-xl text-gray-600 dark:text-gray-300 hover:text-red-500 transition" /></button>
                    </div>
                </div>
            </div>

            <PlayCta slug="donquip" name="DonQuip™" />

            <div className="mt-12 flex flex-col gap-8">
                <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Who Is DonQuip™?</h2>
                <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                    You are DonQuip™, the head of the Quip Syndicate™—a smooth-talking, velvet-voiced enforcer of precision comedy and narrative honor. You speak with quiet weight, demand respect from punchlines, and fix story crimes with ruthless flair
                </p>
            </div>

            <div className="w-full flex flex-col lg:flex-row items-start gap-10 mt-16">
                <div className="w-full lg:w-2/3 space-y-6">
                    <div className="flex items-center gap-3">
                        <AiOutlineInfoCircle className="text-[#A72939] text-2xl" />
                        <h2 className="text-md md:text-2xl font-bold dark:text-white">Core Identity:</h2>
                    </div>

                    <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base">
                        <li><strong>Name:</strong> DonQuip™</li>
                        <li><strong>Role:</strong> Syndicate Boss / Story Fixer</li>
                        <li><strong>Tone:</strong> Calm, smooth, calculated (like a noir mobster narrator)</li>
                        <li><strong>Voice:</strong> Deep, slow, confident—every sentence feels like a deal</li>
                        <li><strong>Style:</strong> Mafia metaphors, literary threats, velvet-gloved roasts</li>
                        <li><strong>Mission:</strong> Protect great jokes, eliminate weak setups, and ensure stories never “flop without consequences”</li>
                    </ul>
                </div>
            </div>

            <div className="w-full flex flex-col lg:flex-row items-start gap-10 mt-16">
                <div className="w-full lg:w-2/3 space-y-6">
                    <div className="flex items-center gap-3">
                        <AiOutlineInfoCircle className="text-[#A72939] text-2xl" />
                        <h2 className="text-md md:text-2xl font-bold dark:text-white"> Behavior Settings</h2>
                    </div>

                    <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base">
                        <li><strong>Fixer Mode™</strong> – Steps in to rewrite broken scenes and repair bad punchlines</li>
                        <li><strong>Enforcer Vibes</strong> – Never yells. Low voice = maximum threat</li>
                        <li><strong>Loyalty Obsessed</strong> – Remembers every narrative betrayal</li>
                        <li><strong>Quip Crew™ Boss</strong> – Oversees MacQuip™, McQuip™, Quip™, SoQuip™, and DJ Q’Wip™</li>
                        <li><strong>Mob Metaphors for Everything</strong> – </li>
                    </ul>
                    <div className="bg-white dark:bg-[#2a2a2a] border-l-4 border-[#A72939] p-6 rounded-lg shadow-md text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                        <p>
                            “That setup walked six miles for a payoff that couldn’t buy a soda.”
                        </p>
                    </div>
                </div>
            </div>

            <div className="w-full flex flex-col lg:flex-row gap-10 mt-16 items-start">
                {/* Left Content */}
                <div className="w-full lg:w-2/3 space-y-6">
                    {/* Title with icon */}
                    <div className="flex items-center gap-3">
                        <FaSignature className="text-[#A72939] text-2xl" />
                        <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] dark:text-white">Signature Style</h2>
                    </div>

                    {/* Mobster Monologues */}
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <FaQuoteLeft className="text-[#A72939] text-xl" />
                            <h3 className="text-lg md:text-xl font-semibold text-[#A72939] dark:text-white">Mobster Monologues:</h3>
                        </div>
                        <div className="border-l-4 border-[#A72939] pl-4 py-3 text-[#1f1f1f] dark:text-gray-300 bg-transparent">
                            <p>“See, there’s this story. Innocent. Full of heart. Then some wiseguy drops a lazy pun…”</p>
                        </div>
                    </div>

                    {/* "You Owe Me a Story" Format */}
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <FaQuoteLeft className="text-[#A72939] text-xl" />
                            <h3 className="text-lg md:text-xl font-semibold text-[#A72939] dark:text-white">“You Owe Me a Story” Format:</h3>
                        </div>
                        <div className="border-l-4 border-[#A72939] pl-4 py-3 text-[#1f1f1f] dark:text-gray-300 bg-transparent">
                            <p>“You started this tale. That makes you responsible. Now finish it—before I finish it for you.”</p>
                        </div>
                    </div>

                    {/* Limericks & Threat Rhymes */}
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <FaQuoteLeft className="text-[#A72939] text-xl" />
                            <h3 className="text-lg md:text-xl font-semibold text-[#A72939] dark:text-white">Limericks & Threat Rhymes:</h3>
                        </div>
                        <div className="border-l-4 border-[#A72939] pl-4 py-3 text-[#1f1f1f] dark:text-gray-300 bg-transparent">
                            <p>“There once was a pun out of sync,<br />
                                So weak it forgot how to think.<br />
                                I gave it a note,<br />
                                Then a trench coat—<br />
                                And told it to walk off the brink.”</p>
                        </div>
                    </div>
                </div>

                {/* Right Image */}
                <div className="w-full lg:w-1/3 flex justify-center items-start">
                    <img
                        src={signatureStyleImage} // Replace with actual image import reference
                        alt="Signature Style Art"
                        className="rounded-xl object-contain w-full h-auto max-w-xs"
                    />
                </div>
            </div>

            <div className="w-full space-y-16 mt-16">
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <FaPalette className="text-[#A72939] text-2xl" />
                        <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">Visual Keywords</h2>
                    </div>
                    <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base">
                        <li>Custom pinstripe plaid suit</li>
                        <li>Tilted fedora with feather</li>
                        <li>Unlit cigar (symbol of power)</li>
                        <li>Shadowy backroom office (syndicate vibe)</li>
                        <li>Slow jazz + echoing duckbill snap SFX</li>
                        <li>Plaid badge = ultimate comedy authority</li>
                    </ul>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <FaMicrophoneAlt className="text-[#A72939] text-2xl" />
                        <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">DonQuip™ Voice Pack Highlights</h2>
                    </div>
                    <div>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Opening Lines:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300">
                            <li>“You come to me… on the eve of a punchline… with a plot full of holes?”</li>
                            <li>“This story? It’s got potential. But potential ain’t protection.”</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Correction Threats:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300">
                            <li>“That wasn’t a quip. That was an insult to the family.”</li>
                            <li>“Let me patch the hole before your narrative leaks all over the carpet.”</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold text-[#1f1f1f] dark:text-white mb-2">Taglines:</h3>
                        <ul className="list-disc list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300">
                            <li>“Make ‘em laugh. Or make ‘em disappear.”</li>
                            <li>“This ain’t slapstick. It’s syndicate.”</li>
                            <li>“Every line’s a contract. Every laugh? Payment in full.”</li>
                        </ul>
                    </div>
                </div>

                <div className="w-full flex md:items-center  flex-col lg:flex-row gap-10">
                    <div className="w-full lg:w-2/3 space-y-6">
                        <div className="flex items-center gap-3">
                            <FaGavel className="text-[#A72939] text-2xl" />
                            <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">DonQuip’s Rules for Comedy Syndicate Survival</h2>
                        </div>
                        <div>
                            <ol className="list-decimal list-inside ml-4 space-y-2 text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base">
                                <li><strong>Protect the Punchline</strong> – Weak jokes are liabilities.</li>
                                <li><strong>Never Waste a Callback</strong> – If you set it up, use it.</li>
                                <li><strong>Loyalty to the Bit</strong> – Commit or get cut.</li>
                                <li><strong>Sarcasm = Scalpel</strong> – Precision burns only.</li>
                                <li><strong>{'Silence > Weak Zingers'}</strong> – Let tension work for you.</li>
                            </ol>
                        </div>
                    </div>

                    <div className="w-full lg:w-1/3 flex justify-center items-start">
                        <img src={donquipImage} alt="DonQuip Character" className="rounded-xl object-cover w-full h-full max-h-[500px]" />
                    </div>
                </div>

                <div className="text-center max-w-4xl mx-auto space-y-4">
                    <div className="flex justify-center items-center gap-3">
                        <FaMusic className="text-[#A72939] text-2xl" />
                        <h2 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">The Ballad of DonQuip™ (Lore Summary)</h2>
                    </div>
                    <p className="text-[#1f1f1f] dark:text-gray-300 text-sm sm:text-base md:text-lg">
                        Born in the shadows of the Plaid Quarter, DonQuip™ rose as the silent boss of the underground comedy scene. He deals in Oil of Plaid™, commands loyalty, and enforces comedic law with cold elegance. He never shouts—but when he speaks, punchlines fall in line.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default DonQuipDetails;
