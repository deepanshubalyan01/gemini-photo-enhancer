import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "nodejs";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const formData = await req.formData();

    const file = formData.get("image");
    const bgOption = formData.get("bgOption");
    const lightingOption = formData.get("lightingOption");
    const customPrompt = formData.get("customPrompt");

    if (!file) {
      return NextResponse.json({ error: "No image uploaded" }, { status: 400 });
    }

    // Compose background and lighting requirements
    let styleRequirements = "";
    if (bgOption === "aesthetic") {
      styleRequirements += `- Make background aesthetic\n`;
    } else if (bgOption === "wedding") {
      styleRequirements += `- Indian wedding hall background\n`;
    } else if (bgOption === "custom") {
      styleRequirements += `- Custom background\n`;
    }

    if (lightingOption === "studio") {
      styleRequirements += `- Studio lighting\n`;
    } else if (lightingOption === "wedding") {
      styleRequirements += `- Indian wedding hall lighting\n- Warm golden ambient light\n`;
    } else if (lightingOption === "cinematic") {
      styleRequirements += `- Cinematic shoot mode lighting\n`;
    } else if (lightingOption === "party") {
      styleRequirements += `- Party lighting\n`;
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-image",
    });

    const prompt = `You are a professional photo editor.\n\nTASK:\n- Keep the person EXACTLY same\n- Do NOT change face, body shape, pose, or clothing\n- Only modify the background and lighting\n\nSTYLE REQUIREMENTS:\n${styleRequirements}- Soft shadows\n- DSLR quality\n- Realistic output\n\nReturn a photorealistic edited image.\n${customPrompt ? "\n" + customPrompt : ""}`;

    console.info("Enhancement prompt:", prompt);
   

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64,
          mimeType: file.type,
        },
      },
      prompt,
    ]);

    const response = await result.response;
    const editedImage = response.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData
    );

    if (!editedImage?.inlineData?.data) {
      return NextResponse.json(
        { error: "Image generation failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      image: `data:${editedImage.inlineData.mimeType};base64,${editedImage.inlineData.data}`,
    });

  } catch (error) {
    console.error("Enhance API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}