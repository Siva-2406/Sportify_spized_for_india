import { Fragment } from "react";
import { Link } from "react-router-dom";

function isSafeInternalRoute(url) {
  return typeof url === "string" && url.startsWith("/") && !url.startsWith("//");
}

function isSafeHttpsUrl(url) {
  return typeof url === "string" && /^https:\/\/[^\s]+$/i.test(url);
}

function renderInline(text, onNavigate) {
  const nodes = [];
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`txt-${keyIdx++}`}>{text.slice(lastIndex, match.index)}</Fragment>
      );
    }
    const token = match[0];

    if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const cleanHref = href.trim();
        if (isSafeInternalRoute(cleanHref)) {
          nodes.push(
            <Link
              key={`lnk-${keyIdx++}`}
              to={cleanHref}
              className="dk-md-link"
              onClick={() => {
                if (typeof onNavigate === "function") onNavigate(cleanHref);
              }}
            >
              {label}
            </Link>
          );
        } else if (isSafeHttpsUrl(cleanHref)) {
          nodes.push(
            <a
              key={`ext-${keyIdx++}`}
              href={cleanHref}
              target="_blank"
              rel="noopener noreferrer"
              className="dk-md-link"
            >
              {label}
            </a>
          );
        } else {
          nodes.push(<Fragment key={`raw-${keyIdx++}`}>{label}</Fragment>);
        }
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={`b-${keyIdx++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(<code key={`c-${keyIdx++}`} className="dk-md-code">{token.slice(1, -1)}</code>);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={`end-${keyIdx++}`}>{text.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}

export function MarkdownLite({ content = "", onNavigate }) {
  const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let listItems = [];
  let listOrdered = false;

  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    const Tag = listOrdered ? "ol" : "ul";
    blocks.push(
      <Tag key={`${keyPrefix}-list-${blocks.length}`} className="dk-md-list">
        {listItems.map((item, idx) => (
          <li key={`${keyPrefix}-li-${idx}`}>{renderInline(item, onNavigate)}</li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`b-${idx}`);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);

    if (bulletMatch) {
      if (listItems.length > 0 && listOrdered) flushList(`o-${idx}`);
      listOrdered = false;
      listItems.push(bulletMatch[1]);
      return;
    }

    if (orderedMatch) {
      if (listItems.length > 0 && !listOrdered) flushList(`u-${idx}`);
      listOrdered = true;
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(`p-${idx}`);

    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    if (headingMatch) {
      blocks.push(
        <p key={`h-${idx}`} className="dk-md-heading">
          {renderInline(headingMatch[1], onNavigate)}
        </p>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="dk-md-para">
        {renderInline(line, onNavigate)}
      </p>
    );
  });

  flushList("end");
  return <div className="dk-md">{blocks}</div>;
}
