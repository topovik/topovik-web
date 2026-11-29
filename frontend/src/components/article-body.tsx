import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { ZoomableImage } from "@/components/zoomable-image";
import { resolveUploadDimensions } from "@/lib/image-size";
import { mediaUrl } from "@/lib/media";

const schema = {
  ...defaultSchema,
  // Own CMS content — keep bare heading ids so TOC links like (#format) work.
  // Default clobberPrefix ("user-content-") would break those anchors.
  clobberPrefix: "",
  tagNames: [...(defaultSchema.tagNames || []), "iframe"],
  attributes: {
    ...defaultSchema.attributes,
    iframe: ["src", "width", "height", "allow", "allowFullScreen", "frameBorder", "title", "loading", "className"],
    img: [...(defaultSchema.attributes?.img || []), "src", "alt", "title", "width", "height"],
    a: [...(defaultSchema.attributes?.a || []), "href", "title", "rel", "target"],
  },
};

/** Pandoc / markdown-it-attrs style: `## Title {#custom-id}` (not part of GFM). */
const HEADING_ID_RE = /\s*\{#([A-Za-z][\w:-]*)\}\s*$/;

type MdNode = {
  type?: string;
  value?: string;
  children?: MdNode[];
  data?: { hProperties?: Record<string, unknown> };
};

function stripTrailingHeadingId(nodes: MdNode[]): string | undefined {
  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i];
    if (node.type === "text" && typeof node.value === "string") {
      const match = node.value.match(HEADING_ID_RE);
      if (!match) return undefined;
      node.value = node.value.replace(HEADING_ID_RE, "");
      if (!node.value) nodes.splice(i, 1);
      return match[1];
    }
    if (node.children?.length) {
      const id = stripTrailingHeadingId(node.children);
      if (id) return id;
    }
  }
  return undefined;
}

function walkMd(node: MdNode, visit: (n: MdNode) => void) {
  visit(node);
  if (node.children) {
    for (const child of node.children) walkMd(child, visit);
  }
}

/** Remark plugin: turn `## Heading {#id}` into heading with id, hide `{#id}` from text. */
function remarkPandocHeadingId() {
  return (tree: MdNode) => {
    walkMd(tree, (node) => {
      if (node.type !== "heading" || !node.children?.length) return;
      const id = stripTrailingHeadingId(node.children);
      if (!id) return;
      const data = node.data || (node.data = {});
      const props = data.hProperties || (data.hProperties = {});
      props.id = id;
    });
  };
}

function rewriteUploads(markdown: string) {
  return markdown.replace(
    /(\]\()(\/uploads\/[^)\s]+)(\))/g,
    (_m, open, path, close) => `${open}${mediaUrl(path)}${close}`
  ).replace(
    /(src=["'])(\/uploads\/[^"']+)(["'])/gi,
    (_m, a, path, b) => `${a}${mediaUrl(path)}${b}`
  );
}

function dimensionKey(src: string) {
  try {
    if (src.startsWith("http://") || src.startsWith("https://")) {
      return new URL(src).pathname.split("?")[0];
    }
  } catch {
    /* keep */
  }
  return src.split("?")[0];
}

function readDim(...values: Array<string | number | undefined>) {
  for (const value of values) {
    const n = typeof value === "number" ? value : Number(value);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return undefined;
}

function isExternalHref(href?: string) {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }
  try {
    const url = new URL(href, "https://topovik.com");
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const siteHost = new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://topovik.com",
    ).hostname.replace(/^www\./, "");
    const host = url.hostname.replace(/^www\./, "");
    return host !== siteHost;
  } catch {
    return false;
  }
}

/** Render Strapi richtext (Markdown; legacy HTML tolerated via rehype-raw). */
export async function ArticleBody({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const markdown = rewriteUploads(content);
  const dimensions: Record<string, { width: number; height: number }> =
    await resolveUploadDimensions(markdown).catch(
      () => ({} as Record<string, { width: number; height: number }>),
    );

  const components: Components = {
    img: ({ src, alt, title, width, height }) => {
      const url = typeof src === "string" ? mediaUrl(src) || src : undefined;
      const key = url ? dimensionKey(url) : "";
      const meta = key ? dimensions[key] : undefined;
      return (
        <ZoomableImage
          src={url}
          alt={alt || ""}
          title={title}
          width={readDim(width, meta?.width)}
          height={readDim(height, meta?.height)}
        />
      );
    },
    a: ({ href, children, title }) => {
      const external = isExternalHref(href);
      return (
        <a
          href={href}
          title={title}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
    iframe: (props) => {
      const src = typeof props.src === "string" ? props.src : undefined;
      if (!src) return null;
      return (
        <iframe
          src={src}
          title={typeof props.title === "string" ? props.title : "Embed"}
          allowFullScreen
          loading="lazy"
          className="aspect-video w-full max-w-full border-0"
        />
      );
    },
  };

  return (
    <div className={className ? `article-body ${className}` : "article-body"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkPandocHeadingId]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
