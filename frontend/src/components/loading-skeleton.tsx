/**
 * Tall pulse placeholders so Suspense swaps don't collapse the viewport.
 * Ghost uses invisible real typography for height — never emit h1/h2 (SEO).
 */

import type { ElementType, ReactNode } from "react";

const FEED_ASPECTS = [0.68, 1.45, 0.92, 1.2, 0.75, 1.55, 0.85, 1.1];

/** Invisible real typography + pulse overlay — height matches live text. */
function Ghost({
  as: Tag = "p",
  className,
  pulse = "bg-ink/10",
  fit,
  children,
}: {
  as?: ElementType;
  className?: string;
  pulse?: string;
  fit?: boolean;
  children: ReactNode;
}) {
  return (
    <Tag
      className={`relative ${fit ? "w-fit max-w-full" : ""} ${className ?? ""}`}
      aria-hidden
    >
      <span className="invisible">{children}</span>
      <span
        className={`pointer-events-none absolute inset-0 animate-pulse ${pulse}`}
      />
    </Tag>
  );
}

const BODY_PLACEHOLDER_PARAS = [
  "Текст абзаца статьи занимает место, пока загружается контент из CMS, чтобы вёрстка не прыгала.",
  "Второй абзац чуть короче и тоже держит высоту блока.",
  "Ещё один абзац для устойчивого скелета страницы статьи на время подгрузки.",
  "Четвёртый абзац добивает типичную длину вводной части материала.",
];

/** Body-only pulse while ArticleBody resolves upload dimensions. */
export function ArticleBodySkeleton() {
  return (
    <div className="article-body" aria-busy="true" aria-hidden>
      {BODY_PLACEHOLDER_PARAS.map((line) => (
        <Ghost key={line} as="p">
          {line}
        </Ghost>
      ))}
    </div>
  );
}

/** Prev/next nav + comments while secondary Strapi calls finish. */
export function ArticleExtrasSkeleton() {
  return (
    <div aria-busy="true" aria-hidden>
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <div className="flex min-h-28 overflow-hidden border-2 border-ink/15 bg-ink/5" />
        <div className="flex min-h-28 overflow-hidden border-2 border-ink/15 bg-ink/5" />
      </div>
      <section className="mt-14 border-t-2 border-ink/15 pt-8">
        <Ghost
          as="div"
          fit
          className="font-display text-3xl uppercase tracking-tight"
        >
          Комментарии (0)
        </Ghost>
        <div className="mt-6 border-t border-ink/15 py-5">
          <Ghost className="text-sm uppercase tracking-[0.12em]">
            Пока нет комментариев.
          </Ghost>
        </div>
      </section>
    </div>
  );
}

