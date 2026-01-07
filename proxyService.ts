
import { GoogleGenAI } from "@google/genai";
import { ImageTask, MediaItemData, MediaType } from '../types';

/**
 * Process an image generation task using the Google GenAI SDK.
 * Follows the guidelines to use gemini-2.5-flash-image by default.
 */
export const processImageTask = async (task: ImageTask, _token: string, _baseUrl: string): Promise<MediaItemData> => {
    // Guidelines: Always use process.env.API_KEY and initialize GoogleGenAI inside the call.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Guidelines: Use 'gemini-2.5-flash-image' for general image generation tasks.
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    text: task.prompt,
                },
            ],
        },
        config: {
            imageConfig: {
                aspectRatio: task.aspectRatio,
            },
        },
    });

    // Guidelines: Iterate through all parts to find the image part (inlineData).
    let base64Data = '';
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
            if (part.inlineData) {
                base64Data = part.inlineData.data;
                break;
            }
        }
    }

    if (!base64Data) {
        throw new Error('No image data found in the model response.');
    }

    return {
        id: crypto.randomUUID(),
        type: MediaType.Image,
        prompt: task.prompt,
        url: `data:image/png;base64,${base64Data}`,
        base64: base64Data,
        createdAt: new Date().toISOString(),
        aspectRatio: task.aspectRatio,
        promptIndex: task.promptIndex,
    };
};
