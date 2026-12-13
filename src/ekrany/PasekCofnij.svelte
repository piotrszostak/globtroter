<script lang="ts">
  let { tekst, onCofnij }: { tekst: string; onCofnij: () => void } = $props();
</script>

<div class="pasek" role="status">
  <span>{tekst}</span>
  <button type="button" onclick={onCofnij}>Cofnij</button>
</div>

<style>
  .pasek {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-block: 4px;
    padding-inline: 16px 4px;
    border-radius: 26px;
    background: var(--granat);
    color: #fff;
    font: 500 14px var(--font-tekst);
    box-shadow: 0 4px 16px rgb(22 38 47 / 0.18);
  }

  button {
    min-block-size: 44px;
    padding-inline: 18px;
    border: 0;
    border-radius: 22px;
    background: transparent;
    color: var(--akcent);
    font: 600 14px var(--font-tekst);
    cursor: pointer;
  }
</style>
