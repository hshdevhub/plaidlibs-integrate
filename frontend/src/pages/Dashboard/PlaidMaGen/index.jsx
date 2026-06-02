// import React, { useState } from 'react';
// import { useFormik } from 'formik';
// import * as Yup from 'yup';
// import Select from 'react-select';
// import CreatableSelect from 'react-select/creatable';
// import { useTheme } from '../../../hooks/ThemeContext';
// import plaidLogo from '../../../assets/plaidmagen_logo.png';
// import { motion, AnimatePresence } from 'framer-motion';
// import quotes from '../../../constants/quotes.json';
// import { FaCameraRetro } from 'react-icons/fa';

// const fadeInVariant = {
//     hidden: { opacity: 0, y: 20 },
//     visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
// };

// const formatOptions = [
//     { value: 'square', label: 'Square (1:1)' },
//     { value: 'portrait', label: 'Portrait (3:4)' },
//     { value: 'landscape', label: 'Landscape (16:9)' },
// ];

// const styleOptions = [
//     { value: 'cartoon', label: 'Cartoon' },
//     { value: 'realistic', label: 'Realistic' },
//     { value: 'oil_painting', label: 'Oil Painting' },
//     { value: 'cyberpunk', label: 'Cyberpunk' },
// ];

// const customSelectStyles = (theme) => ({
//     control: (provided) => ({
//         ...provided,
//         backgroundColor: theme === 'dark' ? '#212121' : '#fff',
//         borderColor: '#ccc',
//         color: theme === 'dark' ? '#fff' : '#000',
//         boxShadow: 'none',
//         minHeight: '38px',
//         fontSize: '0.875rem',
//     }),
//     menu: (provided) => ({
//         ...provided,
//         backgroundColor: theme === 'dark' ? '#212121' : '#fff',
//         fontSize: '0.875rem',
//     }),
//     option: (provided, state) => ({
//         ...provided,
//         backgroundColor: state.isFocused
//             ? theme === 'dark'
//                 ? '#333'
//                 : '#eee'
//             : 'transparent',
//         color: theme === 'dark' ? '#fff' : '#000',
//         cursor: 'pointer',
//     }),
//     multiValue: (provided) => ({
//         ...provided,
//         backgroundColor: theme === 'dark' ? '#333' : '#eee',
//     }),
//     multiValueLabel: (provided) => ({
//         ...provided,
//         color: theme === 'dark' ? '#fff' : '#000',
//         fontSize: '0.75rem',
//     }),
// });

// const validationSchema = Yup.object({
//     format: Yup.object().required('Format is required'),
//     style: Yup.object().required('Style is required'),
//     content: Yup.string().required('Content is required'),
// });

// const PlaidMaGen = () => {
//     const { theme } = useTheme();
//     const [showResult, setShowResult] = useState(false);
//     const [editingPrompt, setEditingPrompt] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const [quote, setQuote] = useState(quotes[Math.floor(Math.random() * quotes.length)]);
//     const [generatedImages, setGeneratedImages] = useState([
//         'http://localhost:6003/plaid-ma-gen/1753043762729-266891356.png',
//         'http://localhost:6003/plaid-ma-gen/1753043762733-473665588.png',
//         'http://localhost:6003/plaid-ma-gen/1753043762735-949417687.png',
//     ]);

//     const formik = useFormik({
//         initialValues: {
//             format: null,
//             style: null,
//             content: '',
//             enhancements: [],
//         },
//         validationSchema,
//         onSubmit: () => {
//             setLoading(true);
//             setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
//             setTimeout(() => {
//                 setShowResult(true);
//                 setEditingPrompt(false);
//                 setLoading(false);
//             }, 2000);
//         },
//     });

//     const handleEditPrompt = () => setEditingPrompt(true);
//     const handleBackToImages = () => setEditingPrompt(false);

//     const renderForm = () => (
//         <motion.div
//             variants={fadeInVariant}
//             initial="hidden"
//             animate="visible"
//             className="relative bg-white dark:bg-[#1a1a1a] text-black dark:text-white p-6 w-full"
//         >
//             {loading && (
//                 <div className="absolute inset-0 z-10 bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center px-4 rounded-xl">
//                     <FaCameraRetro className="text-5xl animate-pulse mb-4" />
//                     <p className="text-lg font-semibold mb-1">Generating your image...</p>
//                     <p className="text-sm italic max-w-md">{quote}</p>
//                 </div>
//             )}

