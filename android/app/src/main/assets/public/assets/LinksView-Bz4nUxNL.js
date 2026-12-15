import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { d as db, M as ModalShell } from "./index-CS9UUaXb.js";
import { y as deleteDoc, j as doc, B as addDoc, k as collection, o as updateDoc, w as writeBatch } from "./firebase-vendor-DC1CDvxu.js";
const normalizeUrl = (url) => {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return /^https?:\/\//i.test(trimmed) ? trimmed : "";
  }
  return `https://${trimmed}`;
};
function LinksView({ user, linksAndLists }) {
  const [newItemTitle, setNewItemTitle] = reactExports.useState("");
  const [newItemUrl, setNewItemUrl] = reactExports.useState("");
  const [newItemCategory, setNewItemCategory] = reactExports.useState("Shopping List");
  const [editingLinkItem, setEditingLinkItem] = reactExports.useState(null);
  const [editItemTitle, setEditItemTitle] = reactExports.useState("");
  const [editItemUrl, setEditItemUrl] = reactExports.useState("");
  const handleAddLinkOrItem = async (e) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    await addDoc(collection(db, "links_and_lists"), {
      title: newItemTitle.trim(),
      url: newItemUrl.trim() || "",
      type: newItemCategory,
      isChecked: false,
      userId: user.uid,
      createdAt: Date.now()
    });
    setNewItemTitle("");
    setNewItemUrl("");
  };
  const openEditLinkItem = (item) => {
    setEditingLinkItem(item);
    setEditItemTitle(item.title || "");
    setEditItemUrl(item.url || "");
  };
  const handleUpdateLinkItem = async (e) => {
    e.preventDefault();
    if (!editingLinkItem || !editItemTitle.trim()) return;
    await updateDoc(doc(db, "links_and_lists", editingLinkItem.id), {
      title: editItemTitle.trim(),
      url: editItemUrl.trim() || ""
    });
    setEditingLinkItem(null);
  };
  const shoppingItems = linksAndLists.filter((i) => i.type === "Shopping List").sort((a, b) => Number(Boolean(a.isChecked)) - Number(Boolean(b.isChecked)) || (b.createdAt || 0) - (a.createdAt || 0));
  const boughtCount = shoppingItems.filter((i) => Boolean(i.isChecked)).length;
  const websiteLinks = linksAndLists.filter((i) => i.type === "Website Link");
  const toggleShoppingChecked = async (item) => {
    await updateDoc(doc(db, "links_and_lists", item.id), {
      isChecked: !item.isChecked
    });
  };
  const handleClearBought = async () => {
    const bought = shoppingItems.filter((i) => Boolean(i.isChecked));
    if (bought.length === 0) return;
    const batch = writeBatch(db);
    bought.forEach((item) => batch.delete(doc(db, "links_and_lists", item.id)));
    await batch.commit();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-[840px] mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl p-2 bg-blue-50 rounded-2xl border border-blue-100", children: "🔗" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0", children: "Shopping List & Website Links" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-mono mt-0.5", children: "Save useful URLs and items to buy separately" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleAddLinkOrItem, className: "bg-mist/60 border border-line rounded-2xl p-4 sm:p-5 mb-7 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: "Item name or Link title...",
            value: newItemTitle,
            onChange: (e) => setNewItemTitle(e.target.value),
            className: "min-w-0 lg:flex-1 bg-paper border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink focus:outline-none transition",
            required: true
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: "Link URL (Optional, e.g. example.com)",
            value: newItemUrl,
            onChange: (e) => setNewItemUrl(e.target.value),
            className: "min-w-0 lg:flex-1 bg-paper border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink focus:outline-none transition"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: newItemCategory,
            onChange: (e) => setNewItemCategory(e.target.value),
            className: "min-w-0 bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink font-medium transition",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Shopping List", children: "Shopping List" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Website Link", children: "Website Link" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "px-6 py-3 bg-blue-600 text-white font-semibold text-sm rounded-xl hover:bg-blue-700 transition active:scale-95 shrink-0", children: "Add" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/30 border border-line rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-ink m-0", children: "🛒 Shopping List" }),
            boughtCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleClearBought,
                className: "rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white transition active:scale-95",
                children: [
                  "Clear bought (",
                  boughtCount,
                  ")"
                ]
              }
            )
          ] }),
          shoppingItems.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint py-6 text-center", children: "No shopping items saved." }) : shoppingItems.map((item) => {
            const safeHref = normalizeUrl(item.url);
            const checked = Boolean(item.isChecked);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                onClick: () => openEditLinkItem(item),
                className: `hover-lift bg-paper border border-line rounded-xl p-3 mb-2.5 flex items-center justify-between gap-2.5 shadow-2xs cursor-pointer hover:border-blue-200 hover:bg-blue-50/30 transition ${checked ? "opacity-65 bg-mist/40" : ""}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0 flex-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: (e) => {
                          e.stopPropagation();
                          toggleShoppingChecked(item);
                        },
                        "aria-label": checked ? `Unmark ${item.title}` : `Mark ${item.title} bought`,
                        className: `w-5 h-5 rounded-md border-2 flex items-center justify-center flex-none transition active:scale-90 ${checked ? "bg-emerald-500 border-emerald-500 text-white" : "border-line hover:border-blue-400"}`,
                        children: checked && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold", children: "✓" })
                      }
                    ),
                    safeHref ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "a",
                      {
                        href: safeHref,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        onClick: (e) => e.stopPropagation(),
                        className: `text-sm font-medium truncate hover:underline ${checked ? "line-through text-ink-faint" : "text-blue-600"}`,
                        children: item.title
                      }
                    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `text-sm font-medium truncate ${checked ? "line-through text-ink-faint" : "text-ink"}`,
                        children: item.title
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      onClick: (e) => {
                        e.stopPropagation();
                        deleteDoc(doc(db, "links_and_lists", item.id));
                      },
                      className: "text-xs text-coral font-bold px-1.5 flex-none",
                      "aria-label": `Delete ${item.title}`,
                      children: "✕"
                    }
                  )
                ]
              },
              item.id
            );
          })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/30 border border-line rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-ink mb-3.5", children: "🌐 Website Links" }),
          websiteLinks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint py-6 text-center", children: "No website bookmarks saved." }) : websiteLinks.map((link) => {
            const safeHref = normalizeUrl(link.url);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                onClick: () => openEditLinkItem(link),
                className: "hover-lift bg-paper border border-line rounded-xl p-3 mb-2.5 flex items-center justify-between gap-2 shadow-2xs cursor-pointer hover:border-blue-200 hover:bg-blue-50/30 transition",
                children: [
                  safeHref ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "a",
                    {
                      href: safeHref,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      onClick: (e) => e.stopPropagation(),
                      className: "text-sm text-blue-600 font-semibold truncate hover:underline",
                      children: link.title
                    }
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-ink font-semibold truncate", children: link.title }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      onClick: (e) => {
                        e.stopPropagation();
                        deleteDoc(doc(db, "links_and_lists", link.id));
                      },
                      className: "text-xs text-coral font-bold px-1.5 flex-none",
                      "aria-label": `Delete ${link.title}`,
                      children: "✕"
                    }
                  )
                ]
              },
              link.id
            );
          })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ModalShell,
      {
        isOpen: Boolean(editingLinkItem),
        onClose: () => setEditingLinkItem(null),
        ariaLabel: "Edit link or shopping item",
        maxWidthClass: "max-w-sm",
        children: editingLinkItem && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-bold text-lg mb-1 text-ink", children: [
            "Edit ",
            editingLinkItem.type === "Website Link" ? "Website Link" : "Shopping Item"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleUpdateLinkItem, className: "flex flex-col gap-3.5 mt-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                placeholder: "Title",
                value: editItemTitle,
                onChange: (e) => setEditItemTitle(e.target.value),
                className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink",
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                placeholder: "Link URL (Optional, e.g. example.com)",
                value: editItemUrl,
                onChange: (e) => setEditItemUrl(e.target.value),
                className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink"
              }
            ),
            normalizeUrl(editItemUrl) && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "a",
              {
                href: normalizeUrl(editItemUrl),
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-xs font-semibold text-blue-600 hover:underline",
                children: "↗ Open link in new tab"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setEditingLinkItem(null),
                  className: "flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold active:scale-95 transition",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold active:scale-95 transition",
                  children: "Save"
                }
              )
            ] })
          ] })
        ] })
      }
    )
  ] });
}
export {
  LinksView as default,
  normalizeUrl
};
