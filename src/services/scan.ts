import * as BarcodeScanner from 'expo-barcode-scanner';
import * as Speech from 'expo-speech';
import * as Camera from 'expo-camera';
import { callGroqAI } from './groq';

/**
 * Scan barcode using device camera
 * @returns {Promise<string | null>} Barcode value or null if cancelled
 */
export const scanBarcode = async (): Promise<string | null> => {
  try {
    // Request camera permissions
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Camera permission not granted');
      return null;
    }

    const { type, data } = await BarcodeScanner.scanBarcodeAsync();
    
    if (type === 'success' && data) {
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error scanning barcode:', error);
    return null;
  }
};

/**
 * Convert voice to text using device speech recognition
 * @returns {Promise<string | null>} Transcribed text or null if cancelled/error
 */
export const voiceToText = async (): Promise<string | null> => {
  try {
    // Check if speech recognition is available
    if (!Speech.isAvailable()) {
      console.warn('Speech recognition not available');
      return null;
    }

    // Request microphone permissions
    const { status } = await Speech.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Microphone permission not granted');
      return null;
    }

    const { result } = await Speech.recognizeAsync();
    
    if (result) {
      return result.trim();
    }
    
    return null;
  } catch (error) {
    console.error('Error with voice to text:', error);
    return null;
  }
};

/**
 * Use Groq vision model to identify item from photo
 * @param {Uri} imageUri - Local file URI of the photo
 * @returns {Promise<string | null>} Identified item name or null
 */
export const photoToItem = async (imageUri: string): Promise<string | null> => {
  try {
    // This uses Groq vision model if API key is available
    // Fallback to manual entry if no API key
    const isAvailable = await callGroqAI('', '', []); // Test if Groq is available
    
    // Note: In a real implementation, we'd send the image to Groq's vision API
    // For now, we'll return null and let the user enter manually
    console.log('Photo-to-item feature requires Groq vision API integration');
    return null;
  } catch (error) {
    console.error('Error processing photo:', error);
    return null;
  }
};