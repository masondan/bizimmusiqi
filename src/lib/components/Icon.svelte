<script>
	// Inline SVG icon renderer. Imports every icon as raw markup at build time
	// so the SVGs inherit `currentColor` and need no extra network request.
	//
	// All of the owner-supplied icons already use `fill="currentColor"` (or
	// `stroke="currentColor"` for icon-sort), so no normalisation is required,
	// but the glob below is the single place to patch that if a future icon
	// ships with a hard-coded fill.

	/** @type {{ name: string, size?: number, class?: string }} */
	let { name, size = 24, class: className = '' } = $props();

	const modules = import.meta.glob('../icons/*.svg', { eager: true, query: '?raw', import: 'default' });

	function markupFor(iconName) {
		const path = `../icons/${iconName}.svg`;
		const raw = modules[path];
		if (!raw) {
			console.warn(`Icon "${iconName}" not found at ${path}`);
			return '';
		}
		return raw;
	}
</script>

<span
	class="icon {className}"
	style="width: {size}px; height: {size}px;"
	aria-hidden="true"
>
	{@html markupFor(name)}
</span>

<style>
	.icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		color: inherit;
	}

	.icon :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}
</style>
