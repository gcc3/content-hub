import { useEffect, useState } from "react";
import clsx from "clsx";
import { Content, Sidebar, Header } from "./components";
import { Toast, showToast } from "./ui";
import styles from "./app.module.css";
import { clearHash } from "@utils/hash";
import { parseContent, parseContent_ } from "@utils/content";
import { fromAnchorId } from "@utils/text";
import { isMobile } from "@utils/mobile";
import { track } from "@utils/track";
import { NOTES_BASE, SITE_TITLE } from "@constants";
const USE_REALTIME = process.env.REACT_APP_USE_REALTIME === "true";
const DEFAULT_CONTENT = process.env.REACT_APP_DEFAULT_CONTENT || "[categories]";

const urlContent = new URLSearchParams(window.location.search).get("content");
if (urlContent) {
  history.replaceState(null, "", window.location.pathname);
}
const INITIAL_CONTENT = urlContent || DEFAULT_CONTENT;
// A link from somewhere else names a note the way a link inside the notes does:
// /docs/abc#Category:Note. The hash is cleared on load, so it is kept here and
// opened once the index says which file it is. ?content= wins when both are
// given, and a hash that names nothing is the front page.
const INITIAL_ANCHOR = (() => {
  if (urlContent) return "";
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
})();

globalThis.content = INITIAL_CONTENT;

const App = () => {
  // Sidebar
  const useSidebar = !isMobile;
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(!useSidebar);
  const [index, setIndex] = useState({});

  // Content
  const [content, setContent] = useState(INITIAL_CONTENT);
  const [reload, setReload] = useState(0);  // key trick

  // Initialize
  useEffect(() => {
    // The same title the prerendered page was written with, so taking the page
    // over does not quietly replace it with a different one — see seo.js, which
    // writes the head title from the same value.
    document.title = SITE_TITLE;
    clearHash();

    // Load index
    fetch(`${NOTES_BASE}/api/index`)
      .then(response => response.json())
      .then(data => {
        const index = data || {};
        setIndex(index);

        const target = INITIAL_ANCHOR && fromAnchorId(index, INITIAL_ANCHOR);
        if (target) {
          globalThis.content = parseContent_(target);
          setContent(globalThis.content);
        }

        console.log("index:", JSON.stringify(index, null, 2));
        console.log("content:", globalThis.content);
      })
      .catch(error => console.error(error));

    if (USE_REALTIME) {
      const reloadContent = (content) => {
        console.log("reload content: " + content);
        setReload(k => k + 1);
        showToast("Content updated.");
      }
      const es = new EventSource(`${NOTES_BASE}/api/watch`);
      es.onmessage = (event) => {
        const message = event.data;

        // The message contains the changed file or category.
        console.log("message: " + message);

        // If the content.category or content.note in the message, reload component
        const content_ = globalThis.content;
        const content = parseContent(content_);
        if (content.type === "categories") {
          reloadContent(content_);
        } else if (content.type === "category" && message.includes(content.category)) {
          reloadContent(content_);
        } else if (content.type === "note" && message.includes(content.category) && message.includes(content.note)) {
          reloadContent(content_);
        }
      }
    }

    // Unmount
    return () => {
      if (USE_REALTIME) {
        es.close();
      }
    };
  }, []);

  return (
    <div className={clsx(styles.wrapper, styles.wrapperInlineBlock)}>
      <Toast />
      {useSidebar && !isSidebarCollapsed && (
        <div className={styles.sidebarContainer}>
          <Sidebar
            index={index}
            onSetContent={(content) => {
              globalThis.content = content;
              setContent(content);
              track("view_content", { type: parseContent(content).type, content });
              console.log("content:", content);
            }}
            onCollapse={() => setIsSidebarCollapsed(true)}
          />
        </div>
      )}
      {!useSidebar && (
        <Header
          index={index}
          onSetContent={(content) => {
            globalThis.content = content;
            setContent(content);
            track("view_content", { type: parseContent(content).type, content });
            console.log("content:", content);
          }}
        />
      )}

      <div
        className={clsx(styles.contentContainer, { [styles.contentExpanded]: isSidebarCollapsed })}
      >
        <div className="content" id="main-view">
          <Content content_={content} reload={reload} index={index} />
        </div>
        {useSidebar && isSidebarCollapsed && (
          <div
            className={styles.expandSidebarButton}
            onClick={() => setIsSidebarCollapsed(false)}
          >
            •
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
