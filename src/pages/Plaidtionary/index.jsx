import React, { useState } from "react";
import Layout from "../../components/Layout/LandingLayout";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa"; // Add this at the top if not already
import PageBanner from "../../components/common/PageBanner";
import { Formik } from "formik";
import * as Yup from "yup";
import { FaSearch } from "react-icons/fa";
import favBadge from "@/assets/static/home_smart_pick_fav_badge.png";
import MacQuipLogo from "@/assets/static/macquip_logo.png";
import sectionBg from "@/assets/static/create_what_bg.png";

const validationSchema = Yup.object().shape({
    term: Yup.string().required("Term is required"),
    category: Yup.string().required("Category is required"),
    parts_of_speech: Yup.string().required("Part of speech is required"),
    definition: Yup.string().required("Definition is required"),
    usage: Yup.string().required("Usage is required"),
});

const macquipPicks = [
    {
        id: 5,
        term: "Lisa",
        pronunciation: "/plaɪd-əʊ-klæn-fɪə/",
        partsOfSpeech: "Adverb",
        definition: "no defination",
        usage: "no usage example",
        category: "Lore Term",
        secondaryCategory: "Lore Term",
        relatedTerms: ["Contrariweave", "Plaidarchy", "Threadtwerk"],
        upvotes: 0,
        downvotes: 0,
    },
    {
        id: 1,
        term: "Plaidarchy",
        pronunciation: "/plaɪd-əʊ-klæn-fɪə/",
        partsOfSpeech: "Verb",
        definition:
            "The ruling class of the plaid elite, known for their strict color-matching laws.",
        usage: "Don't let that Plaidoclast in here—he's wearing stripes with confidence.",
        category: "Disaster Term",
        secondaryCategory: "Disaster Term",
        relatedTerms: ["Contrariweave", "Plaidarchy", "Threadtwerk"],
        upvotes: 1,
        downvotes: 2,
    },
];

