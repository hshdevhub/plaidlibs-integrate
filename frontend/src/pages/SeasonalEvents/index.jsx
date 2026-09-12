import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout/LandingLayout";
import sectionBg from "@/assets/static/create_what_bg.png";
import eventHero from "@/assets/static/event_hero.png";

const SeasonalEvents = () => {

    const [counter, setCounter] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const eventDate = new Date();
        eventDate.setDate(eventDate.getDate() + 15); // 15 days from now

        const interval = setInterval(() => {
            const now = new Date();
            const diff = eventDate - now;

            if (diff <= 0) {
                clearInterval(interval);
                setCounter({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / (1000 * 60)) % 60);
            const seconds = Math.floor((diff / 1000) % 60);

            setCounter({ days, hours, minutes, seconds });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <Layout>
            {/* Featured Event */}
            <section
                className="py-20 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${sectionBg})` }}
            >
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                        {/* Text Content */}
                        <div className="w-full lg:w-1/2">
                            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-[#1f1f1f] dark:text-white">
                                First Test Event
                            </h2>
                            <p className="text-gray-700 dark:text-gray-300 mb-6">
                                this is just first test event
                            </p>

                            {/* Countdown */}
                            <div className="flex flex-wrap gap-3 mb-6">
                                {[
                                    { label: 'Days', value: counter.days, color: 'bg-red-100' },
                                    { label: 'Hours', value: counter.hours, color: 'bg-blue-100' },
                                    { label: 'Minutes', value: counter.minutes, color: 'bg-yellow-100' },
                                    { label: 'Seconds', value: counter.seconds, color: 'bg-green-100' }
                                ].map((item, idx) => (
                                    <div key={idx} className={`w-20 h-20 rounded-full flex flex-col items-center justify-center text-center shadow ${item.color}`}>
                                        <h3 className="text-xl font-bold text-[#1f1f1f]">{item.value}</h3>
                                        <small className="text-gray-500 text-xs">{item.label}</small>
                                    </div>
                                ))}
                            </div>

                            {/* The previous target (/join_event/1/) was never a
                                registered route, and a raw anchor also forced a
                                full page reload. Event signup has no backend
                                yet, so this points at the contribution page
                                rather than pretending to enrol anyone. */}
                            <Link
                                to="/contribute"
                                className="inline-block bg-[#A72939] hover:bg-[#871c2a] text-white px-6 py-2 rounded-full font-medium transition"
                            >
                                Join the Event
                            </Link>
                        </div>

                        {/* Image */}
                        <div className="w-full lg:w-1/2 text-center">
                            <img
                                src={eventHero}
                                alt="First Test Event"
                                className="w-full max-w-md mx-auto"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Upcoming Events Section */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        <div className="lg:col-span-2">
                            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#1f1f1f] dark:text-white">
                                Our Upcoming <span className="text-[#A72939]">Event</span> List
                            </h2>

                            <div className="bg-white dark:bg-[#1f1f1f] border border-gray-200 dark:border-gray-700 shadow rounded p-6 text-center">
                                <p className="text-gray-600 dark:text-gray-300">
                                    No upcoming events at this time. Check back later!
                                </p>
                            </div>
                        </div>

                        {/* Calendar Section */}
                        <div>
                            <div className="bg-white dark:bg-[#1f1f1f] shadow rounded p-6">
                                <h4 className="text-xl font-bold text-[#A72939] mb-4">Calendar</h4>
                                <p className="text-gray-600 dark:text-gray-300 mb-4">Select an Event</p>

                                <select className="w-full mb-4 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-[#2a2a2a] text-[#1f1f1f] dark:text-white">
                                    <option disabled selected>Choose Event...</option>
                                </select>

                                {/* Event Quick Details */}
                                <div className="bg-gray-100 dark:bg-[#2a2a2a] p-4 rounded space-y-2 text-sm text-[#1f1f1f] dark:text-white">
                                    <div className="flex items-center gap-2">
                                        <i className="far fa-calendar text-[#A72939]"></i>
                                        <span>Select an event to see details</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <i className="far fa-clock text-[#A72939]"></i>
                                        <span></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-map-marker-alt text-[#A72939]"></i>
                                        <span></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-users text-[#A72939]"></i>
                                        <span></span>
                                    </div>
                                </div>

                                <button
                                    disabled
                                    className="w-full mt-4 bg-[#A72939] text-white py-2 rounded opacity-50 cursor-not-allowed"
                                >
                                    Register for This Event
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default SeasonalEvents;
