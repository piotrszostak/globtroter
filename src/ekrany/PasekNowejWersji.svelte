<script lang="ts">
  let { onOdswiez }: { onOdswiez: () => void } = $props();
</script>

<div class="pasek" role="status">
  <span>Jest nowa wersja</span>
  <button type="button" onclick={onOdswiez}>Odśwież</button>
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
    background: var(--panel);
    color: var(--tekst);
    font: 500 14px var(--font-tekst);
    box-shadow: 0 4px 16px rgb(22 38 47 / 0.18);
  }

  button {
    min-block-size: 44px;
    padding-inline: 18px;
    border: 0;
    border-radius: 22px;
    background: var(--granat);
    color: #fff;
    font: 600 14px var(--font-tekst);
    cursor: pointer;
  }
</style>
