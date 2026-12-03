<script>
	import Header from '#lib/components/Header.svelte';
	import Stage from '#lib/components/Stage.svelte';
	import FilterStrip from '#lib/components/FilterStrip.svelte';
	import TrackList from '#lib/components/TrackList.svelte';
	import { player } from '#lib/player.svelte.js';
</script>

<Header />
<Stage />
<div class="page-content" class:has-transport={player.current}>
	<FilterStrip />
	<TrackList />
</div>

<style>
	.page-content.has-transport {
		padding-bottom: 76px;
	}
</style>
