import { saveArticle, unsaveArticle } from "@/lib/actions";

export function SaveButton({ articleId, saved }: { articleId: string; saved: boolean }) {
  if (saved) {
    return (
      <form
        action={async () => {
          "use server";
          await unsaveArticle(articleId);
        }}
      >
        <button
          type="submit"
          className="h-7 px-3 text-[12px] border border-accent text-accent rounded hover:opacity-80 transition-opacity duration-100"
        >
          Saved — remove
        </button>
      </form>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await saveArticle(articleId);
      }}
    >
      <button
        type="submit"
        className="h-7 px-3 text-[12px] border border-border rounded hover:bg-surface-raised transition-colors duration-100"
      >
        Save
      </button>
    </form>
  );
}
