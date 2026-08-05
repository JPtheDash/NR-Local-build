import { defineArrayMember, DEFAULT_DECORATORS } from "sanity";

import {
  ArticleBodyCopyDropCapBlockStyle,
  articleBodyCopyDropCapStyleValue,
} from "../../components/article-body-copy-dropcap-block-style";
import {
  ArticleBodyCopyFootnoteBlockStyle,
  articleBodyCopyFootnoteStyleValue,
} from "../../components/article-body-copy-footnote-block-style";
import {
  ArticleBodyCopySmallCapsMark,
  articleBodyCopySmallCapsMarkValue,
} from "../../components/article-body-copy-smallcaps-mark";

const articleBodyCopyBlockStyles = [
  { title: "Normal", value: "normal" },
  { title: "Drop Cap", value: articleBodyCopyDropCapStyleValue },
  { title: "Footnote", value: articleBodyCopyFootnoteStyleValue },
  { title: "H1", value: "h1" },
  { title: "H2", value: "h2" },
  { title: "H3", value: "h3" },
  { title: "H4", value: "h4" },
  { title: "Quote", value: "blockquote" },
] as const;

export const articleBodyCopyBlockMember = defineArrayMember({
  type: "block",
  styles: articleBodyCopyBlockStyles.map((style) => {
    if (style.value === articleBodyCopyDropCapStyleValue) {
      return { ...style, component: ArticleBodyCopyDropCapBlockStyle };
    }

    if (style.value === articleBodyCopyFootnoteStyleValue) {
      return { ...style, component: ArticleBodyCopyFootnoteBlockStyle };
    }

    return style;
  }),
  marks: {
    decorators: [
      ...DEFAULT_DECORATORS,
      {
        title: "Small Caps",
        value: articleBodyCopySmallCapsMarkValue,
        component: ArticleBodyCopySmallCapsMark,
      },
    ],
  },
});

export const articleBodyCopyMembers = [
  articleBodyCopyBlockMember,
  defineArrayMember({ type: "videoEmbed" }),
  defineArrayMember({ type: "socialEmbed" }),
  defineArrayMember({ type: "pdfEmbed" }),
  defineArrayMember({ type: "pullQuote" }),
  defineArrayMember({ type: "embedBlock" }),
  defineArrayMember({ type: "inlineImage" }),
  defineArrayMember({ type: "imageGallery" }),
];

export { articleBodyCopyDropCapStyleValue } from "../../components/article-body-copy-dropcap-block-style";
export { articleBodyCopyFootnoteStyleValue } from "../../components/article-body-copy-footnote-block-style";
export { articleBodyCopySmallCapsMarkValue } from "../../components/article-body-copy-smallcaps-mark";
