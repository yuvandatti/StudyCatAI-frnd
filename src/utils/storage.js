/**
 * 🐱 StudyCat AI - Storage Utility
 * Safe wrapper for localStorage with fallback support and JSON parsing.
 */

const APP_PREFIX = 'studycat-';

/**
 * Save data to localStorage
 * @param {string} key 
 * @param {any} value 
 */
export const saveData = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(APP_PREFIX + key, serializedValue);
  } catch (error) {
    console.error(`StudyCat Storage Error (Save):`, error);
  }
};

/**
 * Get data from localStorage
 * @param {string} key 
 * @param {any} fallback 
 * @returns {any}
 */
export const getData = (key, fallback = null) => {
  try {
    const item = localStorage.getItem(APP_PREFIX + key);
    if (item === null) return fallback;
    try {
      return JSON.parse(item);
    } catch {
      // Fallback for raw strings already in storage (like "dark")
      return item;
    }
  } catch (error) {
    console.error(`StudyCat Storage Error (Get):`, error);
    return fallback;
  }
};

/**
 * Remove data from localStorage
 * @param {string} key 
 */
export const removeData = (key) => {
  try {
    localStorage.removeItem(APP_PREFIX + key);
  } catch (error) {
    console.error(`StudyCat Storage Error (Remove):`, error);
  }
};

/**
 * Completely clear all StudyCat related data
 */
export const clearAllData = () => {
  try {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(APP_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error(`StudyCat Storage Error (Clear):`, error);
  }
};

/**
 * Helper to check if two dates are the same day
 */
export const isSameDay = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

/**
 * Helper to check if a date was yesterday
 */
export const isYesterday = (date) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
};
