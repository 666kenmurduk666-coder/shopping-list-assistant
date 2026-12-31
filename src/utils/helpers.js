import { v4 as uuidv4 } from 'uuid';

// Generate unique ID for lists
export const generateListId = () => {
  return `list_${uuidv4()}`;
};

// Generate unique ID for items
export const generateItemId = () => {
  return `item_${uuidv4()}`;
};

// Format date for display
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Format time for display
export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

// Check if list is complete (all items checked)
export const isListComplete = (items) => {
  if (!items || items.length === 0) return false;
  return items.every(item => item.checked);
};

// Get completion percentage
export const getCompletionPercentage = (items) => {
  if (!items || items.length === 0) return 0;
  const checked = items.filter(item => item.checked).length;
  return Math.round((checked / items.length) * 100);
};