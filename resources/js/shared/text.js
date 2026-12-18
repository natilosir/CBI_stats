/**
 * Text formatting utilities shared by table and chart UI components.
 */
export const MAX_CELL_DISPLAY_LENGTH = 50;

export function truncateCellText(value) {
	const characters = Array.from(String(value ?? ''));
	if (characters.length <= MAX_CELL_DISPLAY_LENGTH) return characters.join('');
	return `${characters.slice(0, MAX_CELL_DISPLAY_LENGTH - 1).join('')}…`;
}
