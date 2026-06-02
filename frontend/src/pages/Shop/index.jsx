import React from "react";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { Link } from "react-router-dom";
import ComingSoon from "@/assets/static/coming_soon.png";

const Shop = () => {
    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Shop
                    </h1>
                    <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
                        <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
                            Home
                        </Link>{" "}
                        <span className="text-[#A72939] mx-2">➔</span> Shop
                    </p>
                </div>
            </PageBanner>

            <section className="pt-36 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="flex justify-center">
                        <img
                            src={ComingSoon}
                            alt="Coming Soon"
                            className="w-64 md:w-80 mb-6"
                        />
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif] mb-4">
                        Work Is In Progress
                    </h2>
                    <p className="text-gray-700 dark:text-gray-300 mb-6 text-base md:text-lg">
                        We're working hard to bring you amazing PlaidLibs merchandise. Our shop will be opening soon with exclusive items featuring your favorite characters!
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            to="/"
                            className="px-6 py-2 bg-[#A72939] text-white rounded-full font-medium hover:opacity-90 transition text-sm"
                        >
                            Back to Home
                        </Link>
                        <Link
                            to="/about"
                            className="px-6 py-2 border border-[#A72939] text-[#A72939] rounded-full font-medium hover:bg-[#A72939] hover:text-white transition text-sm"
                        >
                            About Us
                        </Link>
                    </div>
                </div>
            </section>

        </Layout>
    );
};

export default Shop;
