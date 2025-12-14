import { GoogleGenerativeAI } from "npm:@google/generative-ai@0.2.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { ingredients, language } = await req.json();

    if (!ingredients || !language) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    const genAI = new GoogleGenerativeAI("AIzaSyAbT84OsZXcsNfc8Go3iaXHaep-jjgL3vc");
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 4096,
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE",
        },
      ],
    });

    const prompt = `Create a detailed recipe using ONLY these exact ingredients (no additional ingredients allowed): ${ingredients}. 
      Return the response in this exact JSON format and in ${language} language:
      {
        "title": "Recipe Name",
        "duration": "Total cooking time",
        "servings": "Number of servings",
        "difficulty": "Easy/Medium/Hard",
        "steps": ["Step 1 with detailed instructions", "Step 2...", "..."],
        "tips": ["Cooking tip 1", "Cooking tip 2"],
        "nutritionInfo": ["Nutrition fact 1", "Nutrition fact 2", "Nutrition fact 3"],
        "imageUrl": "https://images.unsplash.com/photo-[specific-food-image]",
        "youtubeLink": "URL to a relevant cooking video",
        "groceryLinks": ["BigBasket or Amazon Fresh links for ingredients"],
        "rating": "Average rating out of 5 with detailed explanation",
        "reviews": ["Detailed user review 1", "Detailed user review 2"],
        "leftoverRecipes": ["Detailed recipe suggestion 1 for leftover ingredients", "Detailed recipe suggestion 2"],
        "cookingProgress": ["Prep stage", "Cooking stage", "Final stage"]
      }`;

    const result = await model.generateContent([{ role: "user", parts: [{ text: prompt }] }]);
    const response = result.response;
    const text = response.text();

    return new Response(
      JSON.stringify({ result: text }),
      {
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "An error occurred" 
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  }
});