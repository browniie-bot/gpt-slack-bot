import OpenAI from 'openai';
import { Lang } from '../../models/language.model';
import { getMessageContent, getOpenAiPayload } from '@utils/openai.utils';
import { systemPrompts } from '@constants/messages/system.prompts';
import { checkTokenLimit } from '@utils/tokenizer.utils';

class OpenAIClient {
  private static instance: OpenAIClient;

  constructor(private api: OpenAI) { }

  async gptRequest(input: string, prompt: string, context: any) {
    const payload = getOpenAiPayload(input, prompt);

    checkTokenLimit(payload, context);

    const result = await this.api.chat.completions.create({
      model: process.env.OPENAI_CHAT_MODEL || 'gpt-3.5-turbo-16k',
      messages: payload
    });

    return getMessageContent(result);
  }

  async summarizeThread(messageChat: string, context: any, lang: Lang) {
    return await this.gptRequest(messageChat, systemPrompts.summarize + lang, context);
  }

  async generateMessageIdea(idea: string, context: any) {
    return await this.gptRequest(idea, systemPrompts.say, context);
  }

  async askGpt(question: string, context: any) {
    return await this.gptRequest(question, systemPrompts.hi, context);
  }

  public static build() {
    if (!this.instance) {
      this.instance = this.init();
    }

    return this.instance;
  }

  private static init(): OpenAIClient {
    const openAIApi = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    return new OpenAIClient(openAIApi);
  }
}

export const openai = OpenAIClient.build();
