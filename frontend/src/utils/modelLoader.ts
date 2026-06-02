import * as tf from "@tensorflow/tfjs";

let modelInstance: tf.GraphModel | null = null;
let modelLoadingPromise: Promise<tf.GraphModel> | null = null;

/**
 * Load the TensorFlow.js model (singleton pattern)
 * @returns Promise that resolves to the loaded model
 */
export async function loadModel(): Promise<tf.GraphModel> {
  // If model is already loaded, return it
  if (modelInstance) {
    return modelInstance;
  }

  // If model is currently loading, wait for it
  if (modelLoadingPromise) {
    return modelLoadingPromise;
  }

  // Start loading the model
  modelLoadingPromise = (async () => {
    try {
      console.log("Loading TensorFlow.js model...");

      // Load the model from the public directory
      const model = await tf.loadGraphModel("/tfjs_model/model.json");

      console.log("Model loaded successfully!");
      modelInstance = model;

      return model;
    } catch (error) {
      console.error("Failed to load model:", error);
      modelLoadingPromise = null; // Reset so we can retry
      throw new Error("Failed to load disease detection model");
    }
  })();

  return modelLoadingPromise;
}

/**
 * Check if the model is loaded
 * @returns boolean indicating if model is ready
 */
export function isModelLoaded(): boolean {
  return modelInstance !== null;
}

/**
 * Get the loaded model instance
 * @returns The model instance or null if not loaded
 */
export function getModel(): tf.GraphModel | null {
  return modelInstance;
}
