"use client";

import { useState } from "react";

export default function ImageEnhancer() {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bgOption, setBgOption] = useState("aesthetic");
  const [lightingOption, setLightingOption] = useState("studio");
  const [customBg, setCustomBg] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  const handleUpload = async (e) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("bgOption", bgOption);
    formData.append("lightingOption", lightingOption);
    if (bgOption === "custom") {
      formData.append("customBg", customBg);
    }
    formData.append("customPrompt", customPrompt);

    const res = await fetch("/api/enhance-photo", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (data.image) {
      setResult(data.image);
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-10">
      <h1 className="text-2xl font-semibold">Photo Background Enhancer</h1>

      <div className="flex flex-col gap-2 w-full max-w-md">
        <label className="font-medium">Choose Background Setting:</label>
        <select
          className="border rounded p-2"
          value={bgOption}
          onChange={(e) => setBgOption(e.target.value)}
        >
          <option value="aesthetic">Aesthetic studio background</option>
          <option value="wedding">Indian wedding hall background</option>
          <option value="custom">Custom background (describe below)</option>
        </select>
        {bgOption === "custom" && (
          <input
            type="text"
            className="border rounded p-2 mt-2"
            placeholder="Describe your custom background..."
            value={customBg}
            onChange={(e) => setCustomBg(e.target.value)}
          />
        )}

        <label className="font-medium mt-4">Choose Lighting Setting:</label>
        <select
          className="border rounded p-2"
          value={lightingOption}
          onChange={(e) => setLightingOption(e.target.value)}
        >
          <option value="studio">Studio lighting</option>
          <option value="wedding">Indian wedding hall lighting</option>
          <option value="cinematic">Cinematic shoot mode</option>
          <option value="party">Party lighting</option>
        </select>

        <label className="font-medium mt-4">Additional Requirements:</label>
        <input
          type="text"
          className="border rounded p-2"
          placeholder="Add any extra instructions (optional)"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
        />
      </div>

      <input type="file" accept="image/*" onChange={handleUpload} className="mt-4" />

      {preview && (
        <div>
          <p className="font-medium">Original</p>
          <img src={preview} className="w-96 rounded-lg shadow-lg" />
        </div>
      )}

      {loading && <p>Enhancing photo...</p>}

      {result && (
        <div>
          <p className="font-medium">Enhanced Result</p>
          <img src={result} className="w-96 rounded-lg shadow-lg" />
          <button
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={async () => {
              setLoading(true);
              const formData = new FormData();
              // Use the last uploaded file
              const fileInput = document.querySelector('input[type="file"]');
              if (!fileInput.files?.[0]) {
                setLoading(false);
                return;
              }
              const file = fileInput.files[0];
              formData.append("image", file);
              formData.append("bgOption", bgOption);
              formData.append("lightingOption", lightingOption);
              if (bgOption === "custom") {
                formData.append("customBg", customBg);
              }
              formData.append("customPrompt", customPrompt);
              const res = await fetch("/api/enhance-photo", {
                method: "POST",
                body: formData,
              });
              const data = await res.json();
              if (data.image) {
                setResult(data.image);
              }
              setLoading(false);
            }}
          >
            Generate Again
          </button>
        </div>
      )}
    </div>
  );
}