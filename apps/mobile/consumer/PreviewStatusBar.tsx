// Decorative hardware in the web phone frame. Device safe areas belong to the OS.
export function PreviewStatusBar() {
  return (
    <div
      aria-hidden="true"
      className="pendoyaStatus"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 124px 1fr",
        alignItems: "center",
        justifyItems: "center",
        height: 52,
        flexShrink: 0,
        color: "#121216",
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          font: "600 16px -apple-system, BlinkMacSystemFont, system-ui",
          letterSpacing: "-.5px",
        }}
      >
        9:41
      </span>
      <div
        style={{
          width: 124,
          height: 36,
          borderRadius: 22,
          background: "#050506",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        <div
          style={{
            height: 12,
            width: 12,
            borderRadius: "50%",
            marginRight: 12,
            background:
              "radial-gradient(circle at 60% 38%, #263451, #0b0e19 36%, #141622 68%, #07080a)",
          }}
        />
      </div>
      <svg width="74" height="16" viewBox="0 0 74 16" fill="currentColor">
        {[5, 8, 11, 14].map((h, i) => (
          <rect key={h} x={i * 5} y={15 - h} width="3.6" height={h} rx="1" />
        ))}
        <path d="M24 5Q33 -3 42 5L40 7Q33 1 26 7ZM27 8Q33 3 39 8L37 10Q33 7 29 10ZM30 11Q33 8.5 36 11L33 14.5Z" />
        <rect
          x="48"
          y="2"
          width="23"
          height="12"
          rx="3.5"
          fill="none"
          stroke="currentColor"
          opacity=".5"
        />
        <rect x="49.5" y="3.5" width="20" height="9" rx="2" />
        <path d="M72.5 6q3 2 0 4Z" />
      </svg>
    </div>
  );
}
