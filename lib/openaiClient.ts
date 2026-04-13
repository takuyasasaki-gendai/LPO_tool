import OpenAI from 'openai';
import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import os from 'os';

interface GensparKConfig {
  openai?: {
    api_key?: string;
    base_url?: string;
  };
}

function getOpenAIConfig() {
  const configPath = path.join(os.homedir(), '.genspark_llm.yaml');
  let config: GensparKConfig = {};

  if (fs.existsSync(configPath)) {
    const fileContents = fs.readFileSync(configPath, 'utf8');
    config = yaml.load(fileContents) as GensparKConfig;
  }

  const apiKey = config?.openai?.api_key || process.env.OPENAI_API_KEY || '';
  const baseURL = config?.openai?.base_url || process.env.OPENAI_BASE_URL || '';

  return { apiKey, baseURL };
}

export function createOpenAIClient(): OpenAI {
  const { apiKey, baseURL } = getOpenAIConfig();
  return new OpenAI({
    apiKey,
    baseURL: baseURL || undefined,
  });
}

export async function generateAnalysis(prompt: string, systemPrompt: string): Promise<string> {
  const client = createOpenAIClient();

  const completion = await client.chat.completions.create({
    model: 'gpt-5',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 4000,
  });

  return completion.choices[0]?.message?.content || '';
}
