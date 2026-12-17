"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, ReactNodeViewRenderer, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Youtube from "@tiptap/extension-youtube";
import { TableKit } from "@tiptap/extension-table";
import CharacterCount from "@tiptap/extension-character-count";
import { Node, mergeAttributes } from "@tiptap/core";
import MediaPicker from "@/components/MediaPicker";
import BlogImageEditor from "@/components/BlogImageEditor";
import BlogResizableImageView from "@/components/BlogResizableImageView";
import { ACCEPT_IMAGES, ACCEPT_VIDEOS, isVideoFile, uploadMediaFile } from "@/lib/media-client";

function imageStyleAttrs(attributes) {
  const width = attributes.width || "100%";
  const height = attributes.height && attributes.height !== "auto" ? attributes.height : "auto";
  const align = attributes.align || "center";
  const float =
    align === "left" ? "float:left;margin:8px 16px 8px 0;" : align === "right" ? "float:right;margin:8px 0 8px 16px;" : "float:none;margin:12px auto;display:block;";
  const objectFit = height !== "auto" ? "object-fit:cover;" : "object-fit:contain;";
  return {
    width: null,
    height: null,
    "data-align": align,
    style: `width:${width};max-width:100%;height:${height};${objectFit}${float}`
  };
}

const ResizableImage = Image.extend({
  draggable: true,
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: "100%",
        parseHTML: (element) => element.getAttribute("width") || element.style.width || "100%",
        renderHTML: () => ({})
      },
      height: {
        default: "auto",
        parseHTML: (element) => element.style.height || element.getAttribute("height") || "auto",
        renderHTML: () => ({})
      },
      align: {
        default: "center",
        parseHTML: (element) => element.getAttribute("data-align") || "center",
        renderHTML: () => ({})
      },
      alt: {
        default: "Blog image",
        parseHTML: (element) => element.getAttribute("alt") || "Blog image",
        renderHTML: (attributes) => ({ alt: attributes.alt || "Blog image" })
      }
    };
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "img",
      mergeAttributes(HTMLAttributes, imageStyleAttrs(node.attrs), {
        class: "bpe-inline-img"
      })
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(BlogResizableImageView);
  }
});

const BlogVideo = Node.create({
  name: "blogVideo",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      caption: { default: "" }
    };
  },
  parseHTML() {
    return [
      {
        tag: "figure.post-inline-video",
        getAttrs: (el) => {
          const video = el.querySelector("video");
          const iframe = el.querySelector("iframe");
          const caption = el.querySelector("figcaption")?.textContent || "";
          const src = video?.getAttribute("src") || iframe?.getAttribute("src") || "";
          return src ? { src, caption } : false;
        }
      },
      {
        tag: "video[src]",
        getAttrs: (el) => ({ src: el.getAttribute("src"), caption: "" })
      }
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const src = HTMLAttributes.src || "";
    const caption = HTMLAttributes.caption || "";
    const kids = [["video", { controls: "true", playsinline: "true", preload: "metadata", src }]];
    if (caption) kids.push(["figcaption", {}, caption]);
    return ["figure", mergeAttributes({ class: "post-inline-media post-inline-video" }), ...kids];
  },
  addCommands() {
    return {
      setBlogVideo:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs })
    };
  }
});

function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {children}
    </svg>
  );
}

function ToolbarButton({ active, disabled, onClick, title, label, children }) {
  return (
    <button
      type="button"
      className={`bpe-tb-btn${label ? " is-labeled" : ""}${active ? " is-active" : ""}`}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
      {label ? <span className="bpe-tb-label">{label}</span> : null}
    </button>
  );
}

function ToolbarGroup({ name, children }) {
  return (
    <div className="bpe-tb-group" role="group" aria-label={name}>
      <span className="bpe-tb-group-name">{name}</span>
      <div className="bpe-tb-group-btns">{children}</div>
    </div>
  );
}

