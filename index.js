import React from "react";
import ReactDOM from "react-dom/client";
import App from "./src/App"
import { getPage } from "@pages";
import { track, trackClicks } from "@utils/track";

// A landing page path such as /liveboard renders that page, everything else the content app.
const Page = getPage(window.location.pathname);

// Landing pages paint their own background edge to edge, so they drop the body margin.
if (Page) document.body.classList.add("landing");

track("open", { landing: Boolean(Page) });
if (Page) trackClicks();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    {Page ? <Page /> : <App />}
  </React.StrictMode>
);