const MacquipCard = ({ data }) => (
    <div className="bg-white dark:bg-[#1f1f1f] rounded shadow-sm mb-6 p-6">
        <div className="flex flex-col sm:flex-row items-start gap-4">
            {/* Letter Box */}
            <div className="bg-[#A72939] text-white w-12 h-12 flex items-center justify-center rounded text-lg font-bold shrink-0">
                {data.term.charAt(0)}
            </div>

            {/* Content */}
            <div className="flex-grow">
                <h4 className="text-xl font-bold text-[#1f1f1f] dark:text-white mb-1">{data.term}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    Category: {data.category}
                </p>

                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
                    <p><strong>Parts Of Speech:</strong> {data.partsOfSpeech}</p>
                    <p><strong>Pronunciation:</strong> {data.pronunciation}</p>
                    <p><strong>Definition:</strong> {data.definition}</p>
                    <p><strong>Usage:</strong> {data.usage}</p>
                    <p><strong>Category:</strong> {data.category} {data.secondaryCategory && `/ ${data.secondaryCategory}`}</p>
                    <p><strong>Related Terms:</strong> {data.relatedTerms?.join(", ")}</p>
                </div>

                {/* Voting */}
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                    <div className="flex items-center gap-2 text-blue-600">
                        <FaThumbsUp className="text-base" /> {data.upvotes} Upvotes
                    </div>
                    <div className="flex items-center gap-2 text-orange-500">
                        <FaThumbsDown className="text-base" /> {data.downvotes} Downvotes
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const Plaidtionary = () => {
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [searchInput, setSearchInput] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // Trigger search
    const handleSearch = () => {
        setSearchTerm(searchInput.trim());
    };

    // Clear search
    const handleClear = () => {
        setSearchInput("");
        setSearchTerm("");
    };

    const filteredPicks = macquipPicks.filter((item) => {
        const matchesCategory =
            selectedCategory === "all" ||
            item.category.toLowerCase().includes(selectedCategory.toLowerCase());
        const matchesSearch = item.term.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });



    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto py-24">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        The <span className="text-[#A72939]">Plaidtionary</span>: A Lexicon Of Plaidverse
                    </h1>
                    <p className="mt-4 text-base md:text-lg text-gray-700 dark:text-gray-300">
                        Explore the wildest plaid-based words and phrases from the Plaidverse!
                    </p>
                    <div className="mt-8 flex justify-center">
                        <div className="w-full max-w-2xl flex gap-2">
                            <input
                                type="text"
                                placeholder="Search a Term"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                className="w-full px-4 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#2a2a2a] text-black dark:text-white"
                            />
                            <button
                                onClick={handleSearch}
                                className="px-4 py-2 border border-[#A72939] text-[#A72939] rounded hover:bg-[#A72939] hover:text-white transition"
                            >
                                <FaSearch />
                            </button>
                            {searchTerm && (
                                <button
                                    onClick={handleClear}
                                    className="px-4 py-2 border border-gray-400 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-[#2a2a2a]"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        {['all', 'disaster', 'lore'].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-full text-sm ${selectedCategory === cat ? 'bg-[#A72939] text-white' : 'border border-gray-400 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2a2a]'}`}
                            >
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </PageBanner>

            <section className="px-6 pt-28">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-4 mb-8">
                        <img src={MacQuipLogo} alt="MacQuip" className="w-10 h-10 rounded-full" />
                        <h3 className="text-2xl font-bold text-[#1f1f1f] dark:text-white">MacQuip's Picks</h3>
                        <img src={favBadge} alt="Badge" className="ml-auto w-12" />
                    </div>
                    {filteredPicks.length > 0 ? (
                        filteredPicks.map((item) => <MacquipCard key={item.id} data={item} />)
                    ) : (
                        <div className="bg-blue-50 text-blue-800 dark:bg-[#2a2a2a] dark:text-blue-300 border border-blue-300 dark:border-blue-500 rounded px-4 py-3 text-sm">
                            No terms found. Be the first to contribute!
                        </div>
                    )}
                </div>
            </section>


            <section
                className="relative py-64 px-6 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url(${sectionBg})`,
                }}
            >
                <div className="max-w-3xl mx-auto relative z-10">
                    <h2 className="text-center text-3xl md:text-5xl font-bold mb-10 text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Submit Your Own <span className="text-[#A72939]">Plaid Term</span>
                    </h2>

                    <Formik
                        initialValues={{
                            term: "",
                            category: "",
                            secondary_category: "",
                            parts_of_speech: "",
                            pronunciation: "",
                            definition: "",
                            usage: "",
                            related_terms: "",
                        }}
                        validationSchema={validationSchema}
                        onSubmit={(values) => {
                            console.log("Submitted", values);
                        }}
                    >
                        {({ values, errors, touched, handleChange, handleSubmit }) => (
                            <form className="space-y-6" onSubmit={handleSubmit}>
                                {/* Plaid Term */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Plaid Term*</label>
                                    <input
                                        type="text"
                                        name="term"
                                        value={values.term}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    />
                                    {touched.term && errors.term && <div className="text-sm text-red-500 mt-1">{errors.term}</div>}
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Category*</label>
                                    <select
                                        name="category"
                                        value={values.category}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    >
                                        <option value="">Select a category</option>
                                        <option value="disaster">Disaster Term</option>
                                        <option value="lore">Lore Term</option>
                                        <option value="social">Social Label</option>
                                    </select>
                                    {touched.category && errors.category && <div className="text-sm text-red-500 mt-1">{errors.category}</div>}
                                </div>

                                {/* Secondary Category */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Secondary Category (Optional)</label>
                                    <select
                                        name="secondary_category"
                                        value={values.secondary_category}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    >
                                        <option value="">None</option>
                                        <option value="disaster">Disaster Term</option>
                                        <option value="lore">Lore Term</option>
                                        <option value="social">Social Label</option>
                                    </select>
                                </div>

                                {/* Parts of Speech */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Parts of Speech*</label>
                                    <select
                                        name="parts_of_speech"
                                        value={values.parts_of_speech}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    >
                                        <option value="">Select part of speech</option>
                                        <option value="noun">Noun</option>
                                        <option value="verb">Verb</option>
                                        <option value="adjective">Adjective</option>
                                        <option value="adverb">Adverb</option>
                                        <option value="pronoun">Pronoun</option>
                                        <option value="preposition">Preposition</option>
                                        <option value="conjunction">Conjunction</option>
                                        <option value="interjection">Interjection</option>
                                    </select>
                                    {touched.parts_of_speech && errors.parts_of_speech && <div className="text-sm text-red-500 mt-1">{errors.parts_of_speech}</div>}
                                </div>

                                {/* Pronunciation */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Pronunciation</label>
                                    <input
                                        type="text"
                                        name="pronunciation"
                                        value={values.pronunciation}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    />
                                </div>

                                {/* Definition */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Definition*</label>
                                    <textarea
                                        name="definition"
                                        rows="3"
                                        value={values.definition}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    ></textarea>
                                    {touched.definition && errors.definition && <div className="text-sm text-red-500 mt-1">{errors.definition}</div>}
                                </div>

                                {/* Usage Example */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Usage Example*</label>
                                    <textarea
                                        name="usage"
                                        rows="2"
                                        value={values.usage}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    ></textarea>
                                    {touched.usage && errors.usage && <div className="text-sm text-red-500 mt-1">{errors.usage}</div>}
                                </div>

                                {/* Related Terms */}
                                <div>
                                    <label className="block font-medium mb-1 text-[#1f1f1f] dark:text-white">Related Terms (comma separated)</label>
                                    <input
                                        type="text"
                                        name="related_terms"
                                        value={values.related_terms}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded border text-black dark:text-white bg-white dark:bg-[#2a2a2a] border-gray-300 dark:border-gray-600"
                                    />
                                </div>

                                <div className="text-center">
                                    <button type="submit" className="bg-[#A72939] text-white px-6 py-2 rounded hover:opacity-90">
                                        Submit
                                    </button>
                                </div>
                            </form>
                        )}
                    </Formik>

                    <div className="bg-gray-100 dark:bg-[#2a2a2a] mt-6 p-4 rounded">
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input type="checkbox" className="w-5 h-5 mt-1 accent-[#A72939]" />
                            <div>
                                <h5 className="font-bold text-[#1f1f1f] dark:text-white">
                                    Mirror Match: Your Plaid Personality
                                </h5>
                                <p className="text-gray-700 dark:text-gray-300 text-sm">
                                    Your browsing style suggests you might be a Plaidoclast—breaking patterns like a fashion rebel!
                                </p>
                            </div>
                        </label>
                    </div>


                </div>
            </section>
        </Layout>
    );
};

export default Plaidtionary;
