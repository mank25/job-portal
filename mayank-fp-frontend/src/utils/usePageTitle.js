// utils/usePageTitle.js
import { useEffect } from "react";
import { NOINDEX } from "../config";

const usePageTitle = (title, description, pageNoindex = false) => {
  useEffect(() => {
    document.title = `${title} | Job Portal`;

    // set or update meta description
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    if (description) {
      meta.setAttribute('content', description);
    }

    // robots meta: site-wide NOINDEX (staging) OR per-page admin noindex
    const shouldNoindex = NOINDEX || pageNoindex;
    let robots = document.querySelector('meta[name="robots"]');
    if (shouldNoindex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow');
    } else {
      // remove robots meta only if it exists and was set to noindex (avoid removing unrelated tags)
      if (robots && robots.getAttribute('content') === 'noindex, nofollow') {
        robots.parentNode.removeChild(robots);
      }
    }
  }, [title, description, pageNoindex]);
};

export default usePageTitle;