//             <form onSubmit={formik.handleSubmit} className="space-y-6">
//                 <div>
//                     <label className="block mb-1 text-sm font-medium">Format</label>
//                     <Select
//                         styles={customSelectStyles(theme)}
//                         options={formatOptions}
//                         value={formik.values.format}
//                         onChange={(value) => formik.setFieldValue('format', value)}
//                         onBlur={() => formik.setFieldTouched('format', true)}
//                     />
//                     {formik.touched.format && formik.errors.format && (
//                         <p className="text-red-500 text-sm mt-1">{formik.errors.format}</p>
//                     )}
//                 </div>

//                 <div>
//                     <label className="block mb-1 text-sm font-medium">Style</label>
//                     <Select
//                         styles={customSelectStyles(theme)}
//                         options={styleOptions}
//                         value={formik.values.style}
//                         onChange={(value) => formik.setFieldValue('style', value)}
//                         onBlur={() => formik.setFieldTouched('style', true)}
//                     />
//                     {formik.touched.style && formik.errors.style && (
//                         <p className="text-red-500 text-sm mt-1">{formik.errors.style}</p>
//                     )}
//                 </div>

//                 <div>
//                     <label className="block mb-1 text-sm font-medium">Content</label>
//                     <textarea
//                         rows={4}
//                         name="content"
//                         value={formik.values.content}
//                         onChange={formik.handleChange}
//                         onBlur={formik.handleBlur}
//                         className={`w-full p-3 rounded border dark:bg-[#212121] dark:text-white ${formik.touched.content && formik.errors.content ? 'border-red-500' : 'border-gray-300'}`}
//                         placeholder="Describe the image you want to generate..."
//                     />
//                     {formik.touched.content && formik.errors.content && (
//                         <p className="text-red-500 text-sm mt-1">{formik.errors.content}</p>
//                     )}
//                 </div>

//                 <div>
//                     <label className="block mb-1 text-sm font-medium">Enhancement Tags (optional)</label>
//                     <CreatableSelect
//                         styles={customSelectStyles(theme)}
//                         isMulti
//                         onChange={(value) => formik.setFieldValue('enhancements', value)}
//                         value={formik.values.enhancements}
//                         placeholder="Add tags like dramatic lighting, 4k, etc."
//                     />
//                 </div>

//                 <button
//                     type="submit"
//                     className="bg-[#A72939] hover:opacity-90 transition text-white font-semibold py-2 px-4 rounded cursor-pointer"
//                     disabled={loading}
//                 >
//                     Generate Image
//                 </button>
//             </form>

//             {editingPrompt && (
//                 <div className="mt-6 text-center">
//                     <button onClick={handleBackToImages} className="text-sm text-[#A72939] underline cursor-pointer">
//                         ← Back to Images
//                     </button>
//                 </div>
//             )}
//         </motion.div>
//     );

//     const renderImages = () => (
//         <motion.div
//             variants={fadeInVariant}
//             initial="hidden"
//             animate="visible"
//             className="flex flex-col items-center justify-center gap-6 min-h-[600px]"
//         >
//             <div className="flex flex-wrap justify-center gap-6">
//                 {generatedImages.map((img, idx) => (
//                     <div
//                         key={idx}
//                         className="w-72 aspect-square rounded-lg overflow-hidden shadow-md bg-gray-100 dark:bg-gray-800"
//                     >
//                         <img src={img} alt={`Generated ${idx + 1}`} className="w-full h-full object-cover" />
//                     </div>
//                 ))}
//             </div>

//             <div className="flex flex-wrap gap-3 mt-4 justify-center">
//                 <button className="bg-[#A72939] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer">Regenerate</button>
//                 <button className="bg-[#333] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer">New Style</button>
//                 <button className="bg-[#1E40AF] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer" onClick={handleEditPrompt}>Edit Prompt</button>
//                 <button className="bg-[#15803D] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer">Add Story</button>
//             </div>
//         </motion.div>
//     );

//     return (
//         <div>
//             <div className="max-w-5xl mx-auto space-y-6">
//                 <div className="flex flex-col md:flex-row items-center bg-white dark:bg-[#1a1a1a] rounded-xl shadow p-6">
//                     <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
//                         <img src={plaidLogo} alt="PlaidLogo" className="w-auto h-auto" />
//                     </div>
//                     <div>
//                         <h2 className="text-xl font-bold text-[#A72939]">From Your Brain to the PlaidFrame™</h2>
//                         <p className="mt-2 text-gray-700 dark:text-gray-300">
//                             Type it out, and let our AI turn your imagination into vibrant, Plaidified visuals. Your words are the brush. PlaidFrame™ is the canvas.
//                         </p>
//                     </div>
//                 </div>

//                 <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-xl shadow space-y-6">
//                     <AnimatePresence mode="wait">
//                         {!showResult || editingPrompt ? (
//                             <motion.div key="form" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
//                                 {renderForm()}
//                             </motion.div>
//                         ) : (
//                             <motion.div key="images" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
//                                 {renderImages()}
//                             </motion.div>
//                         )}
//                     </AnimatePresence>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default PlaidMaGen;

