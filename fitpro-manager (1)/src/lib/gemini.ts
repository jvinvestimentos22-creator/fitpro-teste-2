import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateWorkoutSuggestion(studentData: any) {
  const prompt = `
    Você é um Personal Trainer especialista. 
    Gere uma sugestão de treino para um aluno com os seguintes dados:
    Nome: ${studentData.name}
    Objetivo: ${studentData.goal}
    Idade: ${studentData.age}
    Peso: ${studentData.weight}kg
    Altura: ${studentData.height}cm
    Última avaliação: IMC ${studentData.imc}, % Gordura ${studentData.bodyFat}%

    O treino deve ser dividido em A, B e C.
    Para cada exercício, inclua: nome, séries, repetições, carga sugerida e observações.
    Retorne o resultado em formato JSON estruturado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            workouts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  division: { type: Type.STRING, description: "A, B, or C" },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.STRING },
                        reps: { type: Type.STRING },
                        load: { type: Type.STRING },
                        notes: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating workout:", error);
    return null;
  }
}
