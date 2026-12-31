import { colors } from "@duke/design";
export function DockSurface() {
  return (
    <>
      <style>{`
 .pendoyaDockSurface {
   position:absolute; inset:0; pointer-events:none; border-radius:48px;
   background:${colors.ivory}; border:1px solid ${colors.line};
 }
 @supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) {
   @media not (prefers-reduced-transparency: reduce) {
     .pendoyaDockSurface {
       background:linear-gradient(160deg,rgba(255,255,255,.86),rgba(255,248,243,.74));
       border-color:rgba(255,255,255,.88);
       box-shadow:inset 0 -1px 2px rgba(89,58,98,.12);
       -webkit-backdrop-filter:blur(22px) saturate(155%);
       backdrop-filter:blur(22px) saturate(155%);
     }
   }
 }
 `}</style>
      <div className="pendoyaDockSurface" aria-hidden="true" />
    </>
  );
}