import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTheme } from '../../../hooks/ThemeContext';
import plaidLogo from '../../../assets/plaidmagen_logo.png';
import { motion, AnimatePresence } from 'framer-motion';
import quotes from '../../../constants/quotes.json';
import { FaCameraRetro } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInputsByModule } from '../../../redux/slices/inputsSlice';
import { generatePlaidMaGen, clearGeneratedImages } from '../../../redux/slices/plaidmagenSlice';

const fadeInVariant = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const validationSchema = Yup.object({
    format: Yup.string().required('Format is required'),
    style: Yup.string().required('Style is required'),
    content: Yup.string().required('Content is required'),
});

const PlaidMaGen = () => {
    const { theme } = useTheme();
    const dispatch = useDispatch();

    const [showResult, setShowResult] = useState(false);
    const [editingPrompt, setEditingPrompt] = useState(false);
    const [quote, setQuote] = useState(quotes[Math.floor(Math.random() * quotes.length)]);
    const [showStoryInput, setShowStoryInput] = useState(false);

    const { inputData, isLoading: isInputLoading } = useSelector((state) => state.inputs);
    const { urls = [], isLoading = false } = useSelector((state) => state.plaidmagen || {});

    useEffect(() => {
        dispatch(fetchInputsByModule('plaid_ma_gen'));
        dispatch(clearGeneratedImages());
    }, [dispatch]);

    const formatOptions = [...(inputData?.formats || [])]
        .sort((a, b) => a.order - b.order)
        .map(item => ({ value: item.uuid, label: item.name }));

    const styleOptions = [...(inputData?.styles || [])]
        .sort((a, b) => a.order - b.order)
        .map(item => ({ value: item.uuid, label: item.name }));

    const formik = useFormik({
        initialValues: {
            format: '',
            style: '',
            content: '',
            story: ''
        },
        validationSchema,
        onSubmit: (values) => {
            const selectedStyle = styleOptions.find(opt => opt.value === values.style)?.label;
            const selectedFormat = formatOptions.find(opt => opt.value === values.format)?.label;
            if (!selectedStyle || !selectedFormat) return;

            dispatch(generatePlaidMaGen({
                action: values.story ? 'add_story' : 'new_style',
                style: selectedStyle,
                format: selectedFormat,
                additional_prompt: values.content,
                enhancement_tag: '',
                story: values.story,
            })).then(() => {
                setShowResult(true);
                setEditingPrompt(false);
                setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
            });
        },
    });

    const handleEditPrompt = () => setEditingPrompt(true);
    const handleNewStyle = () => setEditingPrompt(true);
    const handleBackToImages = () => {
        setEditingPrompt(false);
        setShowResult(true);
    }
    const handleRegenerate = () => {
        dispatch(clearGeneratedImages());
        setShowResult(false);
        formik.handleSubmit();
    };
    const handleAddStory = () => {
        setShowResult(false);
        setEditingPrompt(true);
        setShowStoryInput(true);
    };


    const renderRadioGroup = (name, options) => (
        <div className="flex flex-col gap-2">
            {options.map((option) => (
                <label
                    key={option.value}
                    className={`flex items-center gap-2 px-4 py-2 border rounded cursor-pointer transition-all text-sm font-medium
                        ${formik.values[name] === option.value
                            ? 'border-[#A72939] text-[#A72939] bg-[#fbeaec] dark:bg-[#3f1e24]/20'
                            : theme === 'dark'
                                ? 'border-gray-600 text-white hover:bg-[#2b2b2b]'
                                : 'border-gray-300 text-black hover:bg-[#f9d6db]'}
                    `}
                >
                    <input
                        type="radio"
                        name={name}
                        value={option.value}
                        checked={formik.values[name] === option.value}
                        onChange={formik.handleChange}
                        className="accent-[#A72939]"
                    />
                    {option.label}
                </label>
            ))}
        </div>
    );

    const renderForm = () => {
        if (isInputLoading) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[300px]">
                    <FaCameraRetro className="text-4xl text-[#A72939] animate-pulse mb-3" />
                    <p className="text-center text-md font-medium text-gray-700 dark:text-gray-300">Loading input options...</p>
                </div>
            );
        }

        return (
            <motion.div
                variants={fadeInVariant}
                initial="hidden"
                animate="visible"
                className="relative bg-white dark:bg-[#1a1a1a] text-black dark:text-white p-6 w-full"
            >
                {isLoading && (
                    <div className="absolute inset-0 z-10 bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center px-4 rounded-xl">
                        <FaCameraRetro className="text-5xl animate-pulse mb-4" />
                        <p className="text-lg font-semibold mb-1">Generating your image...</p>
                        <p className="text-sm italic max-w-md">{quote}</p>
                    </div>
                )}

                <form onSubmit={formik.handleSubmit} className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                            <label className="block mb-1 text-md font-medium">Format</label>
                            {renderRadioGroup('format', formatOptions)}
                            {formik.touched.format && formik.errors.format && (
                                <p className="text-red-500 text-sm mt-1">{formik.errors.format}</p>
                            )}
                        </div>

                        <div className="flex-1">
                            <label className="block mb-1 text-md font-medium">Style</label>
                            {renderRadioGroup('style', styleOptions)}
                            {formik.touched.style && formik.errors.style && (
                                <p className="text-red-500 text-sm mt-1">{formik.errors.style}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block mb-1 text-md font-medium">Content</label>
                        <textarea
                            rows={4}
                            name="content"
                            value={formik.values.content}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className={`w-full p-3 rounded text-sm border dark:bg-[#212121] dark:text-white ${formik.touched.content && formik.errors.content ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="Describe your Scene..."
                        />
                        {formik.touched.content && formik.errors.content && (
                            <p className="text-red-500 text-sm mt-1">{formik.errors.content}</p>
                        )}
                    </div>

                    {
                        showStoryInput && <>
                            <label className="block mb-1 text-md font-medium">Story (Optional)</label>
                            <textarea
                                rows={3}
                                name="story"
                                value={formik.values.story}
                                onChange={formik.handleChange}
                                className="w-full p-3 rounded text-sm border dark:bg-[#212121] dark:text-white border-gray-300"
                                placeholder="Write your story..."
                            />
                        </>
                    }

                    <div className='flex flex-col md:flex-row w-full items-center  justify-center gap-2'>

                        {
                            !showStoryInput && (
                                <button
                                    className="bg-[#15803D] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer"
                                    onClick={() => setShowStoryInput(true)}
                                >
                                    Add Story
                                </button>
                            )
                        }
                        <div className="text-center">
                            <button
                                type="submit"
                                className="bg-[#A72939] hover:opacity-90 transition text-white font-semibold py-2 px-6 rounded cursor-pointer"
                                disabled={isLoading}
                            >
                                {showStoryInput && formik.values.story ? 'Generate with Story' : 'Generate Image'}
                            </button>
                        </div>
                    </div>
                </form>

                {editingPrompt && (
                    <div className="mt-6 text-center">
                        <button onClick={handleBackToImages} className="text-sm text-[#A72939] underline cursor-pointer">
                            ← Back to Images
                        </button>
                    </div>
                )}
            </motion.div>
        )
    }

    const renderImages = () => (
        <motion.div
            variants={fadeInVariant}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center justify-center gap-6 min-h-[600px]"
        >
            <div className="flex flex-wrap justify-center gap-6">
                {urls.map((img, idx) => (
                    <div
                        key={idx}
                        className="w-72 aspect-square rounded-lg overflow-hidden shadow-md bg-gray-100 dark:bg-gray-800"
                    >
                        <img src={img} alt={`Generated ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                ))}
            </div>

            <div className="flex flex-col items-center gap-3 mt-4">
                <div className="flex flex-wrap gap-3 justify-center">
                    <button
                        className="bg-[#A72939] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer"
                        onClick={handleRegenerate}
                    >
                        Regenerate
                    </button>
                    <button
                        className="bg-[#333] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer"
                        onClick={handleNewStyle}
                    >
                        New Style
                    </button>
                    <button
                        className="bg-[#1E40AF] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer"
                        onClick={handleEditPrompt}
                    >
                        Edit Prompt
                    </button>
                    <button
                        className="bg-[#15803D] text-white px-4 py-2 rounded hover:opacity-90 cursor-pointer"
                        onClick={handleAddStory}
                    >
                        {formik.values.story ? 'Edit Story' : 'Add Story'}
                    </button>
                </div>
            </div>

        </motion.div>
    );

    return (
        <div>
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row items-center bg-white dark:bg-[#1a1a1a] rounded-xl shadow p-6">
                    <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
                        <img src={plaidLogo} alt="PlaidLogo" className="w-auto h-auto" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-[#A72939]">From Your Brain to the PlaidFrame™</h2>
                        <p className="mt-2 text-gray-700 dark:text-gray-300">
                            Type it out, and let our AI turn your imagination into vibrant, Plaidified visuals. Your words are the brush. PlaidFrame™ is the canvas.
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-xl shadow space-y-6">
                    <AnimatePresence mode="wait">
                        {!showResult || editingPrompt ? (
                            <motion.div key="form" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                {renderForm()}
                            </motion.div>
                        ) : (
                            <motion.div key="images" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                {renderImages()}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default PlaidMaGen;


