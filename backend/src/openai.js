import OpenAI from 'openai';
import { env, hasOpenAI } from './env.js';

let _client = null;
export const openai = () => {
  if (!hasOpenAI()) return null;
  if (!_client) {
    _client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return _client;
};
