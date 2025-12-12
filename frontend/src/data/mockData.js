import React from 'react';
// Importing various icons from react-icons
import { FaBook, FaCalculator, FaFlask, FaGlobe, FaLandmark, FaMicroscope, FaPencilRuler } from 'react-icons/fa';

// Simplified data structure for demonstration.
// Using React components directly for icons.

const placeholderVideo = "https://www.youtube.com/embed/dQw4w9WgXcQ"; // A classic placeholder

export const lmsData = {
  grades: [
    { id: 'g7', name: 'Grade 7', icon: FaBook },
    { id: 'g8', name: 'Grade 8', icon: FaLandmark },
    { id: 'g9', name: 'Grade 9', icon: FaMicroscope },
  ],
  subjects: {
    g7: [
      { id: 's7-math', name: 'Mathematics', icon: FaCalculator },
      { id: 's7-science', name: 'Science', icon: FaFlask },
      { id: 's7-history', name: 'History', icon: FaGlobe },
    ],
    g8: [
      { id: 's8-math', name: 'Advanced Maths', icon: FaCalculator },
      { id: 's8-science', name: 'Integrated Science', icon: FaMicroscope },
      { id: 's8-geography', name: 'Geography', icon: FaGlobe },
    ],
    g9: [
      { id: 's9-geometry', name: 'Geometry', icon: FaPencilRuler },
    ],
  },
  chapters: {
    's7-math': [
      { id: 'c7-m1', name: 'Chapter 1: Integers' },
      { id: 'c7-m2', name: 'Chapter 2: Fractions and Decimals' },
      { id: 'c7-m3', name: 'Chapter 3: Simple Equations' },
    ],
    's7-science': [
      { id: 'c7-s1', name: 'Chapter 1: Nutrition in Plants' },
      { id: 'c7-s2', name: 'Chapter 2: Heat' },
    ],
    's7-history': [
      { id: 'c7-h1', name: 'Chapter 1: The Mughal Empire' },
      { id: 'c7-h2', name: 'Chapter 2: Rulers and Buildings' },
    ],
    's8-math': [
      { id: 'c8-m1', name: 'Chapter 1: Rational Numbers' },
      { id: 'c8-m2', name: 'Chapter 2: Linear Equations' },
    ],
    's8-science': [
      { id: 'c8-s1', name: 'Chapter 1: Cell Structure' },
      { id: 'c8-s2', name: 'Chapter 2: Microorganisms' },
      { id: 'c8-s3', name: 'Chapter 3: Reproduction in Animals' },
    ],
    's8-geography': [
        { id: 'c8-g1', name: 'Chapter 1: Resources' },
    ],
    's9-geometry': [
        { id: 'c9-geo1', name: 'Chapter 1: Lines and Angles' },
    ],
  },
  topics: {
    'c7-m1': [
      { id: 't7-m1-1', name: 'Properties of Integers', video: placeholderVideo, pdf: '/notes/t1.pdf' },
      { id: 't7-m1-2', name: 'Multiplication and Division', video: placeholderVideo, pdf: '/notes/t2.pdf' },
    ],
    'c7-m2': [
      { id: 't7-m2-1', name: 'How to Multiply Fractions', video: placeholderVideo, pdf: '/notes/t3.pdf' },
    ],
    'c7-m3': [
      { id: 't7-m3-1', name: 'Solving One-Step Equations', video: placeholderVideo, pdf: '/notes/t4.pdf' },
    ],
    'c7-s1': [
      { id: 't7-s1-1', name: 'Modes of Nutrition', video: placeholderVideo, pdf: '/notes/t5.pdf' },
      { id: 't7-s1-2', name: 'Photosynthesis', video: placeholderVideo, pdf: '/notes/t6.pdf' },
    ],
    'c7-s2': [
      { id: 't7-s2-1', name: 'Measuring Temperature', video: placeholderVideo, pdf: '/notes/t7.pdf' },
    ],
    'c7-h1': [
        { id: 't7-h1-1', name: 'Babur and Humayun', video: placeholderVideo, pdf: '/notes/t8.pdf' },
    ],
    'c7-h2': [
        { id: 't7-h2-1', name: 'The Taj Mahal', video: placeholderVideo, pdf: '/notes/t9.pdf' },
    ],
    'c8-m1': [
        { id: 't8-m1-1', name: 'Properties of Rational Numbers', video: placeholderVideo, pdf: '/notes/t10.pdf' },
    ],
    'c8-m2': [
        { id: 't8-m2-1', name: 'Variables on Both Sides', video: placeholderVideo, pdf: '/notes/t11.pdf' },
    ],
    'c8-s1': [
        { id: 't8-s1-1', name: 'The Nucleus', video: placeholderVideo, pdf: '/notes/t12.pdf' },
    ],
    'c8-s2': [
        { id: 't8-s2-1', name: 'Viruses vs Bacteria', video: placeholderVideo, pdf: '/notes/t13.pdf' },
        { id: 't8-s2-2', name: 'Food Preservation', video: placeholderVideo, pdf: '/notes/t14.pdf' },
    ],
    'c8-s3': [
        { id: 't8-s3-1', name: 'Modes of Reproduction', video: placeholderVideo, pdf: '/notes/t15.pdf' },
    ],
    'c8-g1': [
        { id: 't8-g1-1', name: 'Types of Resources', video: placeholderVideo, pdf: '/notes/t16.pdf' },
    ],
    'c9-geo1': [
        { id: 't9-geo1-1', name: 'Understanding Angles', video: placeholderVideo, pdf: '/notes/t17.pdf' },
    ]
  },
};
