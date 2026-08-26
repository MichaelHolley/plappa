<script lang="ts">
	import { cn } from '$lib/utils';
	import type { SpellingChallenge } from '$lib/types';

	interface Props extends SpellingChallenge {
		chosen?: string;
		onchoose: (option: string) => void;
	}

	const { prompt, options, chosen, onchoose }: Props = $props();

	// Locked in on click so a double-click cannot answer twice before `chosen` arrives.
	let picked = $state<string | undefined>(undefined);

	const selected = $derived(chosen ?? picked);
	const answered = $derived(selected !== undefined);

	function choose(option: string) {
		if (answered) return;
		picked = option;
		onchoose(option);
	}
</script>

<div
	class="my-1 rounded-r-md border-l-4 border-sky-400 bg-white px-3 pb-2 text-sm dark:bg-zinc-900"
>
	<div class="mb-1">
		<span class="text-[8px] font-medium tracking-widest text-sky-500 uppercase dark:text-sky-400">
			Spelling check
		</span>
	</div>

	<p class="mb-2 text-zinc-800 dark:text-zinc-100">{prompt}</p>

	<div class="flex flex-col gap-1.5">
		{#each options as option, index (index)}
			<button
				type="button"
				disabled={answered}
				onclick={() => choose(option)}
				class={cn(
					'rounded-md border border-zinc-200 px-2.5 py-1.5 text-left transition-colors dark:border-zinc-700',
					!answered && 'hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950',
					answered && selected === option && 'border-sky-400 bg-sky-50 font-medium dark:bg-sky-950',
					answered && selected !== option && 'opacity-50'
				)}
			>
				{option}
			</button>
		{/each}
	</div>
</div>
