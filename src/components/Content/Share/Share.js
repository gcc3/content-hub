import ActionButton from "@ui/ActionButton";
import { track } from "@utils/track";

const Share = ({ content_, showToast }) => {
  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?content=${encodeURIComponent(content_)}`;
    navigator.clipboard.writeText(url);
    showToast("Link copied to clipboard!");
    track("share");
  };

  return (
    <ActionButton tooltip="Share" onClick={handleShare}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    </ActionButton>
  );
};

export default Share;
