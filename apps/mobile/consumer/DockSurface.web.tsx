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
       background:
         linear-gradient(116deg, #fff9 2%, #fff2 29%, #ffffff82 53%, #fff2 78%, #fff8),
         linear-gradient(180deg, rgba(255,245,235,.38), rgba(238,222,241,.48));
       border-color:#ffffffed;
       box-shadow:0 4px 12px #34214221, 0 0 0 1px #57315a1a,
         inset 0 2px 3px #fff, inset 0 -3px 5px #58366029,
         inset 3px 0 5px #fff9, inset -3px 0 5px #fffc;
       -webkit-backdrop-filter:blur(14px) saturate(185%) brightness(1.08);
       backdrop-filter:blur(14px) saturate(185%) brightness(1.08);
     }
     #pendoyaDockSelection {
       background:linear-gradient(155deg, #ffdfc9ed, #ffab83e6 60%, #ffc6a9e6) !important;
       border-color:#ffffffba !important;
       box-shadow:inset 0 2px 3px #fff9, inset 0 -2px 4px #c654283b,
         0 1px 4px #8f3d242b, 0 0 0 1px #ab48242e;
     }
   }
 }
 `}</style>
      <div className="pendoyaDockSurface" aria-hidden="true" />
    </>
  );
}
