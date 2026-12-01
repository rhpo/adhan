<script lang="ts">
  import { page } from "$app/state";
</script>

<main dir="rtl">
  <div class="card">
    <h1>حدث خطأ أثناء تحميل الصفحة</h1>
    <p>{page.error?.message ?? "خطأ غير متوقع"}</p>
  </div>
</main>

<style>
  main {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f1218;
    color: #f8fafc;
    padding: 1.5rem;
    text-align: center;
  }

  .card {
    padding: 2rem;
    border-radius: 0.6rem;
    background: rgba(248, 113, 113, 0.14);
    border: 1px solid rgba(248, 113, 113, 0.55);
    max-width: min(90vw, 560px);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  p {
    font-size: 1.15rem;
    opacity: 0.9;
  }
</style>