/** Mirrors RecommendedCarousel / CarouselFrame rhythm (CLS). */
export function RecommendedSkeleton() {
  return (
    <div className="border-t-2 border-ink bg-paper-2" aria-busy="true" aria-hidden>
      <section className="mx-auto max-w-site px-4 py-10 sm:px-6 sm:py-14">
        <Ghost
          fit
          pulse="bg-accent/30"
          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
        >
          Ещё по теме
        </Ghost>
        <Ghost
          as="div"
          className="mt-2 font-display text-4xl uppercase leading-[0.9] tracking-tight sm:text-5xl lg:text-6xl"
        >
          Рекомендуем
        </Ghost>
        <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="min-h-52 animate-pulse border-2 border-ink/15 bg-ink/5 sm:min-h-64"
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ArticleSkeleton({
  title = "Заголовок статьи в две строки для скелета загрузки",
  category = "Подборка",
  breadcrumb = "Главная / Категория",
  meta = "1 января · 12 мин",
}: {
  title?: string;
  category?: string;
  breadcrumb?: string;
  meta?: string;
} = {}) {
  return (
    <main
      className="mx-auto min-h-[140dvh] max-w-site px-4 py-8 sm:px-6 sm:py-12"
      aria-busy="true"
      aria-hidden
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
        <div>
          <Ghost
            as="nav"
            fit
            className="mb-5 text-[11px] uppercase tracking-[0.14em]"
          >
            {breadcrumb}
          </Ghost>

          <Ghost
            fit
            pulse="bg-accent/30"
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            {category}
          </Ghost>

          {/* div, not h1 — same display classes as the live article title */}
          <Ghost
            as="div"
            className="mt-3 max-w-4xl font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl"
          >
            {title}
          </Ghost>

          <Ghost
            fit
            className="mt-5 text-[11px] uppercase tracking-[0.14em]"
          >
            {meta}
          </Ghost>

          <div className="mt-8 aspect-video w-full animate-pulse border-2 border-ink/10 bg-ink/5" />

          <div className="mx-auto mt-8 w-full min-w-0 max-w-3xl">
            <ArticleBodySkeleton />
            <ArticleExtrasSkeleton />
          </div>
        </div>

        {/* Match live aside: visible on mobile too (was hidden → CLS). */}
        <aside className="space-y-4 lg:pt-20">
          <div className="border-2 border-ink/20 bg-ink/5 p-5">
            <Ghost
              fit
              pulse="bg-accent/30"
              className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            >
              Topovik /
            </Ghost>
            <Ghost
              as="p"
              className="mt-3 font-display text-2xl uppercase leading-tight tracking-tight"
            >
              Подборки, которые хочется сохранить.
            </Ghost>
            <Ghost as="p" className="mt-3 text-sm leading-relaxed">
              Следите за новыми топами в любимых рубриках.
            </Ghost>
            <Ghost
              as="span"
              fit
              pulse="bg-accent/25"
              className="mt-5 inline-flex px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
            >
              Быть в курсе
            </Ghost>
          </div>
        </aside>
      </div>
    </main>
  );
}

function MasonryCardSkeleton({ aspect }: { aspect: number }) {
  return (
    <div className="flex w-full flex-col border-2 border-ink/15 bg-white" aria-hidden>
      <div
        className="w-full animate-pulse bg-ink/5"
        style={{ aspectRatio: aspect }}
      />
      <div className="flex flex-col gap-3 border-t-2 border-ink/15 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.14em]">
          <Ghost fit pulse="bg-accent/30" className="font-semibold">
            Рубрика
          </Ghost>
          <Ghost fit>3 минуты</Ghost>
        </div>

        <Ghost
          as="div"
          className="font-display text-xl uppercase leading-[0.98] tracking-tight sm:text-2xl"
        >
          Заголовок карточки статьи в ленте на две строки
        </Ghost>

        <div className="flex justify-end pt-1">
          <span className="inline-flex size-8 animate-pulse items-center justify-center border border-ink/15 bg-ink/5" />
        </div>
      </div>
    </div>
  );
}

/** Real category chips — same set/width as FeedSection so the nav wraps to ~2 rows. */
const FILTER_LABELS = [
  "Все",
  "Авто",
  "Бизнес",
  "Гифки",
  "Игры",
  "Искусство",
  "Кино",
  "Музыка",
  "Разное",
  "Спорт",
  "Страны",
  "Технологии",
  "Трэш",
  "Юмор",
];

function descriptionParas(text?: string) {
  if (!text?.trim()) return [];
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function ListingSkeleton({
  cards = 9,
  eyebrow = "Рубрика",
  title = "Название рубрики",
  filters = true,
  description = false,
  descriptionText,
}: {
  cards?: number;
  eyebrow?: string;
  title?: string;
  filters?: boolean;
  /** Reserve space for category markdown / listing lede under the title. */
  description?: boolean;
  /** Real CMS description (markdown/plain) — preferred over generic cinema blurbs. */
  descriptionText?: string | null;
}) {
  const paras = descriptionParas(descriptionText || undefined);
  const showDescription = Boolean(description || paras.length);

  return (
    <main
      className="mx-auto min-h-[140dvh] max-w-site px-4 py-10 sm:px-6 sm:py-14"
      aria-busy="true"
      aria-hidden
    >
      <div className="mb-8 flex flex-col gap-6 border-b-2 border-ink/15 pb-8 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <Ghost
            fit
            pulse="bg-accent/30"
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            {eyebrow}
          </Ghost>
          <Ghost
            as="div"
            fit
            className="mt-2 font-display text-5xl uppercase leading-[0.9] tracking-tight sm:text-6xl"
          >
            {title}
          </Ghost>
          {showDescription ? (
            <div className="article-body article-body--lede mt-4 max-w-2xl">
              {(paras.length
                ? paras
                : [
                    "Описание рубрики занимает место под заголовком, пока подгружается лента материалов.",
                    "Второй абзац держит типичную высоту lede, чтобы карточки не прыгали вверх.",
                  ]
              ).map((para) => (
                <Ghost key={para.slice(0, 48)} as="p">
                  {para}
                </Ghost>
              ))}
            </div>
          ) : null}
        </div>

        {filters ? (
          <nav className="flex max-w-xl flex-wrap gap-1.5 lg:justify-end">
            {FILTER_LABELS.map((label) => (
              <Ghost
                key={label}
                as="span"
                fit
                className="border border-ink/15 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
              >
                {label}
              </Ghost>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="feed-masonry">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i}>
            <MasonryCardSkeleton aspect={FEED_ASPECTS[i % FEED_ASPECTS.length]} />
          </div>
        ))}
      </div>
    </main>
  );
}

export function FeedCardsSkeleton({ cards = 9 }: { cards?: number }) {
  return (
    <div className="feed-masonry mt-8" aria-hidden>
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i}>
          <MasonryCardSkeleton aspect={FEED_ASPECTS[i % FEED_ASPECTS.length]} />
        </div>
      ))}
    </div>
  );
}
