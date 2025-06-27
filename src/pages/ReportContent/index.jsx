import React from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/Layout/LandingLayout";
import PageBanner from "../../components/common/PageBanner";
import { Formik } from "formik";
import * as Yup from "yup";

const ReportContent = () => {
    const validationSchema = Yup.object().shape({
        email: Yup.string().email("Invalid email").required("Email is required"),
        reason: Yup.string().required("Please select a reason"),
        details: Yup.string().required("Please add some details"),
    });

    const initialValues = {
        name: "",
        email: "",
        reason: "",
        details: "",
    };

    const handleSubmit = (values, { resetForm }) => {
        console.log("Report Submitted:", values);
        resetForm();
    };

    return (
        <Layout>
            <PageBanner>
                <div className="text-center max-w-5xl mx-auto pt-12 pb-12 md:pt-2 md:pb-28">
                    <h1 className="text-3xl md:text-5xl font-bold text-[#1f1f1f] dark:text-white font-[YoungSerif]">
                        Report Content
                    </h1>
                    <p className="mt-3 text-sm md:text-md text-gray-600 dark:text-gray-300">
                        <Link to="/" className="hover:underline text-[#1f1f1f] dark:text-white">
                            Home
                        </Link>{" "}
                        <span className="text-[#A72939] mx-2">➔</span> Report Content
                    </p>
                </div>
            </PageBanner>

            <section className="relative min-h-screen pt-32 px-6 bg-white dark:bg-[#1a1a1a]">
                {/* Top Torn Edge Decoration */}
                <div className="hidden md:block absolute top-0 right-20 z-0">
                    <img
                        src="https://staging1.plaidlibs.com/static/images/scratches/report_scratch.png"
                        alt="Torn Edge"
                        className="w-32 md:w-48 lg:w-64"
                    />
                </div>

                {/* Form Card */}
                <div className="max-w-2xl mx-auto relative z-10">
                    <div
                        className="rounded-lg shadow-lg p-8 relative bg-center bg-no-repeat"
                        style={{
                            backgroundImage: 'url("https://staging1.plaidlibs.com/static/images/section_bg.png")',
                        }}
                    >
                        {/* Corner Decorations */}
                        <div
                            className="absolute top-0 left-0 w-16 h-16 bg-[#9b2c2c]"
                            style={{ clipPath: "polygon(0 0, 0 100%, 100% 0)" }}
                        />
                        <div
                            className="absolute bottom-0 right-0 w-24 h-24 opacity-30"
                            style={{ backgroundColor: "#817E6D", clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                        />

                        {/* Header */}
                        <h2 className="text-3xl font-bold mb-2 font-[YoungSerif] text-[#1f1f1f] dark:text-white">
                            Submit A Content Concern
                        </h2>
                        <p className="text-gray-700 dark:text-gray-300 mb-6">
                            Help Us Keep The Community Safe By Reporting Inappropriate Or Misleading Content.
                        </p>

                        {/* Formik Form */}
                        <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
                            {({ values, errors, touched, handleChange, handleSubmit }) => (
                                <form className="space-y-5" onSubmit={handleSubmit}>
                                    {/* Name */}
                                    <div>
                                        <label className="block text-sm font-medium text-[#1f1f1f] dark:text-white mb-1">
                                            Your Name (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={values.name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border rounded text-black focus:outline-none focus:ring-2 focus:ring-[#A72939]"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-medium text-[#1f1f1f] dark:text-white mb-1">
                                            Your Email (Required)
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={values.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border rounded text-black focus:outline-none focus:ring-2 focus:ring-[#A72939]"
                                        />
                                        {touched.email && errors.email && (
                                            <div className="text-sm text-red-500 mt-1">{errors.email}</div>
                                        )}
                                    </div>

                                    {/* Reason */}
                                    <div>
                                        <label className="block text-sm font-medium text-[#1f1f1f] dark:text-white mb-1">
                                            Reason For Report
                                        </label>
                                        <select
                                            name="reason"
                                            value={values.reason}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border rounded text-black focus:outline-none focus:ring-2 focus:ring-[#A72939]"
                                        >
                                            <option value="">Select Reason</option>
                                            <option value="inappropriate">Inappropriate Content</option>
                                            <option value="harassment">Harassment or Bullying</option>
                                            <option value="spam">Spam or Misleading</option>
                                            <option value="copyright">Copyright Violation</option>
                                            <option value="other">Other</option>
                                        </select>
                                        {touched.reason && errors.reason && (
                                            <div className="text-sm text-red-500 mt-1">{errors.reason}</div>
                                        )}
                                    </div>

                                    {/* Details */}
                                    <div>
                                        <label className="block text-sm font-medium text-[#1f1f1f] dark:text-white mb-1">
                                            Additional Details
                                        </label>
                                        <textarea
                                            name="details"
                                            rows="5"
                                            value={values.details}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border rounded text-black focus:outline-none focus:ring-2 focus:ring-[#A72939]"
                                        />
                                        {touched.details && errors.details && (
                                            <div className="text-sm text-red-500 mt-1">{errors.details}</div>
                                        )}
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex flex-col gap-3">
                                        <button
                                            type="submit"
                                            className="bg-[#A72939] text-white px-4 py-2 rounded hover:opacity-90"
                                        >
                                            Submit Report
                                        </button>
                                        <a href="/" className="text-sm text-gray-700 hover:underline dark:text-gray-300">
                                            Back To Home
                                        </a>
                                    </div>
                                </form>
                            )}
                        </Formik>
                    </div>
                </div>
            </section>



        </Layout>
    );
};

export default ReportContent;
