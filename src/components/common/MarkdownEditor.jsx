import React from "react";
import MarkdownEditorLite from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

// ---- Custom renderers for YouTube & RuTube ----
const VideoRenderer = ({ src }) => {
  if (!src) return null;

  // YouTube support
  if (src.includes("youtube.com") || src.includes("youtu.be")) {
    const videoId = src.split("v=")[1] || src.split("/").pop();
    return (
      <iframe
        width="560"
        height="315"
        src={`https://www.youtube.com/embed/${videoId}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ borderRadius: "10px", width: "100%" }}
      />
    );
  }

  // RuTube support
  if (src.includes("rutube")) {
    const videoId = src.split("/video/")[1]?.split("/")[0];
    return (
      <iframe
        width="560"
        height="315"
        src={`https://rutube.ru/play/embed/${videoId}`}
        allow="autoplay; encrypted-media"
        allowFullScreen
        style={{ borderRadius: "10px", width: "100%" }}
      />
    );
  }

  return <a href={src}>{src}</a>;
};

// ---- Markdown Renderer ----
export const MarkdownRenderer = ({ text }) => {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          a: ({ href, children }) => {
            if (
              href?.includes("youtube.com") ||
              href?.includes("youtu.be") ||
              href?.includes("rutube.ru")
            ) {
              return <VideoRenderer src={href} />;
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          }
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};


// ---- Markdown Editor ----
export default function MarkdownEditor({ value, onChange }) {
  const handleEditorChange = ({ text }) => {
    onChange(text);
  };

  return (
    <MarkdownEditorLite
      style={{ height: "300px" }}
      value={value}
      onChange={handleEditorChange}
      renderHTML={(text) => <MarkdownRenderer text={text} />}
    />
  );
}
