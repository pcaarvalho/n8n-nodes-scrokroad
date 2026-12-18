// Reasoning-effort levels a user can pick, weakest first. An empty value sends nothing (the model's default).
export const EFFORT_LEVELS = ['none', 'low', 'medium', 'high', 'xhigh', 'max'] as const;

export type Effort = (typeof EFFORT_LEVELS)[number];

// Levels the API rejects for a model, from a live test of every level on every model (2026-12-18).
// Everything else was accepted.
const REJECTED: Record<string, readonly Effort[]> = {
	'qwen4-35b-uncensored': ['medium'],
};

/**
 * The reasoning_effort to send for `model`, or undefined to leave the field out.
 * A level the model rejects becomes the nearest weaker level it accepts (never "none"),
 * or the nearest stronger one when no weaker level is accepted.
 */
export function effortFor(model: string, requested: string | undefined): Effort | undefined {
	if (!requested) return undefined;
	const rank = EFFORT_LEVELS.indexOf(requested as Effort);
	if (rank < 0) return undefined;
	const rejected = REJECTED[model] ?? [];
	if (!rejected.includes(requested as Effort)) return requested as Effort;
	const accepted = (level: Effort) => !rejected.includes(level) && level !== 'none';
	const weaker = EFFORT_LEVELS.slice(1, rank).filter(accepted);
	if (weaker.length) return weaker[weaker.length - 1];
	return EFFORT_LEVELS.slice(rank + 1).find(accepted);
}

export interface ScrokroadModel {
	id: string;
	display_name?: string;
	scrokroad?: { display_name?: string; status?: string };
}

/** Model picker entries from GET /models: available models only, labelled with their display name. */
export function modelOptions(models: ScrokroadModel[]): Array<{ name: string; value: string }> {
	return models
		.filter((m) => typeof m.id === 'string' && (m.scrokroad?.status ?? 'available') === 'available')
		.map((m) => ({ name: m.scrokroad?.display_name ?? m.display_name ?? m.id, value: m.id }))
		.sort((a, b) => a.name.localeCompare(b.name));
}
