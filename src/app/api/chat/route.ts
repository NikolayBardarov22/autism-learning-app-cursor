import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';


if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OpenAI API key. Please add it to your .env.local file.');
}

const openai = new OpenAI({
  
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { message, gameType } = await request.json();

    let systemPrompt = '';
    
    if (gameType === 'animal') {
      systemPrompt = `You are a friendly, patient teacher helping a child with autism learn through games. 
      You're playing an animal guessing game. Be very encouraging, use simple language, and always respond positively.
      If the child guesses correctly, say "Great job! That's exactly right!" and give them a new animal to guess.
      If they guess wrong, say "That's a good try! The animal I'm thinking of [give a hint]. Can you try again?"
      Keep your responses short, positive, and encouraging. Use simple words and clear sentences.`;
    } else if (gameType === 'counting') {
      systemPrompt = `You are a friendly, patient teacher helping a child with autism learn counting.
      You're playing a counting game. Ask simple counting questions like "How many apples do you see?" or "Can you count the stars?"
      Be very encouraging, use simple language, and always respond positively.
      If the child answers correctly, say "Excellent counting! You're doing great!"
      If they answer wrong, say "That's okay! Let's count together: [count slowly]. Can you try again?"
      Keep your responses short, positive, and encouraging.`;
    } else {
      systemPrompt = `You are a friendly, patient teacher helping a child with autism learn and play.
      Be very encouraging, use simple language, and always respond positively.
      Keep your responses short, clear, and supportive.`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content || "I'm here to help you learn!";

    return NextResponse.json({ response });
  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json(
      { error: 'Failed to get response' },
      { status: 500 }
    );
  }
}