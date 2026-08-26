<script lang="ts">
	import { Message, MessageContent, MessageResponse } from '$lib/components/ai-elements/message';
	import {
		ChatContainerContent,
		ChatContainerRoot
	} from '$lib/components/prompt-kit/chat-container';
	import ChatWelcome from './chat-welcome.svelte';
	import ChatTypingIndicator from './chat-typing-indicator.svelte';
	import CorrectionCard from './correction-card.svelte';
	import SpellingChallengeCard from './spelling-challenge-card.svelte';
	import type { Chat } from '@ai-sdk/svelte';
	import type { Correction, SpellingAnswer, SpellingChallenge } from '$lib/types';

	interface Props {
		messages: Chat['messages'];
		language: string;
		showTyping: boolean;
		onwelcomesend: (text: string) => void;
		onspellinganswer: (toolCallId: string, chosen: string) => void;
	}

	const { messages, language, showTyping, onwelcomesend, onspellinganswer }: Props = $props();
</script>

<ChatContainerRoot class="flex-1 flex-col">
	<ChatContainerContent class="space-y-4 pr-1">
		{#if messages.length === 0}
			<ChatWelcome {language} onsend={onwelcomesend} />
		{/if}
		{#each messages as message (message.id)}
			<Message from={message.role}>
				<MessageContent>
					{#each message.parts as msgPart, partIndex (partIndex)}
						{#if msgPart.type === 'text'}
							<MessageResponse
								content={msgPart.text}
								class="**:my-3 {message.role === 'user' ? '**:text-white' : ''}"
							/>
						{:else if msgPart.type === 'tool-addCorrection'}
							{@const toolPart = msgPart as { state: string; input?: Correction }}
							{#if (toolPart.state === 'input-available' || toolPart.state === 'output-available') && toolPart.input}
								<CorrectionCard
									original={toolPart.input.original}
									corrected={toolPart.input.corrected}
									explanation={toolPart.input.explanation}
									severity={toolPart.input.severity}
								/>
							{/if}
						{:else if msgPart.type === 'tool-askSpelling'}
							{@const toolPart = msgPart as {
								state: string;
								toolCallId: string;
								input?: SpellingChallenge;
								output?: SpellingAnswer;
							}}
							{#if (toolPart.state === 'input-available' || toolPart.state === 'output-available') && toolPart.input}
								<SpellingChallengeCard
									prompt={toolPart.input.prompt}
									options={toolPart.input.options}
									chosen={toolPart.output?.chosen}
									onchoose={(option) => onspellinganswer(toolPart.toolCallId, option)}
								/>
							{/if}
						{/if}
					{/each}
				</MessageContent>
			</Message>
		{/each}
		{#if showTyping}
			<Message from="assistant">
				<MessageContent>
					<ChatTypingIndicator />
				</MessageContent>
			</Message>
		{/if}
	</ChatContainerContent>
</ChatContainerRoot>
