import * as tf from "@tensorflow/tfjs";

/**
 * Preprocess an image file for the MobileNetV2 model
 * @param file The image file to preprocess
 * @returns Promise that resolves to a preprocessed tensor
 */
export async function preprocessImage(file: File): Promise<tf.Tensor> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const img = new Image();
        img.onload = () => {
          // Create a canvas to resize the image
          const canvas = document.createElement("canvas");
          canvas.width = 224;
          canvas.height = 224;
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            reject(new Error("Failed to get canvas context"));
            return;
          }

          // Draw and resize image to 224x224
          ctx.drawImage(img, 0, 0, 224, 224);

          // Convert to tensor
          const tensor = tf.browser.fromPixels(canvas);

          // Normalize to [-1, 1] range (MobileNetV2 preprocessing)
          // Formula: (pixel / 127.5) - 1
          const normalized = tensor.toFloat().div(127.5).sub(1);

          // Add batch dimension [1, 224, 224, 3]
          const batched = normalized.expandDims(0);

          // Clean up intermediate tensors
          tensor.dispose();
          normalized.dispose();

          resolve(batched);
        };

        img.onerror = () => {
          reject(new Error("Failed to load image"));
        };

        img.src = e.target?.result as string;
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Get predictions from the model
 * @param model The loaded TensorFlow.js model
 * @param inputTensor The preprocessed input tensor
 * @returns Promise that resolves to predictions array
 */
export async function getPredictions(
  model: tf.GraphModel,
  inputTensor: tf.Tensor,
): Promise<number[]> {
  // Run prediction
  const predictions = model.predict(inputTensor) as tf.Tensor;

  // Get the data as array
  const data = await predictions.data();

  // Clean up tensors
  predictions.dispose();

  return Array.from(data);
}
