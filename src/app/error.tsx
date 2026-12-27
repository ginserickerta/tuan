"use client";
// Route-level error state (DESIGN.md §5): say what happened, offer "ลองใหม่".
// The usual cause in this app is IndexedDB being unavailable — private
// browsing, or the browser not ready yet — so the copy points there.
import { useEffect } from "react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page-in card px-6 py-12 text-center">
      <p className="t-h3">เปิดหน้านี้ไม่สำเร็จ</p>
      <p className="mx-auto mt-2 max-w-xs text-[14px] leading-[1.45] text-ink-2">
        แอปอ่านข้อมูลในเครื่องไม่ได้ อาจเป็นเพราะเปิดในโหมดส่วนตัวของ Safari
        หรือเบราว์เซอร์ยังไม่พร้อม ถ้ากดลองใหม่แล้วยังไม่ได้ ให้ปิดแอปแล้วเปิดอีกครั้ง
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">
        ลองใหม่
      </button>
    </div>
  );
}