export default function TipTapBlogEditor({
  value = "",
  onChange,
  placeholder = "Start writing your article…",
  disabled = false,
  onWordCount
}) {
  const photoRef = useRef(null);
  const videoRef = useRef(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCaption, setVideoCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageEditor, setImageEditor] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const skipEmit = useRef(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] }
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" }
      }),
      ResizableImage.configure({
        allowBase64: false,
        HTMLAttributes: { class: "bpe-inline-img" }
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      Youtube.configure({
        width: 640,
        height: 360,
        HTMLAttributes: { class: "bpe-youtube" }
      }),
      TableKit.configure({
        table: { resizable: true }
      }),
      CharacterCount,
      BlogVideo
    ],
    content: value || "",
    editable: !disabled,
    onUpdate: ({ editor: ed }) => {
      if (skipEmit.current) return;
      const html = ed.getHTML();
      onChange?.(html === "<p></p>" ? "" : html);
      onWordCount?.(ed.storage.characterCount?.words?.() ?? 0);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      if (ed.isActive("image")) {
        const attrs = ed.getAttributes("image");
        setSelectedImage({
          src: attrs.src || "",
          alt: attrs.alt || "",
          width: attrs.width || "100%",
          height: attrs.height || "auto",
          align: attrs.align || "center"
        });
      } else {
        setSelectedImage(null);
      }
    }
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    const normalizedCurrent = current === "<p></p>" ? "" : current;
    if (normalizedCurrent === next) return;
    skipEmit.current = true;
    editor.commands.setContent(next || "", { emitUpdate: false });
    skipEmit.current = false;
    onWordCount?.(editor.storage.characterCount?.words?.() ?? 0);
  }, [value, editor, onWordCount]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled && !uploading);
  }, [editor, disabled, uploading]);

  useEffect(() => {
    document.body.classList.toggle("bpe-fullscreen-lock", fullscreen);
    return () => document.body.classList.remove("bpe-fullscreen-lock");
  }, [fullscreen]);

  const insertImage = useCallback(
    (url, alt = "", width = "100%", extra = {}) => {
      if (!editor || !url) return;
      editor
        .chain()
        .focus()
        .setImage({
          src: url,
          alt: alt || "Blog image",
          width: width || "100%",
          height: extra.height || "auto",
          align: extra.align || "center"
        })
        .run();
    },
    [editor]
  );

  const openImageEditor = useCallback((payload) => {
    setImageEditor(payload);
  }, []);

  async function applyEditedImage({ blob, fileName, width: nextWidth, alt: nextAlt }) {
    setUploading(true);
    try {
      const file = new File([blob], fileName || "blog-image-edited.jpg", { type: blob.type || "image/jpeg" });
      const asset = await uploadMediaFile(file, { alt: nextAlt || "" });
      if (imageEditor?.mode === "replace" && editor?.isActive("image")) {
        editor
          .chain()
          .focus()
          .updateAttributes("image", {
            src: asset.url,
            alt: nextAlt || asset.alt || "Blog image",
            width: nextWidth || "100%"
          })
          .run();
      } else {
        insertImage(asset.url, nextAlt || asset.alt || "", nextWidth || "100%");
      }
      setImageEditor(null);
    } catch (err) {
      window.alert(err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const insertVideoAsset = useCallback(
    (url, caption = "") => {
      if (!editor || !url) return;
      const yt =
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.exec(url);
      if (yt) {
        editor.chain().focus().setYoutubeVideo({ src: url }).run();
        return;
      }
      editor.chain().focus().setBlogVideo({ src: url, caption }).run();
    },
    [editor]
  );

  async function uploadFile(file, kind) {
    if (!file || !editor) return;
    if (kind === "image" || (!isVideoFile(file) && kind !== "video")) {
      openImageEditor({
        mode: "insert",
        source: file,
        fileName: file.name || "blog-image.jpg",
        initialWidth: "100%",
        initialAlt: ""
      });
      return;
    }
    setUploading(true);
    try {
      const asset = await uploadMediaFile(file, { alt: "" });
      insertVideoAsset(asset.url, asset.alt || "");
    } catch (err) {
      window.alert(err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function patchSelectedImage(attrs) {
    if (!editor?.isActive("image")) return;
    editor.chain().focus().updateAttributes("image", attrs).run();
    setSelectedImage((prev) => (prev ? { ...prev, ...attrs } : prev));
  }

  function setSelectedImageWidth(nextWidth) {
    patchSelectedImage({ width: nextWidth });
  }

  function widthPercentValue(width) {
    const n = Number.parseFloat(String(width || "100%"));
    return Number.isFinite(n) ? n : 100;
  }

  async function handleEditorDrop(e) {
    const files = Array.from(e.dataTransfer?.files || []);
    const image = files.find((f) => f.type.startsWith("image/"));
    const video = files.find((f) => f.type.startsWith("video/") || isVideoFile(f));
    if (!image && !video) return;
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    if (image) await uploadFile(image, "image");
    else if (video) await uploadFile(video, "video");
  }

  function confirmLink() {
    if (!editor) return;
    const href = linkUrl.trim();
    if (!href) {
      editor.chain().focus().unsetLink().run();
    } else {
      const url = /^https?:\/\//i.test(href) ? href : `https://${href}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    setLinkOpen(false);
    setLinkUrl("");
  }

  function confirmVideoUrl() {
    const url = videoUrl.trim();
    if (!url) return;
    insertVideoAsset(url, videoCaption.trim());
    setVideoOpen(false);
    setVideoUrl("");
    setVideoCaption("");
  }

  if (!editor) {
    return <div className="bpe-editor-skeleton">Loading editor…</div>;
  }

  const words = editor.storage.characterCount?.words?.() ?? 0;

  return (
    <div className={`bpe-editor${fullscreen ? " is-fullscreen" : ""}`}>
      <div className="bpe-editor-help">
        <strong>How to write:</strong> Photo upload opens crop/edit. Click image → drag corners/sides to
        resize, drag image to move, Align Left/Center/Right. Or drop a photo into the editor.
      </div>
      <div className="bpe-toolbar" role="toolbar" aria-label="Article formatting tools">
        <ToolbarGroup name="Style">
          <select
            className="bpe-tb-select"
            value={
              editor.isActive("heading", { level: 1 })
                ? "h1"
                : editor.isActive("heading", { level: 2 })
                  ? "h2"
                  : editor.isActive("heading", { level: 3 })
                    ? "h3"
                    : "p"
            }
            disabled={uploading}
            onChange={(e) => {
              const v = e.target.value;
              const chain = editor.chain().focus();
              if (v === "p") chain.setParagraph().run();
              else chain.toggleHeading({ level: Number(v.slice(1)) }).run();
            }}
            aria-label="Text style: Paragraph or Heading"
            title="Paragraph / Heading style"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
          <ToolbarButton
            title="Bold (Ctrl+B)"
            active={editor.isActive("bold")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            title="Italic (Ctrl+I)"
            active={editor.isActive("italic")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            title="Underline (Ctrl+U)"
            active={editor.isActive("underline")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <span style={{ textDecoration: "underline" }}>U</span>
          </ToolbarButton>
          <ToolbarButton
            title="Strikethrough"
            active={editor.isActive("strike")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <span style={{ textDecoration: "line-through" }}>S</span>
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarGroup name="Media">
          <ToolbarButton
            title="Add link on selected text"
            label="Link"
            active={editor.isActive("link")}
            disabled={uploading}
            onClick={() => {
              setLinkUrl(editor.getAttributes("link").href || "");
              setLinkOpen(true);
            }}
          >
            <Icon>
              <path d="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5" />
              <path d="M14 11a5 5 0 0 0-7.07 0L5.5 12.43a5 5 0 0 0 7.07 7.07L14 19" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Upload a photo into the article"
            label="Photo"
            disabled={uploading}
            onClick={() => photoRef.current?.click()}
          >
            <Icon>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="9" cy="10" r="1.5" />
              <path d="m21 15-4.5-4.5L8 19" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Pick image/video from Media library"
            label="Library"
            disabled={uploading}
            onClick={() => setPickerOpen(true)}
          >
            <Icon>
              <rect x="3" y="4" width="7" height="7" rx="1" />
              <rect x="14" y="4" width="7" height="7" rx="1" />
              <rect x="3" y="13" width="7" height="7" rx="1" />
              <rect x="14" y="13" width="7" height="7" rx="1" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Paste YouTube / .mp4 video URL"
            label="Video"
            disabled={uploading}
            onClick={() => {
              setVideoUrl("");
              setVideoCaption("");
              setVideoOpen(true);
            }}
          >
            <Icon>
              <rect x="3" y="6" width="14" height="12" rx="2" />
              <path d="m17 10 4-2v8l-4-2z" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Upload video file from computer"
            label="Upload"
            disabled={uploading}
            onClick={() => videoRef.current?.click()}
          >
            <Icon>
              <path d="M12 16V7" />
              <path d="M8.5 10.5 12 7l3.5 3.5" />
              <path d="M4 18h16" />
            </Icon>
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarGroup name="List & align">
          <ToolbarButton
            title="Bullet list"
            label="Bullets"
            active={editor.isActive("bulletList")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <Icon>
              <path d="M9 6h12M9 12h12M9 18h12" />
              <circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            label="Numbers"
            active={editor.isActive("orderedList")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <Icon>
              <path d="M10 6h11M10 12h11M10 18h11M4 5v3h2M4 12h2v3H4M4 16h2" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Align left"
            active={editor.isActive({ textAlign: "left" })}
            disabled={uploading}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <Icon>
              <path d="M4 6h16M4 12h10M4 18h14" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Align center"
            active={editor.isActive({ textAlign: "center" })}
            disabled={uploading}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <Icon>
              <path d="M4 6h16M7 12h10M5 18h14" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Align right"
            active={editor.isActive({ textAlign: "right" })}
            disabled={uploading}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <Icon>
              <path d="M4 6h16M10 12h10M6 18h14" />
            </Icon>
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarGroup name="More">
          <ToolbarButton
            title="Quote / blockquote"
            label="Quote"
            active={editor.isActive("blockquote")}
            disabled={uploading}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Icon>
              <path d="M7 10h3v7H5v-5a4 4 0 0 1 4-4" />
              <path d="M17 10h3v7h-5v-5a4 4 0 0 1 4-4" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title="Insert 3×3 table"
            label="Table"
            disabled={uploading}
            onClick={() =>
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          >
            <Icon>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M3 10h18M3 15h18M9 4v16M15 4v16" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton title="Undo last change" label="Undo" disabled={uploading} onClick={() => editor.chain().focus().undo().run()}>
            <Icon>
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton title="Redo" label="Redo" disabled={uploading} onClick={() => editor.chain().focus().redo().run()}>
            <Icon>
              <path d="m15 14 5-5-5-5" />
              <path d="M20 9H10a6 6 0 0 0 0 12h3" />
            </Icon>
          </ToolbarButton>
          <ToolbarButton
            title={fullscreen ? "Exit fullscreen editor" : "Fullscreen editor"}
            label={fullscreen ? "Exit" : "Full"}
            onClick={() => setFullscreen((v) => !v)}
          >
            <Icon>
              <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
            </Icon>
          </ToolbarButton>
        </ToolbarGroup>
      </div>

      <input
        ref={photoRef}
        type="file"
        accept={ACCEPT_IMAGES}
        hidden
        disabled={uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) uploadFile(file, "image");
        }}
      />
      <input
        ref={videoRef}
        type="file"
        accept={ACCEPT_VIDEOS}
        hidden
        disabled={uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) uploadFile(file, "video");
        }}
      />

      {uploading ? <p className="bpe-upload-note">Uploading media…</p> : null}

      {selectedImage ? (
        <div className="bpe-img-bar" role="toolbar" aria-label="Image tools">
          <span className="bpe-img-bar-label">Size</span>
          {[
            { id: "40%", label: "S" },
            { id: "60%", label: "M" },
            { id: "80%", label: "L" },
            { id: "100%", label: "Full" }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`bpe-img-size${selectedImage.width === item.id ? " is-active" : ""}`}
              onClick={() => {
                setSelectedImageWidth(item.id);
                patchSelectedImage({ height: "auto" });
              }}
            >
              {item.label}
            </button>
          ))}
          <label className="bpe-img-slider" title="Drag width">
            <span>{Math.round(widthPercentValue(selectedImage.width))}%</span>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={widthPercentValue(selectedImage.width)}
              onChange={(e) => patchSelectedImage({ width: `${e.target.value}%` })}
            />
          </label>
          <span className="bpe-img-bar-label">Align</span>
          {[
            { id: "left", label: "Left" },
            { id: "center", label: "Center" },
            { id: "right", label: "Right" }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`bpe-img-size${selectedImage.align === item.id ? " is-active" : ""}`}
              onClick={() => patchSelectedImage({ align: item.id })}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="bpe-img-edit"
            title="Reset free height"
            onClick={() => patchSelectedImage({ height: "auto" })}
          >
            Auto height
          </button>
          <button
            type="button"
            className="bpe-img-edit"
            onClick={() =>
              openImageEditor({
                mode: "replace",
                source: selectedImage.src,
                fileName: "blog-image.jpg",
                initialWidth: selectedImage.width || "100%",
                initialAlt: selectedImage.alt || ""
              })
            }
          >
            Edit / Crop
          </button>
        </div>
      ) : null}

      <div
        className={`bpe-drop-target${dragOver ? " is-dragover" : ""}`}
        onDragEnter={(e) => {
          if (Array.from(e.dataTransfer?.types || []).includes("Files")) {
            e.preventDefault();
            setDragOver(true);
          }
        }}
        onDragOver={(e) => {
          if (Array.from(e.dataTransfer?.types || []).includes("Files")) {
            e.preventDefault();
            setDragOver(true);
          }
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleEditorDrop}
      >
        {dragOver ? <div className="bpe-drop-overlay">Drop photo here to edit & insert</div> : null}
        <EditorContent editor={editor} className="bpe-content" />
      </div>

      <div className="bpe-editor-foot">
        <span>Words: {words}</span>
      </div>

      <MediaPicker
        open={pickerOpen}
        title="Insert media into article"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          if (!asset?.url) return;
          setPickerOpen(false);
          if (asset.isVideo || isVideoFile(asset.mimeType || asset.url)) {
            insertVideoAsset(asset.url, asset.alt || "");
            return;
          }
          openImageEditor({
            mode: "insert",
            source: asset.url,
            fileName: asset.fileName || asset.name || "blog-image.jpg",
            initialWidth: "100%",
            initialAlt: asset.alt || ""
          });
        }}
      />

      <BlogImageEditor
        open={Boolean(imageEditor)}
        source={imageEditor?.source}
        fileName={imageEditor?.fileName}
        initialWidth={imageEditor?.initialWidth}
        initialAlt={imageEditor?.initialAlt}
        onCancel={() => setImageEditor(null)}
        onApply={applyEditedImage}
      />

      {linkOpen ? (
        <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label="Insert link">
          <div className="cms-modal cms-modal-sm">
            <div className="cms-modal-head">
              <h2 style={{ margin: 0 }}>Insert link</h2>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setLinkOpen(false)}>
                Close
              </button>
            </div>
            <label className="cms-field">
              URL
              <input
                autoFocus
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://skypc.in/blog/…"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    confirmLink();
                  }
                }}
              />
            </label>
            <div className="cms-actions" style={{ marginTop: 16, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                onClick={() => {
                  editor.chain().focus().unsetLink().run();
                  setLinkOpen(false);
                }}
              >
                Remove link
              </button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={confirmLink}>
                Apply
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {videoOpen ? (
        <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label="Insert video">
          <div className="cms-modal cms-modal-sm">
            <div className="cms-modal-head">
              <div>
                <h2 style={{ margin: 0 }}>Insert video</h2>
                <p className="cms-muted" style={{ margin: "6px 0 0" }}>
                  YouTube URL or direct .mp4 link. Use the camera button to upload a file.
                </p>
              </div>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setVideoOpen(false)}>
                Close
              </button>
            </div>
            <div className="cms-form-grid">
              <label className="cms-field cms-span-2">
                Video URL
                <input
                  autoFocus
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=… or https://….mp4"
                />
              </label>
              <label className="cms-field cms-span-2">
                Caption (optional)
                <input value={videoCaption} onChange={(e) => setVideoCaption(e.target.value)} />
              </label>
            </div>
            <div className="cms-actions" style={{ marginTop: 16, justifyContent: "flex-end" }}>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setVideoOpen(false)}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={confirmVideoUrl}>
                Insert video
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
