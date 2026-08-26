import { OPENROUTER_API_KEY, OPENROUTER_MODEL_NAME } from '$env/static/private';
import { requireAuth } from '$lib/auth-validation.js';
import { createChatTools } from '$lib/server/ai-tools';
import { getChatMessages, updateChatMessages } from '$lib/server/chat.service';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { error } from '@sveltejs/kit';
import {
	convertToModelMessages,
	createIdGenerator,
	createUIMessageStreamResponse,
	isStepCount,
	streamText,
	toUIMessageStream,
	type UIMessage
} from 'ai';
import { buildSystemPrompt } from './system-prompt';

const openrouter = createOpenRouter({ apiKey: OPENROUTER_API_KEY });

export async function POST({ request }) {
	const user = await requireAuth();

	const { id: chatId, message }: { id: string; message: UIMessage } = await request.json();

	const existing = await getChatMessages(chatId, user.id);

	if (!existing) error(404, 'Chat not found');

	// Answering a client-side tool call resubmits the persisted assistant message
	// with its output attached, so replace it instead of appending a duplicate.
	const history = existing.messages;
	const messages: UIMessage[] =
		history.at(-1)?.id === message.id ? [...history.slice(0, -1), message] : [...history, message];

	const tools = createChatTools(chatId, user.id);

	const result = streamText({
		model: openrouter.chat(OPENROUTER_MODEL_NAME),
		instructions: buildSystemPrompt({ targetLanguage: existing.targetLanguage }),
		messages: await convertToModelMessages(messages),
		tools,
		stopWhen: isStepCount(5)
	});

	result.consumeStream();

	return createUIMessageStreamResponse({
		stream: toUIMessageStream({
			stream: result.stream,
			originalMessages: messages,
			generateMessageId: createIdGenerator({ prefix: 'msg', size: 16 }),
			async onEnd({ messages }) {
				await updateChatMessages(chatId, user.id, messages);
			}
		})
	});
}
