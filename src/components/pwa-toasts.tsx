import { useEffect } from "react";
import { toast } from "sonner";
import { registerSW } from "virtual:pwa-register";

export function PwaToasts() {
  useEffect(() => {
    const updateSW = registerSW({
      onNeedRefresh() {
        toast("有新版本可用", {
          duration: Infinity,
          action: {
            label: "刷新",
            onClick: () => {
              void updateSW(true);
            },
          },
        });
      },
      onOfflineReady() {
        toast.success("已可离线使用");
      },
    });
  }, []);

  return null;
}
