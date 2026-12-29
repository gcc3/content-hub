import React from "react";
import { marked } from "marked";
import "./markdown.css";

import { BASE_PATH } from "@constants";

const escapeHtmlAttribute = value => String(value)
  .replace(/&/g, "&amp;")
  .replace(/"/g, "&quot;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

const normalizeLanguageClass = language => {
  if (!language) {
    return "";
  }
  return language.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
};

const createMarkedRenderer = () => {
  const renderer = new marked.Renderer();

  renderer.paragraph = text => `<p class="md-token md-token-paragraph">${text}</p>\n`;

  renderer.heading = (text, level) => {
    const headingTag = `h${level}`;
    if (level === 1) {
      return `<${headingTag} class="md-token md-token-heading md-token-heading-${level} md-token-heading-clickable">${text}</${headingTag}>\n`;
    }
    return `<${headingTag} class="md-token md-token-heading md-token-heading-${level}">${text}</${headingTag}>\n`;
  };

  renderer.blockquote = quote => `<blockquote class="md-token md-token-blockquote">\n${quote}</blockquote>\n`;

  renderer.list = (body, ordered, start) => {
    const tagName = ordered ? "ol" : "ul";
    const startAttribute = ordered && start !== 1 ? ` start="${start}"` : "";
    const listClassName = ordered
      ? "md-token md-token-list md-token-list-ordered"
      : "md-token md-token-list md-token-list-unordered";
    return `<${tagName} class="${listClassName}"${startAttribute}>\n${body}</${tagName}>\n`;
  };

  renderer.listitem = (text, task, checked) => {
    if (task) {
      const checkbox = `<input class="md-token md-token-task-checkbox" ${checked ? "checked=" : ""}disabled="" type="checkbox"> `;
      return `<li class="md-token md-token-list-item md-token-task-item">${checkbox}${text}</li>\n`;
    }

    return `<li class="md-token md-token-list-item">${text}</li>\n`;
  };

  renderer.code = (code, infostring) => {
    const language = (infostring || "").match(/^[^\s]*/)?.[0] || "";
    const normalizedLanguage = normalizeLanguageClass(language);
    const languageClass = normalizedLanguage ? ` md-token-language-${normalizedLanguage}` : "";
    return `<pre class="md-token md-token-code-block"><code class="md-token md-token-code${languageClass}">${code}</code></pre>\n`;
  };

  renderer.hr = () => "<hr class=\"md-token md-token-hr\">\n";

  renderer.br = () => "<br class=\"md-token md-token-break\">";

  renderer.strong = text => `<strong class="md-token md-token-strong">${text}</strong>`;

  renderer.em = text => `<em class="md-token md-token-emphasis">${text}</em>`;

  renderer.codespan = text => `<code class="md-token md-token-codespan">${text}</code>`;

  renderer.del = text => `<del class="md-token md-token-delete">${text}</del>`;

  renderer.text = text => `<span class="md-token md-token-text">${text}</span>`;

  renderer.link = (href, title, text) => {
    const titleAttribute = title ? ` title="${escapeHtmlAttribute(title)}"` : "";
    return `<a class="md-token md-token-link" href="${escapeHtmlAttribute(href)}"${titleAttribute}>${text}</a>`;
  };

  renderer.image = (href, title, text) => {
    const titleAttribute = title ? ` title="${escapeHtmlAttribute(title)}"` : "";
    return `<img class="md-token md-token-image" src="${escapeHtmlAttribute(href)}" alt="${escapeHtmlAttribute(text)}"${titleAttribute}>`;
  };

  // The table sits in a container: the rounded border is the container's, and a
  // table wider than the page scrolls inside it instead of widening the page.
  renderer.table = (header, body) => `<div class="md-token md-token-table-container">\n<table class="md-token md-token-table">\n<thead class="md-token md-token-table-head">\n${header}</thead>\n<tbody class="md-token md-token-table-body">\n${body}</tbody>\n</table>\n</div>\n`;

  renderer.tablerow = content => `<tr class="md-token md-token-table-row">\n${content}</tr>\n`;

  renderer.tablecell = (content, flags) => {
    const tagName = flags.header ? "th" : "td";
    const alignClassName = flags.align ? ` md-token-table-cell-${flags.align}` : "";
    const alignStyle = flags.align ? ` style="text-align:${flags.align}"` : "";
    return `<${tagName} class="md-token md-token-table-cell${alignClassName}"${alignStyle}>${content}</${tagName}>\n`;
  };

  return renderer;
};

// In Markdown, resolve the baseUrl for relative URLs (e.g. images).
const resolveRelativeUrls = (html, basePath) => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return html;
  }

  const template = document.createElement("template");
  template.innerHTML = html;

  // Links
  template.content.querySelectorAll("a[href]").forEach(element => {
    // In-page links (e.g. #utils:pob) scroll within the page, keep them in the same tab.
    if ((element.getAttribute("href") || "").startsWith("#")) {
      return;
    }

    element.setAttribute("target", "_blank");
    element.setAttribute("rel", "noopener noreferrer");
  });

  // Images
  template.content.querySelectorAll("img[src]").forEach(element => {
    const attributeValue = element.getAttribute("src");
    if (!attributeValue) {
      return;
    }
    // An image hosted somewhere else — https://…, //host/…, data: — is
    // already a whole URL: only one written relative to the note is looked up
    // in the note's folder.
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(attributeValue.trim())) {
      return;
    }
    element.setAttribute("src", BASE_PATH + basePath + attributeValue);
  });
  return template.innerHTML;
};

const Markdown = ({ children, basePath = "/", content, onHeaderClick, onNoteLinkClick }) => {
  const renderer = createMarkedRenderer();
  let resolvedHtml = marked.parse(children, { renderer });

  // Resolve relative URLs
  resolvedHtml = resolveRelativeUrls(resolvedHtml, basePath);

  // Replace spaces in markdown with non-breaking spaces
  resolvedHtml = resolvedHtml.replace(/░/g, "&nbsp;");

  // Replace tofu with nothing
  resolvedHtml = resolvedHtml.replace(/□/g, "");

  const handleClick = (e) => {
    // An in-page note link, e.g. [Pob](#utils:pob)
    const noteLink = e.target.closest("a.md-token-link");
    if (noteLink) {
      const href = noteLink.getAttribute("href") || "";
      if (href.startsWith("#") && onNoteLinkClick) {
        onNoteLinkClick(decodeURIComponent(href.slice(1)));
      }
      return;
    }

    const heading = e.target.closest(".md-token-heading-clickable");
    if (heading && onHeaderClick) {
      onHeaderClick(content);
    }
  };

  return (
    <div
      className="md-root"
      onClick={handleClick}
      dangerouslySetInnerHTML={{
        __html: resolvedHtml
      }}
    />
  );
};

export default Markdown;
