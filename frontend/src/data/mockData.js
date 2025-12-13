import React from 'react';
import { iconMap } from '../utils/iconMap'; // Import shared icon map
// Import raw data from the backend data source
import { lmsData as rawLmsData } from '../../../backend/lmsData.js'; // Adjust path as necessary


// Function to replace icon string names with actual React components
const mapIconsToComponents = (data) => {
  const mappedData = JSON.parse(JSON.stringify(data)); // Deep copy to avoid modifying raw data

  // Map icons for grades
  mappedData.grades = mappedData.grades.map(grade => ({
    ...grade,
    icon: iconMap[grade.icon] || iconMap.FaBook, // Default to FaBook if icon not found
  }));

  // Map icons for subjects
  for (const gradeId in mappedData.subjects) {
    mappedData.subjects[gradeId] = mappedData.subjects[gradeId].map(subject => ({
      ...subject,
      icon: iconMap[subject.icon] || iconMap.FaBook,
    }));
  }
  return mappedData;
};

export const lmsData = mapIconsToComponents(rawLmsData);