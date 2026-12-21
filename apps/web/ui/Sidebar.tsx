"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon, Logo } from "./Grove";
import "./sidebar.css";

export function Sidebar({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1180px)");
    const close = () => drawer.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  const content = (
    <>
      <Logo />
      <p>{title}</p>
      {children}
    </>
  );
  return (
    <>
      <aside className="workspaceRail" aria-label={title}>
        {content}
      </aside>
      <div className="workspaceMenu">
        <button
          aria-label="Open navigation"
          aria-haspopup="dialog"
          onClick={() => drawer.current?.showModal()}
        >
          <svg aria-hidden width="22" height="22" viewBox="0 0 24 24">
            <path
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              d="M3 6h18M3 12h18M3 18h18"
            />
          </svg>
        </button>
        <Logo />
      </div>
      <dialog
        ref={drawer}
        className="workspaceDrawer"
        aria-label={title}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target instanceof Element && e.target.closest("button"))
          )
            drawer.current?.close();
        }}
      >
        <div className="workspaceRail">
          <button className="workspaceClose" aria-label="Close navigation">
            <Icon name="close" />
          </button>
          {content}
        </div>
      </dialog>
    </>
  );
}
