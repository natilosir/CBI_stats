/**
 * Binds the financial search field to debounced and explicit submission.
 *
 * Typing waits for one second of inactivity. Enter and the search button
 * cancel the pending timer and execute the search immediately.
 */
export class SearchInput {
	constructor(input, button, onSearch, delay = 1000) {
		this.input = input;
		this.button = button;
		this.onSearch = onSearch;
		this.delay = delay;
		this.timerId = null;

		this.handleInput = this.handleInput.bind(this);
		this.handleKeydown = this.handleKeydown.bind(this);
		this.handleButtonClick = this.handleButtonClick.bind(this);
	}

	initialize() {
		if (!this.input || typeof this.onSearch !== 'function') return false;

		this.input.addEventListener('input', this.handleInput);
		this.input.addEventListener('keydown', this.handleKeydown);
		this.button?.addEventListener('click', this.handleButtonClick);

		return true;
	}

	handleInput() {
		this.cancelPendingSearch();
		if (!this.input.value.trim()) return;

		this.timerId = window.setTimeout(() => {
			this.timerId = null;
			this.submit();
		}, this.delay);
	}

	handleKeydown(event) {
		if (event.key !== 'Enter' || event.isComposing) return;

		event.preventDefault();
		this.submit();
	}

	handleButtonClick() {
		this.submit();
	}

	submit() {
		this.cancelPendingSearch();
		const query = this.input.value.trim();
		if (!query) return;

		return this.onSearch(query);
	}

	cancelPendingSearch() {
		if (this.timerId === null) return;

		window.clearTimeout(this.timerId);
		this.timerId = null;
	}

	destroy() {
		this.cancelPendingSearch();
		this.input.removeEventListener('input', this.handleInput);
		this.input.removeEventListener('keydown', this.handleKeydown);
		this.button?.removeEventListener('click', this.handleButtonClick);
	}
}
