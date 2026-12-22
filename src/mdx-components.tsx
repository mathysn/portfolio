import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { CodeBlock, CodeFrame } from "@/components/mdx/CodeBlock";
import {
  Accordion,
  AccordionItem,
  Callout,
  Figure,
  LinkCard,
  Quote,
  Stats,
  Step,
  Steps,
  TechStack,
} from "@/components/mdx/MdxBlocks";
import { isExternal } from "@/lib/utils";

type DataProps = Record<string, unknown> & { children?: ReactNode };

const components = {
  a: ({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) =>
    href.startsWith("/") ? (
      <Link href={href} className="lien" {...props}>
        {children}
      </Link>
    ) : (
      <a
        href={href}
        className="lien"
        {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    ),

  // Inline code only — code inside highlighted blocks carries data-language.
  code: (props: ComponentPropsWithoutRef<"code">) =>
    "data-language" in props ? (
      <code {...props} />
    ) : (
      <code className="px-1.5 shadow-[inset_0_0_0_2px_var(--relief)] [box-decoration-break:clone]" {...props} />
    ),

  blockquote: ({ children }: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote className="my-4 border-l-8 border-doux pl-5 font-chapeau text-[34px] leading-[1.05]">{children}</blockquote>
  ),

  // ```fences → rehype-pretty-code <figure> → CodeFrame with title + copy.
  figure: ({ children, ...props }: DataProps) => {
    if (!("data-rehype-pretty-code-figure" in props)) return <figure {...props}>{children}</figure>;
    const nodes = Children.toArray(children) as ReactElement<DataProps>[];
    const caption = nodes.find((n) => isValidElement(n) && "data-rehype-pretty-code-title" in n.props);
    const body = nodes.filter((n) => n !== caption);
    const language = body.find((n) => isValidElement(n))?.props["data-language"] as string | undefined;
    return (
      <CodeFrame title={caption?.props.children} language={language}>
        {body}
      </CodeFrame>
    );
  },

  Accordion,
  AccordionItem,
  Callout,
  CodeBlock,
  Figure,
  LinkCard,
  Quote,
  Stats,
  Step,
  Steps,
  TechStack,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
