import React, { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as cocossd from '@tensorflow-models/coco-ssd';
import { Camera, X } from 'lucide-react';
import { useRecipeStore } from '../store/recipeStore';

export const CameraScanner: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedItems, setDetectedItems] = useState<string[]>([]);
  const addToInventory = useRecipeStore((state) => state.addToInventory);

  const loadModel = useCallback(async () => {
    try {
      await tf.ready();
      const model = await cocossd.load();
      return model;
    } catch (error) {
      console.error('Error loading model:', error);
      return null;
    }
  }, []);

  const detectObjects = useCallback(async () => {
    if (!webcamRef.current) return;

    const model = await loadModel();
    if (!model) return;

    const video = webcamRef.current.video;
    if (!video) return;

    const predictions = await model.detect(video);
    const items = predictions.map((pred) => pred.class);
    setDetectedItems(items);
    items.forEach(addToInventory);
    setIsScanning(false);
  }, [addToInventory, loadModel]);

  return (
    <div className="relative">
      {isScanning ? (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center">
          <div className="relative bg-white rounded-lg p-4 max-w-lg w-full mx-4">
            <button
              onClick={() => setIsScanning(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full rounded-lg"
            />
            <button
              onClick={detectObjects}
              className="mt-4 w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Scan Ingredients
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsScanning(true)}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          <Camera size={20} />
          Scan Ingredients
        </button>
      )}

      {detectedItems.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-2">Detected Items:</h3>
          <div className="flex flex-wrap gap-2">
            {detectedItems.map((item, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};