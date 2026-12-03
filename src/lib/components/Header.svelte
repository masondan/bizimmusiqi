<script>
	import Icon from './Icon.svelte';
	import { library, PLAYLISTS } from '../library.svelte.js';

	let menuOpen = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let selectorEl = $state();
	/** @type {HTMLInputElement | undefined} */
	let searchInputEl = $state();

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	/** @param {string} id */
	function choosePlaylist(id) {
		library.selectPlaylist(id);
		menuOpen = false;
	}

	function openSearch() {
		library.openSearch();
		// Focus after the input mounts.
		queueMicrotask(() => searchInputEl?.focus());
	}

	function closeSearch() {
		library.closeSearch();
	}

	function handleWindowClick(/** @type {MouseEvent} */ event) {
		if (!menuOpen) return;
		if (selectorEl && event.target instanceof Node && !selectorEl.contains(event.target)) {
			menuOpen = false;
		}
	}

	function handleKeydown(/** @type {KeyboardEvent} */ event) {
		if (event.key === 'Escape') {
			menuOpen = false;
			if (library.searchOpen) closeSearch();
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<header class="header">
	{#if !library.searchOpen}
		<span class="logo-wrap">
			<img class="logo" src="/logo-bizim-256.png" alt="Bizim Musiqi" />
		</span>
	{/if}

	<div class="right" class:searching={library.searchOpen}>
		{#if library.searchOpen}
			<div class="search-field">
				<Icon name="icon-search" size={18} />
				<input
					bind:this={searchInputEl}
					type="search"
					placeholder="Search title or artist"
					value={library.searchQuery}
					oninput={(e) => library.setSearchQuery(e.currentTarget.value)}
				/>
				<button class="icon-btn" aria-label="Close search" onclick={closeSearch}>
					<Icon name="icon-close" size={18} />
				</button>
			</div>
		{:else}
			<div class="selector" bind:this={selectorEl}>
				<button class="selector-btn" onclick={toggleMenu} aria-expanded={menuOpen}>
					<Icon name={library.selectedPlaylist.icon} size={18} />
					{#if library.selectedPlaylistId === 'all'}
						<span class="selector-label">{library.selectedPlaylist.shortLabel}</span>
					{/if}
					<Icon name="icon-chevron-down" size={16} />
				</button>

				{#if menuOpen}
					<div class="menu">
						{#each PLAYLISTS as playlist (playlist.id)}
							<button
								class="menu-item"
								class:selected={playlist.id === library.selectedPlaylistId}
								onclick={() => choosePlaylist(playlist.id)}
							>
								<Icon name={playlist.icon} size={18} />
								<span>{playlist.title}</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<button class="icon-btn search-toggle" aria-label="Search" onclick={openSearch}>
				<Icon name="icon-search" size={22} />
			</button>
		{/if}
	</div>
</header>

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 30;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		height: 52px;
		padding: 0 0.75rem;
		background: var(--bg);
		color: var(--text);
	}

	.logo-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		overflow: hidden;
	}

	.logo {
		display: block;
		width: 82%;
		height: 82%;
		object-fit: contain;
	}

	.right {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.right.searching {
		flex: 1;
		min-width: 0;
	}

	.search-field {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		width: 100%;
		padding: 0.3rem 0.6rem;
		background: var(--row);
		border-radius: 999px;
		color: var(--text);
	}

	.search-field input {
		flex: 1;
		min-width: 0;
		border: none;
		background: transparent;
		font-size: 0.9rem;
		color: var(--text);
		outline: none;
	}

	.search-field input::placeholder {
		color: var(--text-muted);
	}

	.search-field .icon-btn {
		width: 28px;
		height: 28px;
	}

	.selector {
		position: relative;
	}

	.selector-btn {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.6rem;
		background: var(--row);
		color: var(--text);
		border: none;
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 600;
		line-height: 1;
	}

	.selector-label {
		white-space: nowrap;
	}

	.icon-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		background: transparent;
		color: var(--text);
		border: none;
		border-radius: 50%;
	}

	.search-toggle {
		width: 44px;
		height: 44px;
	}

	.icon-btn:disabled {
		opacity: 0.5;
	}

	.menu {
		position: absolute;
		top: calc(100% + 0.4rem);
		right: 0;
		min-width: 220px;
		background: var(--surface);
		color: var(--navy);
		border-radius: 10px;
		box-shadow: 0 8px 24px rgba(11, 11, 96, 0.35);
		overflow: hidden;
		z-index: 40;
	}

	.menu-item {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		width: 100%;
		padding: 0.6rem 0.8rem;
		background: transparent;
		color: var(--navy);
		border: none;
		text-align: left;
		font-size: 0.9rem;
	}

	.menu-item.selected {
		background: var(--row);
		font-weight: 600;
	}
</style>
